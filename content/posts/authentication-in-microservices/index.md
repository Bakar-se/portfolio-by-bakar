---
title: "Authentication in Microservices: Where to Check Who's Logged In"
seoTitle: "Authentication in Microservices: A Practical Node.js Guide"
description: "Handle authentication in microservices with a dedicated Better Auth service, one public origin in Next.js, and a NestJS guard that enforces access."
date: "2026-12-29"
category: "Architecture"
tags: ["Authentication", "Microservices", "NestJS", "Better Auth", "Next.js", "Hono"]
project: "trackbit"
draft: false
---

In a monolith, authentication is a solved problem. A request comes in, middleware reads the session, and every part of the application knows who the user is.

Split that application into services and the question comes back: **which service checks who's logged in, and how do the others find out?** Get the answer wrong and you either repeat security logic in every service, or leave a gap where one service trusts a request it shouldn't.

This Post walks through how I handled authentication in microservices in [Trackbit](/projects/trackbit), an issue tracker built as four services. The first half is about the decisions, for founders and tech leads. The second half is the code, for the engineers who'll build it.

## The decision: where does identity live?

There are three common ways to handle authentication once you have several services.

**1. Every service checks for itself.** Each service validates the session or token on its own, usually with a shared secret or a shared library. It's quick to start, but every service now contains security-critical code, and a fix has to be rolled out everywhere at once.

**2. A gateway checks at the edge.** One component in front of everything validates the user and passes identity on to the services behind it. That centralises the check, but the services must trust whatever the gateway tells them, and anything that reaches them some other way skips the check.

**3. A dedicated auth service.** One service owns sign-up, sign-in, sessions and password resets. The other services ask it whether a session is valid, and never store credentials themselves.

Trackbit uses the third approach, with one important addition: the service that holds the data makes the final access decision, rather than trusting anyone in front of it.

For a founder, the business reasoning is straightforward:

- **Security-critical code lives in one place.** Password hashing, session expiry and email verification are written and fixed once.
- **Identity can change independently.** Adding a sign-in method, or changing how sessions are stored, doesn't mean redeploying the rest of the product.
- **The cost is a dependency.** If the auth service is down, nobody can do anything. It becomes the most important service you run.

## How Trackbit is wired

Trackbit has four services: a Next.js web app, a NestJS API, a Hono auth service using [Better Auth](https://www.better-auth.com), and a worker that sends email. The browser only talks to the web app, which forwards requests to the others.

```text
Browser ──> web (Next.js)
              ├── /api/auth/*  ──> auth (Hono + Better Auth) ──> auth_db
              └── /backend/*   ──> api (NestJS)              ──> tickets_db
                                         │
                                         └── "is this session valid?" ──> auth
```

Three decisions shape everything else:

1. **One public origin.** The browser only ever talks to the web app, which forwards requests to the auth service and the API. The session cookie is always first-party, so there are no cross-site cookie problems.
2. **Two checks, with different jobs.** The web app checks the session to decide which pages to show. The API checks it again before touching any data. Only the API's check is a security boundary.
3. **No shared user database.** The auth service owns users and sessions in its own database. The API stores projects and tickets in another, and never reads the auth database.

Now for the code.

## Step 1: the auth service

The auth service is small, because Better Auth does the heavy lifting. Hono mounts Better Auth's handler under `/api/auth/*`:

```ts
// apps/auth/src/index.ts (simplified)
import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { auth } from "./lib/auth";

const app = new Hono();

// Better Auth handles everything under /api/auth/*
app.on(["POST", "GET"], "/api/auth/*", (c) => auth.handler(c.req.raw));

app.get("/health", (c) => c.json({ status: "ok" }));

serve({ fetch: app.fetch, port: Number(process.env.PORT ?? 4001) });
```

The Better Auth configuration turns on email and password sign-in, email verification and password reset, and stores everything in PostgreSQL through Prisma. Emails aren't sent here: the service [puts a job on a queue](/blog/post/background-jobs-nodejs-bullmq) and the email worker sends it, so a slow mail server never holds up a sign-in.

```ts
// apps/auth/src/lib/auth.ts (simplified)
export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
    sendResetPassword: async ({ user, url }) => {
      queueAuthEmail({
        type: "password.reset",
        recipientEmail: user.email,
        recipientName: user.name,
        resetUrl: url,
      });
    },
  },
  emailVerification: { sendOnSignUp: true /* … */ },
  trustedOrigins: [process.env.WEB_ORIGIN!],
});
```

Every other service relies on one endpoint Better Auth provides: `GET /api/auth/get-session`. Send it the session cookie and it returns the user, or nothing.

## Step 2: one public origin with Next.js rewrites

The web app forwards traffic to the other two services with rewrites:

```ts
// apps/web/next.config.ts (simplified)
async rewrites() {
  const auth = process.env.AUTH_INTERNAL_URL ?? "http://localhost:4001";
  const api = process.env.API_INTERNAL_URL ?? "http://localhost:4000";
  return [
    { source: "/api/auth/:path*", destination: `${auth}/api/auth/:path*` },
    { source: "/backend/:path*", destination: `${api}/:path*` },
  ];
},
```

In Docker Compose, the internal addresses are service names on a private network, like `http://auth:4001`. The browser never sees them. It calls `/api/auth/...` and `/backend/...` on the same origin as the page, and the session cookie goes along automatically.

## Step 3: the web app's check, for the user experience

Next.js's proxy (formerly middleware) runs before each page. It asks the auth service whether the visitor's cookie is a real, unexpired session, and sends signed-out visitors to the sign-in page:

```ts
// apps/web/proxy.ts (simplified)
async function hasValidSession(request: NextRequest): Promise<boolean> {
  const cookie = request.headers.get("cookie");
  if (!cookie) return false;
  try {
    const res = await fetch(`${AUTH_URL}/api/auth/get-session`, {
      headers: { cookie },
      cache: "no-store",
    });
    if (!res.ok) return false;
    const body = (await res.json()) as { user?: unknown } | null;
    return Boolean(body?.user);
  } catch {
    return false; // auth service unreachable: fail closed
  }
}
```

Notice the `catch`: if the auth service can't be reached, the visitor is treated as signed out. That's called **failing closed**, and it's the safe default. The alternative, letting people through when the check fails, turns an outage into a security hole.

But this check only decides which pages to show. It isn't what protects the data.

## Step 4: the API's check, the real boundary

The API is where projects and tickets live, so it has to make its own decision on every request. Trusting the web app would mean that anything able to reach the API directly could skip the check.

In NestJS, that's a guard. Trackbit's guard forwards the request's cookie to the auth service, and either rejects the request or attaches the user to it:

```ts
// apps/api/src/auth/auth.guard.ts (simplified)
@Injectable()
export class SessionReader {
  async read(request: { headers: { cookie?: string } }) {
    const cookie = request.headers.cookie;
    const response = await fetch(`${process.env.AUTH_URL}/api/auth/get-session`, {
      headers: cookie ? { cookie } : {},
    });
    if (!response.ok) throw new UnauthorizedException();
    return (await response.json()) as { user?: SessionUser } | null;
  }
}

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly sessions: SessionReader,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest();
    const body = await this.sessions.read(request);
    if (!body?.user) throw new UnauthorizedException();
    request.user = body.user;
    return true;
  }
}
```

Putting the session lookup in its own `SessionReader` class has a practical benefit: tests can replace it with a fake, so the API's tests don't need a running auth service.

### Protected by default

The guard is registered globally, so **every route is protected unless it says otherwise**:

```ts
// apps/api/src/app.module.ts (simplified)
providers: [
  SessionReader,
  { provide: APP_GUARD, useClass: AuthGuard },
],
```

A route that should be open opts out with a `@Public()` decorator. In Trackbit, that's only the health check:

```ts
export const IS_PUBLIC_KEY = "isPublic";
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

@Public()
@Get("health")
health() {
  return { status: "ok" };
}
```

This is the most important design choice in the whole setup. If routes had to opt in to protection, forgetting one decorator on a new endpoint would expose data. With protection by default, forgetting a decorator just makes an endpoint unreachable, which someone will notice and fix.

Controllers then read the user with a small `@CurrentUser()` decorator, rather than digging through the request:

```ts
@Post("projects/:projectId/tickets")
create(
  @CurrentUser() user: SessionUser,
  @Param("projectId") projectId: string,
  @Body(new ZodPipe(createTicketSchema)) body: CreateTicketInput,
) {
  return this.tickets.create(user, projectId, body);
}
```

## Step 5: authorisation, not just authentication

Knowing who someone is (authentication) doesn't tell you what they're allowed to see (authorisation). That second question belongs to the API, because only the API knows who's a member of which project.

Before doing anything with a project, Trackbit's API checks the user is a member of it:

```ts
// apps/api/src/membership/membership.service.ts (simplified)
async projectFor(userId: string, projectId: string) {
  const project = await this.prisma.project.findUnique({ where: { id: projectId } });
  if (!project) throw new NotFoundException("Project not found");

  const member = await this.prisma.projectMember.findUnique({
    where: { projectId_userId: { projectId, userId } },
  });
  if (!member) throw new NotFoundException("Project not found");

  return { project, member };
}
```

Both cases return the same "not found". If the API answered "forbidden" for projects that exist but belong to someone else, it would tell an attacker which IDs are real. Returning the same answer reveals nothing.

## Data that crosses the boundary

Because the API never reads the auth database, it can't look up a user's name when it needs one, for example to show who's on a project. Trackbit's answer is to **copy** the name and email onto the project membership record, and keep the copy fresh using the session.

Every authenticated request already carries the user's current name and email, returned by the auth service. So after the guard runs, the API compares them with its stored copies and updates any that are out of date. Someone who changes their name sees it everywhere the next time they use the app.

That's a deliberate trade-off: the copy can be briefly stale, in exchange for services that don't depend on each other's databases. It's a pattern you'll meet again and again in microservices.

## The trade-offs

This design is simple and secure, but it isn't free.

- **An extra network call on every request.** Each API request asks the auth service about the session before doing any work. That adds latency and load to the auth service. Trackbit doesn't cache the answer, which keeps it simple and means signing out takes effect immediately.
- **The auth service becomes critical.** If it's down, the web app treats everyone as signed out and the API rejects every protected request. That's the right failure mode, but it means the auth service needs the most attention to uptime.
- **The common alternative is signed tokens.** With JSON Web Tokens (JWTs), services verify a token's signature themselves, without calling the auth service. That removes the network call, but makes it harder to revoke a session before the token expires. Many systems combine both: short-lived tokens, plus a call to the auth service when it matters.

For a product of Trackbit's size, a session lookup per request is the right call. At high traffic, caching or short-lived tokens become worth their complexity.

## A checklist for your own system

Whichever approach you choose, these questions are worth answering explicitly:

1. **Which service owns identity?** One service should own credentials and sessions. Nobody else stores passwords.
2. **Where is access enforced?** At the service that owns the data, not only in front of it.
3. **Are routes protected by default?** New endpoints should be closed until someone deliberately opens them.
4. **What happens when the auth service is down?** Fail closed.
5. **Do your errors leak information?** "Not found" for things a user can't see.
6. **How do other services get user details?** Copy what they need from the session, rather than sharing a database.

## Conclusion

Authentication in microservices comes down to two decisions: who owns identity, and who enforces access. In Trackbit, a dedicated auth service owns identity, the web app checks sessions for a smooth experience, and the API enforces access on every request, protected by default and revealing nothing about what a user can't see.

If you're still deciding whether to split your product into services at all, read [Microservices Architecture for Startups](/blog/post/microservices-architecture-for-startups) first. The full code is [on GitHub](https://github.com/Bakar-se/ticketing), and the [Trackbit case study](/projects/trackbit) shows how the services fit together.
