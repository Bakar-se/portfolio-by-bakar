---
title: "ExpertTutor"
seoTitle: "ExpertTutor: Tutoring SaaS Platform · Muhammad Abu Bakar"
description: "A production tutoring SaaS I lead as its sole engineer, from architecture and features to payments and support."
stack: ["Next.js", "NestJS", "BullMQ", "MongoDB", "Socket.IO", "Twilio", "Docker", "SST", "Pulumi", "AWS", "Bitbucket", "Webflow"]
date: "2025-12-01"
updated: "2026-12-23"
image: "cover.jpg"
featured: true
noindex: false
draft: false
webUrl: null
youtubeUrl: null
githubUrl: null
---

## An online tutoring platform

ExpertTutor is a production online tutoring platform. Students and tutors meet for live lessons every day, working together on a shared whiteboard, and the platform handles everything around those lessons: scheduling, payments, accounts and a public marketing site.

## My role

I joined as Lead Software Engineer in December 2025, and I'm the only engineer on the product. That makes me responsible for all of it:

- production support, bug fixes and new features;
- architecture decisions and code reviews;
- sprint and release planning;
- working with stakeholders and the marketing team;
- keeping infrastructure costs and resources in check.

## Features I've built and improved

- **Better lesson tools.** New tools for the collaborative whiteboard that tutors and students use during live lessons.
- **Announcements.** An announcements feature inside the platform.
- **Role-based access control (RBAC).** Clear, enforced permissions for the different kinds of users on the platform.
- **GDPR compliance.** Changes to how the platform handles personal data, to meet GDPR.
- **Payments.** Fixed issues in the Stripe payment flow.
- **Marketing site in step with the app.** The public site runs on Webflow, and I keep it aligned with what the app actually offers.

## Results

- **Pages load 1.5× faster**, after moving images to be served through a CDN.
- **AWS costs fell by 40%**, partly through automatic cleanup of files in S3 that nothing used any more.

## Tech stack: Next.js, NestJS and AWS

The app is built with Next.js on the front end and NestJS on the back end, with MongoDB for data, BullMQ for background jobs and Socket.IO for real-time features. It runs on AWS (including ECS, EC2, S3, CloudFront and DynamoDB), with infrastructure defined in SST and Pulumi and deployed with Docker.
