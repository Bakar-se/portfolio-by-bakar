---
title: "Trackbit"
seoTitle: "Trackbit: Microservices Issue Tracker · Muhammad Abu Bakar"
description: "An issue tracker built as microservices: a Next.js web app, a NestJS API, a Hono auth service and a BullMQ email worker, run with Docker Compose."
stack: ["Next.js", "NestJS", "Hono", "Better Auth", "PostgreSQL", "Prisma", "Redis", "BullMQ", "Docker", "Expo", "TypeScript"]
date: "2026-10-20"
image: null
featured: true
noindex: false
draft: false
webUrl: null
youtubeUrl: null
githubUrl: "https://github.com/Bakar-se/ticketing"
---

## Why I built it: learning microservices on a real product

Most of what I'd built had one backend doing everything. I wanted to understand what changes when an application is split into services that each own one job: where the boundaries go, how authentication works across them, how slow work gets moved off the request, and what it takes to run all of it together.

So I built Trackbit, an issue tracker in the spirit of Jira, as an independent project. It's small enough to finish, but it has real workflows: projects, tickets, a board, comments, and email when work changes.

## What it does

- **Projects** with a short key such as `WEB`, so every ticket gets a stable id like `WEB-12`.
- **Tickets** with a status, a priority, story points and a due date, moved across a drag-and-drop Kanban board or kept in a backlog.
- **Comments** on tickets.
- **Accounts:** sign-up, sign-in, email verification, password reset, and changing your email address.
- **Email notifications** when a ticket is created or a comment is added.
- **A mobile app** built with Expo: a thin companion that signs in and lists your projects through the same backend.

## The architecture: four services, one product

| Service | Owns |
| --- | --- |
| **Web** (Next.js) | The interface. It's the only service the browser talks to, and it forwards requests to the others. |
| **Auth** (Hono + Better Auth) | Sign-up, sessions, password reset, and email verification and change. |
| **API** (NestJS) | Projects, tickets and comments. |
| **Notifications worker** (BullMQ) | Sending email. It has no HTTP port; it only takes jobs from a queue. |

They share one PostgreSQL instance, accessed through Prisma, but each service has its own database: auth stores users and sessions, and the API stores projects and tickets. The API never queries the auth database. When it needs to know who's asking, it gets that from the session the auth service has already checked. Redis holds the job queues, and Docker Compose runs everything together.

## Authentication across service boundaries

Keeping authentication in its own service meant deciding where access is actually enforced. The web app checks the session so signed-out visitors don't see project pages, but the real boundary is the API: every protected request is checked against the auth service before it reaches the business logic. Someone else's ticket is returned as "not found", so the API doesn't even confirm it exists.

## Moving email off the request

Sending email inside a request makes users wait on a mail server. Instead, the API and the auth service add a job to a Redis queue and return straight away, and the notifications worker sends the email. Failed jobs retry with exponential backoff. If the queue is down, the ticket is still saved and the request still succeeds.

## Running several services as one

Each service has its own multi-stage Dockerfile. Compose starts the database first, runs migrations as one-off jobs, and starts the API and auth service only once those succeed. Health checks tell Compose when each service is ready.

## What I learned

The biggest lesson was that microservices aren't free. Splitting the system made each part simpler on its own, but it added configuration, communication between services, harder debugging and more to deploy. That's worth it when the parts genuinely need to change or scale independently, and not before. Trackbit gave me a place to see those trade-offs in practice, beyond building features.

The code is [on GitHub](https://github.com/Bakar-se/ticketing).
