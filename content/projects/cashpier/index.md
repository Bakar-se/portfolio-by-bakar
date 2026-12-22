---
title: "Cashpier"
seoTitle: "Cashpier: Steam Item Marketplace · Muhammad Abu Bakar"
description: "A marketplace for buying and selling Steam game items and skins, which I built solo from Figma designs to delivery."
stack: ["Next.js", "NextAuth", "Prisma", "PostgreSQL", "Cloudflare", "Steam API", "Stripe", "Docker"]
date: "2025-06-01"
updated: "2026-12-23"
image: "cover.jpg"
featured: true
noindex: false
draft: false
webUrl: null
youtubeUrl: null
githubUrl: null
---

## A Steam item marketplace

Cashpier is a marketplace where players buy and sell items and skins from Steam games such as CS:GO, Rust and Dota.

A trade works like this:

1. A seller lists an item with a price.
2. A buyer pays for it through Stripe.
3. The seller is paid out, minus the marketplace's fees.

## My role

I built Cashpier for a client at Future Dev Solutions, as the only developer on it, working directly with the client. I took it from their Figma designs through the architecture and development to delivery.

## The hard part: Steam login with NextAuth

Players already have an identity on Steam, and their items live in their Steam accounts, so Cashpier signs people in with Steam rather than with a new username and password. The rest of the app uses NextAuth for sessions, and Steam sign-in doesn't fit NextAuth out of the box. Integrating Steam login with NextAuth was the hardest part of the build.

## Tech stack

- **Next.js** for the app, with **Prisma** on **PostgreSQL** for the marketplace's data.
- **Stripe** for payments.
- **Cloudflare** in front of the site for bot protection and CAPTCHA, which matters on a marketplace where items have real money value.
- **Docker** for deployment.
