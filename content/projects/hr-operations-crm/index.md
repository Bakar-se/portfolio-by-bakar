---
title: "HR Operations CRM"
seoTitle: "HR Management CRM on the MERN Stack · Muhammad Abu Bakar"
description: "An HR management system for employee records, attendance, salaries, leave, job applications and onboarding, built on the MERN stack."
stack: ["React", "Express", "Node.js", "Mongoose", "MongoDB"]
date: "2024-04-01"
updated: "2026-12-23"
featured: true
noindex: false
draft: false
webUrl: null
youtubeUrl: null
githubUrl: null
---

## An HR management system for one HR team

This is an internal CRM for a company's HR team. It brings the team's day-to-day work into one system:

- **employee records**;
- **attendance**;
- **salaries**;
- **leave** requests;
- **job applications**;
- **onboarding** for new hires.

## My role

I built it as a Full Stack Software Engineer at VisionvBird Technologies, between February 2023 and April 2024. I started as the only developer on the project. When the team grew to three developers, my job changed from building everything myself to splitting up the work and delegating tasks across the team.

## The hard part: attendance management with face-recognition machines

The company records attendance with ZKTeco face-recognition machines, connected over the office network by Wi-Fi. Employees check in at the machine, not in the CRM.

So the attendance module couldn't rely on people entering their hours. It had to take its data from the ZKTeco machines over the network, and that made it the most complex part of the system.

## Built on the MERN stack

It's a MERN stack app: React on the front end, Node.js with Express on the back end, and MongoDB as the database through Mongoose.
