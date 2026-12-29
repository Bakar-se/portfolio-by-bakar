---
title: "Background Jobs in Node.js with BullMQ and Redis: A Practical Guide"
seoTitle: "Background Jobs in Node.js with BullMQ: A Practical Guide"
description: "Run background jobs in Node.js with BullMQ and Redis: a separate worker, retries, duplicate protection, clean shutdown, and what to do when Redis is down."
date: "2026-12-29"
category: "Architecture"
tags: ["BullMQ", "Redis", "Node.js", "Background Jobs", "NestJS", "Docker"]
project: "trackbit"
draft: false
---

Adding a background job in Node.js takes about ten lines. You create a queue, add a job, and a worker picks it up. Every BullMQ tutorial gets you that far.

The harder question is what happens on a bad day. When I stopped Redis under [Trackbit](/projects/trackbit), an issue tracker I built, creating a ticket went from 30 milliseconds to no answer after 25 seconds. The ticket had been saved. The request was stuck waiting to queue an email about it.

This guide covers both halves: how to set up background jobs with BullMQ and Redis, and how to keep them from hurting you when something fails. The code comes from Trackbit, which is [open source](https://github.com/Bakar-se/ticketing), and it uses BullMQ 6.

## When you need a queue, and when you don't

A queue lets a request hand work to another process and return straight away. It's worth having when the work is:

- **Slow**, like sending email, generating a PDF or resizing images.
- **Dependent on someone else's service**, which will sometimes be down and need a retry.
- **Not needed for the response.** The user wants to know their ticket was saved, not that an email was delivered.

You probably don't need one when:

- **The user is waiting for the result.** Queuing it only adds steps before they get the same answer.
- **The work is fast and reliable.** Another database write in the same transaction is simpler and safer.
- **Losing it now and then is fine.** A best-effort call after the response may be enough.

A queue isn't free. It's another process to deploy, a data store to run, and a new set of failures, which is what most of this guide is about.

## Redis or PostgreSQL?

BullMQ was built on Redis, but since version 6 it can also [run on PostgreSQL](https://docs.bullmq.io/guide/postgresql). If PostgreSQL is already your database, that's one less thing to operate. BullMQ's docs say throughput is usually lower than on Redis, and call Redis "the default and the most battle-tested option".

Trackbit uses Redis. Its queues are shared by services that each have their own database, and Redis gives them a neutral place to meet. For a single application that already runs PostgreSQL and has modest job volumes, I'd look at the PostgreSQL option first.

The rest of this guide assumes Redis.

## How Trackbit's queues are wired

Trackbit has two services that need to send email, and one worker that sends it:

```text
api (NestJS)  ──> "notifications" queue ──┐
                                          ├──> worker (BullMQ) ──> email
auth (Hono)   ──> "auth-emails" queue  ───┘
```

- The **API** queues an email when a ticket is created, a comment is added or someone is invited to a project.
- The **auth service** queues password resets and email verification.
- The **worker** is its own container with no HTTP port. It only takes jobs from the two queues.

Running the worker separately means a burst of email can't slow down the API, and either one can restart without the other.

BullMQ 6 no longer installs a Redis client for you, so add both packages:

```sh
npm install bullmq ioredis
```

## Step 1: add a job

Here's the simple version, close to what Trackbit started with:

```ts
import { Queue } from "bullmq";
import { Redis } from "ioredis";

const connection = new Redis(process.env.REDIS_URL!);
const queue = new Queue("notifications", { connection });

await queue.add("ticket.created", job, {
  attempts: 3,
  backoff: { type: "exponential", delay: 1000 },
  removeOnComplete: 100,
  removeOnFail: 500,
});
```

The options matter more than they look:

- **`attempts`** is the total number of tries. Without it, a failed job [isn't retried at all](https://docs.bullmq.io/guide/retrying-failing-jobs).
- **`backoff`** spaces the retries out. With three attempts, this retries after one second, then two.
- **`removeOnComplete` and `removeOnFail`** limit how many finished jobs are kept. By default, BullMQ [keeps them all forever](https://docs.bullmq.io/guide/going-to-production), and Redis slowly fills up.

This works well until Redis goes away. We'll come back to that.

## Step 2: process it in a worker

The worker connects to the same queue by name and runs a function for each job:

```ts
import { Worker } from "bullmq";
import { Redis } from "ioredis";

// Workers should wait for Redis to come back, however long it takes
const connection = new Redis(process.env.REDIS_URL!, {
  maxRetriesPerRequest: null,
});

const worker = new Worker(
  "notifications",
  async (job) => {
    const { subject, text } = buildEmail(job.data);
    await transport.sendMail({ to: job.data.recipientEmail, subject, text });
  },
  { connection, concurrency: 5 },
);

worker.on("completed", (job) => console.log(`sent ${job.name} (job ${job.id})`));
worker.on("failed", (job, err) =>
  console.error(`${job?.name} (job ${job?.id}) failed: ${err.message}`),
);
```

If the function throws, the job has failed and BullMQ retries it. If it returns, the job is done.

`concurrency: 5` lets one worker handle five jobs at once. That suits work that mostly waits on a network, like email. It doesn't help with heavy computation, which blocks the whole process; BullMQ has [sandboxed processors](https://docs.bullmq.io/guide/workers/concurrency) for that.

Log failures for **every** worker you start. Trackbit runs two in one process, and for a while only one of them had listeners. A password reset email could fail all its attempts without leaving a trace.

Log the job's name and ID, but not its data. Trackbit's auth emails contain one-time links, and those shouldn't end up in logs.

## Step 3: decide what happens when Redis is down

This is the step most guides skip, and the one your users will notice.

Trackbit's API had a `try/catch` around `queue.add()`. The intention was sensible: the ticket is already saved, so if the email can't be queued, log it and carry on. But the `catch` didn't get its chance. When Redis is unreachable, `add()` doesn't fail. [It waits for a reconnection](https://docs.bullmq.io/patterns/failing-fast-when-redis-is-down), and the request waits with it.

The documented fix is to turn off the client's offline queue, so commands fail instead of being held:

```ts
const connection = new Redis(process.env.REDIS_URL!, {
  enableOfflineQueue: false,
  maxRetriesPerRequest: 0,
});
```

That helps, but **it wasn't enough**. If Redis was already down when the API started, `add()` still waited, because BullMQ first waits for the connection to become ready. A frozen Redis, which accepts connections but never answers, is another case to cover.

So the API also puts a hard limit on the whole operation:

```ts
// apps/api/src/queue/notifications.service.ts (simplified)
async enqueue(job: NotificationJob, jobId: string): Promise<boolean> {
  const signal = AbortSignal.timeout(1000);
  try {
    if (this.connection.status !== "ready") {
      await once(this.connection, "ready", { signal }); // from node:events
    }
    // orAbort: a small helper that stops waiting when the signal fires
    await orAbort(this.queue.add(job.type, job, { jobId /* … */ }), signal);
    return true;
  } catch (err) {
    this.logger.error(`Could not enqueue ${job.type}: ${(err as Error).message}`);
    return false;
  }
}
```

Here's how long creating a ticket took, before and after:

| Redis | Before | After |
| --- | --- | --- |
| Running normally | 30 ms | 25 ms |
| Stopped while the API is running | No answer after 25 s | 1.0 s |
| Already down when the API starts | No answer after 25 s | 0.2 s |
| Frozen: connects, but never answers | No answer after 25 s | 1.0 s |

These are single requests on a local Docker setup, so treat them as a demonstration rather than a benchmark. In every "after" case, the ticket was saved and the request succeeded.

### The trade-off you're choosing

With Redis down, that email is never sent. For a "ticket created" notification, I think that's right. It wouldn't be for a payment receipt. If a job must never be lost, save it to your database in the same transaction as the record, and have a separate process move it to the queue. That's known as the **outbox pattern**.

Different jobs can deserve different answers in the same product. Trackbit's auth service keeps retrying a password reset email in the background for 60 seconds before giving up, and the request never waits for it. There's a security reason too: if the response were slower only when an account exists, its timing would reveal which emails are registered.

## Step 4: expect jobs to run twice

BullMQ aims to run each job once, but it can't promise to. If a worker crashes, or is too busy to renew its lock on a job, the job is considered [stalled](https://docs.bullmq.io/guide/workers/stalled-jobs) and handed to another worker. So a job needs to be **idempotent**: safe to run more than once.

There are two different duplicates to prevent.

**The same job added twice.** Give the job an ID based on the event behind it:

```ts
await enqueue(job, `ticket.created-${ticket.id}`);
```

BullMQ [ignores a job whose ID already exists](https://docs.bullmq.io/guide/jobs/job-ids) in the queue. Two details to know: an ID can't contain a colon, and once a job has been removed, its ID can be used again.

**The same job run twice.** A job ID doesn't help here, so the worker has to check. Trackbit marks a job as sent as soon as the mail server accepts the email:

```ts
async (job) => {
  if (job.progress === "sent") return; // an earlier run already sent it

  await transport.sendMail({
    messageId: `<${queue}-${job.id}-${job.timestamp}@trackbit.local>`,
    /* … */
  });

  // The email is out, so failing here must not trigger a retry
  await job.updateProgress("sent").catch(logError);
};
```

A small gap remains. If the worker dies after sending but before marking the job, the email goes out again. The repeated email has the same `Message-ID`, which gives mail servers a way to recognise the copy. For email, that's good enough. For charging a card, use an idempotency key that your payment provider checks.

## Step 5: shut down cleanly

Every deploy stops your worker. If it stops halfway through a job, that job is recovered later and may run twice.

When Docker or Kubernetes stops a container, it sends `SIGTERM`, waits, and then kills it. Use that time to finish the jobs in progress:

```ts
const shutdown = async () => {
  setTimeout(() => process.exit(1), 20_000); // don't wait forever
  await Promise.all(workers.map((worker) => worker.close()));
  await connection.quit();
  process.exit(0);
};
process.once("SIGTERM", shutdown);
process.once("SIGINT", shutdown);
```

`worker.close()` stops taking new jobs and waits for the active ones. Three things are easy to get wrong:

- **Close every worker.** Trackbit's first version closed one of its two, so a deploy could interrupt a password reset email.
- **Set a time limit.** `close()` [has no timeout of its own](https://docs.bullmq.io/guide/workers/graceful-shutdown) in Node.js, and in Trackbit it never returned while Redis was away.
- **Give the container long enough.** Docker waits 10 seconds by default. Trackbit's worker sets `stop_grace_period: 30s` in Docker Compose, longer than its own 20-second limit.

If your producer is a NestJS app, call `app.enableShutdownHooks()` too. Without it, Nest doesn't run your cleanup code on `SIGTERM`.

## Step 6: configure Redis for a queue

Redis is often set up as a cache, where losing data is fine. A queue needs the opposite:

```yaml
# docker-compose.yml
redis:
  image: redis:7-alpine
  command: ["redis-server", "--maxmemory-policy", "noeviction", "--appendonly", "yes"]
  ports:
    - "127.0.0.1:6379:6379"
  volumes:
    - redisdata:/data
```

- **`noeviction`** makes a full Redis refuse new writes rather than delete existing keys, which could be your jobs. BullMQ's [production guide](https://docs.bullmq.io/guide/going-to-production) calls it the only setting that guarantees its queues work correctly.
- **`appendonly`**, with a named volume, keeps queued jobs across a restart.
- **`127.0.0.1`** publishes the port to your own machine only. Job data is stored as plain text, so treat access to Redis as access to everything in your jobs.

If you already use Redis as a cache that evicts keys, run a second instance for the queue.

## Step 7: change job formats safely

Once the producer and worker are deployed separately, they'll sometimes be running different versions. Jobs also outlast deploys: one queued by yesterday's API may be processed by today's worker. Two rules cover most of it.

**New fields are optional.** When Trackbit added ticket keys like `WEB-12` to its emails, the worker had to cope with jobs that didn't have one:

```ts
const label = d.ticketKey ? `${d.ticketKey}: ${d.ticketTitle}` : d.ticketTitle;
```

**Deploy the worker first when you add a job type.** Otherwise the new producer sends jobs that the old worker doesn't understand. Removing a type works the other way round: stop producing it, let the queue drain, then remove it from the worker.

## Testing background jobs

Mocks won't tell you much here, because the bugs live between the processes. Trackbit's most useful tests start the real worker against a real Redis and a small fake mail server, then check that:

1. An email being sent when `SIGTERM` arrives is delivered before the process exits, on both queues.
2. A failed job is logged, without its one-time link.
3. A job already marked as sent doesn't send again.

For the producer, a test points it at a server that accepts connections and never replies, then checks that it gives up in time. It's a few lines of `node:net`, and it catches the frozen Redis case.

Run them against the old code as well. Three of the four worker tests failed there, which is how I know they test something.

## A checklist before production

1. **Does the request survive without Redis?** Stop Redis and try it, including starting the app while Redis is down.
2. **Is every job safe to run twice?**
3. **Are `attempts` and `backoff` set?** The default is no retries.
4. **Does every worker log its failures**, without sensitive data?
5. **Does shutdown close every worker**, with a limit shorter than the container's?
6. **Is Redis set to `noeviction`, with persistence on?**
7. **Are finished jobs removed?**
8. **Can the worker read jobs from the previous version?**

## Conclusion

BullMQ makes background jobs in Node.js easy to add. Making them dependable comes down to a few decisions: how long a request may wait for Redis, what happens to a job that can't be queued, and what happens when one runs twice.

If you only do one thing after reading this, stop Redis on your machine and use your app. I had a `try/catch` in the right place and a comment saying a Redis problem wouldn't break the request. Both were wrong, and it took one test to find out.

For the bigger picture, [Microservices Architecture for Startups](/blog/post/microservices-architecture-for-startups) covers when a separate worker is worth it, and [Authentication in Microservices](/blog/post/authentication-in-microservices) covers the other half of Trackbit's backend. The full code is [on GitHub](https://github.com/Bakar-se/ticketing).
