---
title: "Fora (Orby POS)"
seoTitle: "Fora (Orby POS): Restaurant SaaS · Muhammad Abu Bakar"
description: "A restaurant POS system with admin, waiter, QR menu, kiosk, kitchen and bar apps, built with Next.js and React Native."
stack: ["Next.js", "React Native", "PostgreSQL", "Prisma", "NextAuth", "Docker", "AWS"]
date: "2025-11-01"
updated: "2026-12-23"
image: "cover.jpg"
featured: true
noindex: false
draft: false
webUrl: null
youtubeUrl: null
githubUrl: null
---

## A restaurant POS system in five apps

Fora, first called Orby POS, is an all-in-one restaurant POS (point-of-sale) system for restaurants and restaurant chains. It's a set of apps that each serve one part of the restaurant:

- an **admin dashboard** for owners and managers, covering menus and stock;
- a **waiter app** for taking orders at the table;
- a **QR menu** that guests scan to order from their own phone;
- a **kiosk** for self-service ordering;
- **kitchen and bar apps** that show what needs to be prepared.

It's live in production on AWS.

## My role

I worked on Fora as a Senior Software Engineer at Future Dev Solutions, from May 2024 to November 2025. I worked across the whole product: the web admin, the mobile apps and the backend, covering new features, bug fixes and production support.

I also led a team of three developers, one on the web and two on React Native. That meant reviewing their code, setting the standards we built to, and working through edge cases with them before they turned into bugs. I worked closely with QA and the designer too.

## The hard part: keeping every app and the stock in sync

An order in Fora doesn't stay in one app. It can start on the waiter app or on a guest's phone through the QR menu, then has to show up in the kitchen or at the bar, move through preparation, and end with the food being served. Along the way, the stock it uses has to come out of inventory.

Every app has to agree on the state of every order, at every step, across a busy service. Keeping the waiter, QR menu, kitchen, bar and admin apps in step, with stock management following the same orders, was the hardest problem I worked on in Fora.

## Running in production on AWS

Fora runs on AWS in Docker containers and scales horizontally: when load goes up, more containers run side by side rather than one server getting bigger. The web apps are built with Next.js, the mobile apps with React Native, and the data lives in PostgreSQL through Prisma, with NextAuth for sign-in.
