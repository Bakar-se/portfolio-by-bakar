---
title: "Microservices Architecture for Startups: When to Use It and How to Get Started"
seoTitle: "Microservices Architecture for Startups: A Practical Guide"
description: "Learn when microservices architecture makes sense for startups, its benefits and trade-offs, and how to design a practical Node.js multi-service application."
date: "2026-12-27"
category: "Architecture"
tags: ["Microservices", "System Design", "Node.js", "NestJS", "Docker", "Startups"]
project: "trackbit"
draft: false
---

At some point, every technical founder hears that "real" products are built as microservices. Big companies run hundreds of them, job ads ask for experience with them, and splitting a backend into services sounds like the responsible way to prepare for growth.

But microservices architecture for startups is a decision with real costs, not a default. Choose it too early and a small team spends its time on infrastructure instead of the product. Choose it at the right moment, for the right reasons, and it lets teams and parts of the system move independently.

This guide is about making that decision well. It explains what microservices actually are, how they compare with a monolith, when they're worth it, and what it takes to build them, using a real Node.js application I built, [Trackbit](/projects/trackbit), as the example.

## The decision founders actually face

The question is rarely "monolith or microservices?" in the abstract. It's closer to:

- How do we keep shipping quickly as the codebase and the team grow?
- What will break first if usage grows, and can we scale just that part?
- How much engineering time can we afford to spend on infrastructure rather than features?

Architecture is a tool for answering those questions. If a choice doesn't help answer one of them, it's adding complexity without paying for it.

## What microservices actually mean

A microservices architecture splits one product into several small applications. Each one owns a single business capability, keeps its own data, and is deployed on its own. They work together over the network: through HTTP calls, or by passing messages through a queue.

The important word is *owns*. A service isn't just a folder of code that happens to run in its own container. It's the only part of the system allowed to change its data, and other services go through its interface rather than reaching into its database.

## Microservices vs monolith

A monolith is one application, deployed as one unit, usually with one database. That's not a dirty word. Most successful products started as one.

| | Monolith | Microservices |
| --- | --- | --- |
| Deployment | One unit, one pipeline | One pipeline per service |
| Data | Usually one shared database | Each service owns its data |
| Calls between parts | Function calls, in memory | Network calls, which can fail |
| Scaling | Scale the whole application | Scale only the busy service |
| Debugging | One process, one log | A request crosses several services |
| Team fit | Small teams, fast iteration | Several teams that need to work independently |

There's also a middle path that deserves more attention than it gets: the **modular monolith**. It's still one deployable application, but the code is split into modules with clear boundaries, and modules only talk to each other through defined interfaces. You get most of the design discipline of microservices without the network, the extra deployments or the distributed debugging. For most early-stage startups, it's the better starting point.

## When to use microservices

Microservices start paying for themselves when the problem they solve is one you actually have. Good signs:

- **Several teams keep blocking each other.** If one deployment needs sign-off from three teams, independent services let each team release on its own schedule.
- **Parts of the system have very different load.** If image processing needs ten times the compute of everything else, scaling it separately saves money.
- **Parts need different technology or reliability.** A payments service may need stricter controls than a marketing site. A machine-learning pipeline may be better written in Python.
- **Slow or risky work should be isolated.** Sending email, generating reports or calling third-party APIs shouldn't take the main application down with them.

Warning signs that it's too early:

- You're still searching for product-market fit and the domain changes every month. Service boundaries drawn now will be wrong later, and moving a boundary between services is far harder than moving one inside a codebase.
- Your whole engineering team fits around one table.
- Nobody on the team is comfortable owning deployment, monitoring and on-call for several services.

## Four principles that make microservices work

If you do split your system, these four principles decide whether it stays maintainable.

### 1. Draw service boundaries around business capabilities

Service boundaries in microservices should follow what the business does, not technical layers. "Billing", "identity" and "notifications" are good services. "Database service" and "validation service" aren't, because every feature ends up touching all of them.

### 2. Each service owns its data

If two services share database tables, they aren't independent: a schema change in one can break the other. Give each service its own database, or at least its own schema, and make other services ask for data through an API.

### 3. Move slow work off the request

When a user creates something, they shouldn't wait for an email to be sent. Put the work on a queue and let a separate worker handle it. The user gets a fast response, and a slow email provider doesn't slow down your product. I cover how to build this in [Background Jobs in Node.js with BullMQ and Redis](/blog/post/background-jobs-nodejs-bullmq).

### 4. Decide where access is enforced

With several services, "is this user allowed to do this?" has to be answered somewhere specific. If every service handles it differently, there will be gaps. Pick one clear boundary and make every protected request pass through it.

## A practical example: a Node.js microservices architecture

[Trackbit](/projects/trackbit) is an issue tracker I built in the spirit of Jira: projects, tickets, a Kanban board, comments, and email when work changes. I built it specifically to learn microservices, so it's split further than a product of its size needs. That makes it a useful example of what each piece costs.

It runs as four services:

```text
Browser ──> web (Next.js)
              ├── /api/auth/*  ──> auth (Hono + Better Auth) ──> auth_db
              └── /backend/*   ──> api (NestJS)              ──> tickets_db
                                         │
                       auth and api add jobs to Redis queues
                                         │
                              notifications worker (BullMQ) ──> email
```

- **Web (Next.js)** is the interface and the only service the browser talks to. It forwards authentication requests to the auth service and everything else to the API, so those two never face the internet directly.
- **Auth (Hono with Better Auth)** owns sign-up, sessions, password reset and email verification.
- **API (NestJS)** owns projects, tickets and comments.
- **Notifications** is a worker with no HTTP port at all. It takes jobs from Redis queues through BullMQ and sends email.

Here's how the four principles show up in practice.

**Boundaries and data.** One PostgreSQL server holds two separate databases: one for auth, one for tickets. The API never queries the auth database. When it needs to know who's asking, it uses the session the auth service has already checked. That means the auth service can change how it stores users without touching the API.

**Access.** The web app checks the session so signed-out visitors don't see project pages, but the real boundary is the API: every protected request is checked against the auth service before it reaches the business logic. If you ask for someone else's ticket, the API answers "not found", so it doesn't even confirm the ticket exists.

**Slow work.** Creating a ticket saves it and adds a job to a queue, then returns. The worker sends the email afterwards and retries failed jobs with exponential backoff. If the queue is unavailable, the error is logged and the ticket is still saved. A broken email system degrades one feature instead of the whole product.

**Independence.** The services don't share a code package for their job formats. Each one declares the messages it sends or reads, and new fields are optional, so a worker can still read messages from an older version of the API. That's what lets services be released one at a time. It also creates an ordering rule: when a new email type is added, the worker that sends it has to be deployed before the service that requests it.

## Microservices with Docker Compose

Running several services locally is a problem a monolith doesn't have. Trackbit uses Docker Compose to start everything with one command, and the setup shows how much coordination is involved:

- Each service has its own multi-stage Dockerfile, so production images contain only what they need to run.
- Database migrations run as one-off jobs, and the API and auth service only start once those jobs have succeeded.
- Every HTTP service has a health check, and Compose waits for each one before starting the services that depend on it.
- Redis is configured to refuse new writes when it's full rather than silently dropping queued jobs.
- The worker finishes its current job before shutting down, so restarting it doesn't lose email.

None of that is difficult on its own. But in a monolith, almost none of it would be needed.

## Infrastructure and operational costs

This is where the decision becomes a business decision. Each extra service brings:

- **More to run and pay for.** Each service needs its own hosting, and usually its own build pipeline. Queues and message brokers become infrastructure you depend on.
- **More to observe.** A single user request now crosses several services. To find out why it failed, you need centralised logs, and eventually tracing that follows a request across services.
- **More ways to fail.** In-memory function calls almost never fail. Network calls do. Every call between services needs a timeout, a retry policy and a plan for when the other side is down.
- **More coordination.** Changing a message format, releasing in the right order, keeping environments consistent: these become ongoing work for someone.

For a large organisation, those costs are worth paying to let many teams work independently. For a five-person startup, they can quietly consume a large share of the engineering time that should go into the product.

## Common mistakes founders should avoid

- **Splitting by technical layer.** A "frontend service", "business logic service" and "database service" just turns function calls into network calls.
- **Sharing one database between services.** It looks like microservices but behaves like a monolith that's harder to change: a distributed monolith.
- **Splitting before the domain is understood.** Boundaries drawn around guesses have to be redrawn, and redrawing them across services is expensive.
- **Making every interaction synchronous.** If service A calls B, which calls C, one slow service slows them all. Use queues for anything that doesn't need an immediate answer.
- **Skipping observability.** Without logs and tracing that cross services, debugging production becomes guesswork.
- **Copying big tech.** Companies with hundreds of services also have whole teams running their platform. Their architecture solves their problems.

## A decision framework

Ask these questions, in order:

1. **Is the product's domain stable?** If not, build a modular monolith and keep the boundaries clean.
2. **Is there a specific, current problem a separate service would solve?** Team contention, a hot spot that needs separate scaling, a part that needs different technology, or slow work that should be isolated. If you can't name one, stay with the monolith.
3. **Can you extract only that part?** Often one or two services next to a monolith solve the real problem. Background job workers are a common first step.
4. **Can the team operate it?** Deployment, monitoring and on-call for each new service need an owner.

If the answer to all four is yes, a microservices architecture is likely a good investment. If not, a well-structured monolith will usually get you further, faster.

## Conclusion

Microservices aren't automatically better than monoliths. They're a way of trading simplicity for independence, and that trade only makes sense when independence solves a problem you actually have.

Building Trackbit as four services taught me what each boundary costs: a network call that can fail, a message format to keep compatible, a container to configure, and another place to look when something breaks. For a product of Trackbit's size, a modular monolith with a background worker would have been the pragmatic choice. That's exactly the kind of judgement this decision needs.

If you're weighing this decision for your own product, the [code for Trackbit is on GitHub](https://github.com/Bakar-se/ticketing), and the [case study](/projects/trackbit) explains how the pieces fit together.
