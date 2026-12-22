---
title: "Kettlio"
seoTitle: "Kettlio: My Gym Management SaaS · Muhammad Abu Bakar"
description: "My own gym management software for gyms in Pakistan: members, fees, reminders and receipts in one place, built and run solo."
stack: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "NextAuth", "TanStack Query", "shadcn/ui", "Tailwind CSS", "Polar", "Vercel"]
date: "2026-12-19"
updated: "2026-12-23"
image: "cover.jpg"
featured: true
noindex: false
draft: false
webUrl: "https://www.kettlio.com"
youtubeUrl: null
githubUrl: null
---

## The problem

Many gyms in Pakistan still keep their members in a paper register. The owner has to work out who has paid, whose membership has expired and who still owes money, usually by flipping through pages and chasing people one by one. Fees get missed, and there's no clear record of what came in.

Kettlio puts all of that in one place: members, their fees, reminders and receipts, in rupees, on the owner's phone.

## My role

Kettlio is my own product. I'm its only developer, so I own all of it: product design, architecture, development and deployment. It's live at [kettlio.com](https://www.kettlio.com) and still in active development.

## How the gym management app works

Kettlio is a multi-tenant SaaS with three roles:

- **Gym owners** run one or more gyms and locations. They manage members, member subscriptions and renewals, payments with PDF receipts, equipment and their own to-dos, and see revenue on a dashboard.
- **Members** hold paid access to a gym for a set period.
- **A super admin** runs the platform itself: plans, gym owners' subscriptions, invites and announcements.

Owners can bulk-import an existing member list, so moving off paper doesn't mean typing everyone in by hand.

## Built with Next.js, PostgreSQL and web push

- **One app, one database.** It's built with Next.js and TypeScript, with Prisma on PostgreSQL, NextAuth for sign-in, and TanStack Query and Table for the data-heavy screens. The UI uses shadcn/ui and Tailwind CSS, and it all runs on Vercel.
- **Reminders that reach the owner.** A daily scheduled job finds subscriptions that are about to expire and sends reminders three ways: an in-app notice, a push notification to the owner's device, and an email.
- **Installable on a phone.** Kettlio is a progressive web app (PWA) with web push, so owners can add it to their home screen and get those reminders like any other app.
- **Billing for the platform.** Gym owners pay for Kettlio through Polar, which handles plans and subscriptions.

## Where it is now

Kettlio is live in production and in active development. Attendance tracking, expense management and staff accounts are next on the list.
