---
title: "Running Several Services Locally with Docker Compose"
seoTitle: "Docker Compose: Multiple Services and Health Checks"
description: "Run multiple services with Docker Compose: health checks, start-up order, database migrations and multi-stage Dockerfiles, with a real Node.js example."
date: "2026-12-31"
category: "DevOps"
tags:
  [
    "Docker",
    "Docker Compose",
    "Node.js",
    "PostgreSQL",
    "Prisma",
    "Microservices",
  ]
project: "trackbit"
draft: false
---

Running one service on your machine is easy. Running four of them, plus a database, a queue and a mail server, is where local development starts to hurt. Something always starts too early, and the README turns into a list of terminals to open in the right order.

Docker Compose can replace that list with one command:

```sh
docker compose up --build
```

Getting containers to start is the easy part. Getting them to start **in the right order, only when the thing they need is ready**, takes a bit more care. This guide shows how, using [Trackbit](/projects/trackbit), an issue tracker I built as four services. All the code is [on GitHub](https://github.com/Bakar-se/ticketing).

## The short version

- `depends_on` on its own waits for a container to **start**, not to be **ready**.
- Add a `healthcheck` to a service, then wait for it with `condition: service_healthy`.
- Run database migrations as a one-off service, and wait for it with `condition: service_completed_successfully`.
- Inside Compose, services reach each other by **service name**, not `localhost`.

## What we're running

| Service                       | What it is                               | Waits for                                                 |
| ----------------------------- | ---------------------------------------- | --------------------------------------------------------- |
| `postgres`                    | Database                                 | -                                                         |
| `redis`                       | Job queue                                | -                                                         |
| `mailpit`                     | Catches email so you can read it locally | -                                                         |
| `auth-migrate`, `api-migrate` | One-off database migrations              | `postgres` to be healthy                                  |
| `auth`                        | Hono sign-in service                     | `auth-migrate` to finish                                  |
| `api`                         | NestJS API                               | `api-migrate` to finish; `redis` and `auth` to be healthy |
| `notifications`               | Worker that sends email                  | `redis` to be healthy                                     |
| `web`                         | Next.js app                              | `auth` and `api` to be healthy                            |

You never write that order down as a list. Each service says what it needs, and Compose works out the rest. Anything that doesn't depend on something else starts in parallel.

## Why depends_on isn't enough

This is the version most people write first:

```yaml
api:
  build: .
  depends_on:
    - postgres
```

It looks right, and it often works. Then one day the API crashes on start-up with a refused connection.

Docker's documentation [is clear about why](https://docs.docker.com/compose/how-tos/startup-order/): by default, Compose waits until a container is running, not until it's ready. PostgreSQL takes a moment before it accepts connections, and longer the first time, when it creates its data files. Your API doesn't wait for that.

The longer form of `depends_on` lets you say what you're waiting for:

| Condition                        | Waits until the dependency               |
| -------------------------------- | ---------------------------------------- |
| `service_started`                | has started (the same as the short form) |
| `service_healthy`                | passes its health check                  |
| `service_completed_successfully` | has run and exited without an error      |

Those last two solve most start-up problems.

## Step 1: add health checks

A health check is a command Docker runs inside the container every few seconds. If it exits with 0, the container is healthy.

Databases usually come with a tool for this:

```yaml
postgres:
  image: postgres:18-alpine
  healthcheck:
    test: ["CMD-SHELL", "pg_isready -U postgres"]
    interval: 5s
    timeout: 3s
    retries: 10

redis:
  image: redis:7-alpine
  healthcheck:
    test: ["CMD", "redis-cli", "ping"]
    interval: 5s
    timeout: 3s
    retries: 10
```

For your own HTTP services, add a small `/health` route and call it. Many examples use `curl`, but slim Node.js images don't include it. Node.js has `fetch` built in, so you don't need to install anything:

```yaml
api:
  healthcheck:
    test:
      [
        "CMD",
        "node",
        "-e",
        "fetch('http://127.0.0.1:4000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))",
      ]
    interval: 10s
    timeout: 3s
    retries: 5
    start_period: 15s
```

`start_period` gives the service time to boot. Failures during it don't count towards `retries`, so a slow start isn't mistaken for a broken service.

### Three things that catch people out

- **Use `127.0.0.1`, not `localhost`.** In some containers, `localhost` resolves to the IPv6 address first. If your server only listens on IPv4, the check fails while the app is working.
- **Keep `/health` simple.** Trackbit's only says that the process can answer requests. If it also checked the database, one slow query could mark every service unhealthy at once.
- **An unhealthy container isn't restarted.** Compose uses the result to decide what may start. `restart: unless-stopped` reacts when a container _exits_, not when its check fails.

Trackbit's worker has no health check, because it has no HTTP port to call. Nothing waits for it, so locally that's fine.

## Step 2: run migrations as their own service

Your API needs its tables before it starts. A common answer is to run migrations in the API's start command. It works with one copy, but it ties two jobs together: every restart runs migrations again, and the production image has to carry your migration tool.

Trackbit gives each migration its own service, which runs once and exits:

```yaml
api-migrate:
  build:
    context: .
    dockerfile: apps/api/Dockerfile
    target: migrate
  environment:
    DATABASE_URL: postgresql://postgres:postgres@postgres:5432/tickets_db
  depends_on:
    postgres:
      condition: service_healthy
  restart: "no"

api:
  depends_on:
    api-migrate:
      condition: service_completed_successfully
    redis:
      condition: service_healthy
    auth:
      condition: service_healthy
```

Read it from the bottom up. The API starts after its migrations succeed, and they start after PostgreSQL is ready. If a migration fails, the API doesn't start, and the error is in the migration's own log:

```sh
docker compose logs api-migrate
```

`restart: "no"` matters. Without the quotes, YAML can read `no` as `false`. With a restart policy like the other services have, a job that's meant to run once would keep running.

### The newer option: pre_start

Docker now has [init containers](https://docs.docker.com/compose/how-tos/init-containers/) for Compose: `pre_start` steps that run before a service starts. Docker recommends them over a one-off service when the setup belongs to a single service, partly because finished steps don't show up as exited containers in `docker compose ps`.

I haven't moved Trackbit to it. The one-off service is widely understood, and it's still the better fit when several services wait for the same setup.

## Step 3: build small images with multi-stage Dockerfiles

The `target: migrate` line above works because one Dockerfile can describe several images. Each `FROM` begins a new stage, and you choose which one to build:

```dockerfile
# apps/api/Dockerfile (simplified)
FROM node:24-alpine AS deps
WORKDIR /repo
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
# … and the package.json of every other app
RUN --mount=type=cache,target=/root/.npm npm ci -w apps/api

FROM deps AS build
COPY apps/api apps/api
WORKDIR /repo/apps/api
RUN DATABASE_URL=postgresql://build:build@localhost:5432/build npx prisma generate
RUN npm run build

# Runs the migrations, then exits
FROM build AS migrate
CMD ["../../node_modules/.bin/prisma", "migrate", "deploy"]

FROM node:24-alpine AS prod-deps
# … the same copies, then:
RUN npm ci -w apps/api --omit=dev

# The last stage is what you get by default
FROM node:24-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /repo
COPY --from=prod-deps /repo/node_modules ./node_modules
COPY --from=build /repo/apps/api/dist ./apps/api/dist
COPY apps/api/package.json ./apps/api/
USER node
WORKDIR /repo/apps/api
CMD ["node", "dist/main.js"]
```

What each part gives you:

- **`package.json` files are copied before the code.** Docker reuses the install step until your dependencies change, so editing a source file doesn't reinstall everything.
- **`migrate` starts from `build`**, so it has the Prisma command-line tool and the migration files. The final image has neither.
- **`runtime` starts from a clean image** and copies in only the built code and production dependencies. It runs as the `node` user, not root.
- **The `DATABASE_URL` in the build is a placeholder.** Prisma's config file reads that variable, but generating the client doesn't connect to a database.

`CMD ["node", "dist/main.js"]` starts Node.js directly. If you use `npm start`, npm sits in between, and the stop signal may not reach your app the way you expect. That matters for [finishing background jobs before shutdown](/blog/post/background-jobs-nodejs-bullmq).

## Step 4: let services find each other

Compose puts your services on one private network, where [each service's name is its address](https://docs.docker.com/compose/how-tos/networking/):

```yaml
api:
  environment:
    DATABASE_URL: postgresql://postgres:postgres@postgres:5432/tickets_db
    AUTH_URL: http://auth:4001
    REDIS_URL: redis://redis:6379
```

**Inside a container, `localhost` means that container**, not your machine and not the other services. If something works with `npm run dev` but not in Compose, check this first.

`ports` is only for reaching a service from your own machine. Services don't need it to talk to each other. When you do publish a port for something like a database, limit it to your machine:

```yaml
ports:
  - "127.0.0.1:6379:6379"
```

Without the `127.0.0.1`, other devices on your network may be able to connect.

### Watch for addresses fixed at build time

This one is specific to Next.js. Trackbit's web app forwards requests to the API with rewrites, and Next.js saves their destinations **when you build**. Setting the address in `environment` is too late, so it has to be a build argument:

```dockerfile
ARG API_INTERNAL_URL=http://api:4000
ENV API_INTERNAL_URL=$API_INTERNAL_URL
RUN npm run build
```

## Step 5: handle configuration and data

**Fail early when a secret is missing.** Compose can stop with a clear message instead of starting a broken service:

```yaml
BETTER_AUTH_SECRET: ${BETTER_AUTH_SECRET:?Set BETTER_AUTH_SECRET in .env}
WEB_ORIGIN: ${PUBLIC_URL:-http://localhost:3000}
```

`:?` means required, and `:-` gives a default. Commit an `.env.example`, and keep `.env` out of Git.

**Keep data in a named volume**, so it survives when containers are replaced:

```yaml
postgres:
  volumes:
    - pgdata:/var/lib/postgresql
    - ./infra/postgres/init:/docker-entrypoint-initdb.d:ro
```

Two details about the PostgreSQL image, both in [its documentation](https://github.com/docker-library/docs/blob/master/postgres/README.md):

- **The path changed in version 18.** It's `/var/lib/postgresql` from 18 onwards, and `/var/lib/postgresql/data` before that. The wrong one can mean losing your data when the container is replaced.
- **Init scripts only run on an empty data folder.** Trackbit uses one to create a database for each service. If you add a script later, it won't run until you delete the volume.

## The commands you'll use every day

```sh
docker compose up --build        # build and start everything
docker compose up -d --wait      # start in the background, return when healthy
docker compose ps                # what's running, and is it healthy?
docker compose logs -f api       # follow one service
docker compose up -d --build api # rebuild one service
docker compose down              # stop and remove containers, keep data
docker compose down -v           # the same, and DELETE the data
```

You don't have to run everything in Docker either. While working on one service, you can start only what it needs and run the service itself on your machine with fast reloads:

```sh
docker compose up -d --wait postgres redis mailpit
```

In that case, your app connects to `localhost`, because it's now outside the Compose network.

## When a service won't start

1. **Run `docker compose ps -a`.** Look for a service that's unhealthy, or a migration that exited with an error. Everything waiting for it will be stuck too.
2. **Read that service's logs**, not those of the one that's waiting.
3. **Run its health check by hand.** For example, `docker compose exec postgres pg_isready -U postgres`.
4. **Look for `localhost`** in an address that should be a service name.
5. **Still stuck, and your local data doesn't matter?** Run `docker compose down -v` and start fresh.

## Start-up order isn't reliability

`depends_on` helps when the system starts. It won't help an hour later, when the database restarts or Redis drops out. Your services still need to cope with losing something they depend on.

I learned that with Redis. Compose made sure it was healthy before the API started, and [creating a ticket still hung when I stopped it](/blog/post/background-jobs-nodejs-bullmq) while everything was running. Health checks got the system up. Timeouts and error handling kept it working.

## Conclusion

To run multiple services with Docker Compose, let each one say what it needs: a health check for anything others wait for, a one-off service for migrations, and `depends_on` with the right condition. Then a new developer can clone the repo, add a secret, and run one command.

If you're still deciding whether you need several services, start with [Microservices Architecture for Startups](/blog/post/microservices-architecture-for-startups). To see how these ones share a sign-in, read [Authentication in Microservices](/blog/post/authentication-in-microservices).
