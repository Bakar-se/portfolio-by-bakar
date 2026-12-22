---
title: FERD AI - an AI-powered design-system SaaS platform
seoTitle: "FERD AI: AI Design System Generator · Muhammad Abu Bakar"
description: "An AI-powered SaaS that generated design systems and website-ready UI configuration from a few guided choices."
stack:
  - Next.js
  - Shadcn
  - TailwindCSS
  - PostgreSQL
  - Prisma
  - OpenAI API
  - OpenRouter
  - LangChain
  - LangGraph
date: 2025-11-01
image: cover.png
featured: true
noindex: false
draft: false
webUrl:
youtubeUrl:
githubUrl:
---

## The problem

A design system is one of the first things a product team needs and one of the slowest to get right: colours, type, spacing, radius, light and dark modes, all kept consistent across every screen. Most teams either copy someone else's or spend weeks building their own before any real UI gets made.

FERD.ai set out to shorten that to minutes. You describe what you want through a few guided choices, and it generates a design system, plus website-ready UI configuration, that developers can drop straight into a project.

## My role

I was a Senior Software Engineer at Future Dev Solutions from May 2024 to November 2025, and FERD.ai was one of the products I worked on there. I built its AI design-system and website-generation workflow, from the architecture through to delivery, working with the AI lead, the designer, the product manager and the client.

## How it works

1. **Guided inputs.** Instead of a blank prompt box, the user picks from structured options: colour style, primary colour, corner radius, light or dark mode. Structured input gives the model far less room to wander than free text.
2. **Generation.** The AI workflow turns those choices into a full set of design tokens: colours, radius and the rest of the system.
3. **Preview and customise.** The result is previewed straight away, and every value can be adjusted by hand.
4. **Export.** The tokens come out as configuration a developer can use as-is, with no translating a mockup into code.

## Decisions

- **A workflow, not a single prompt.** The generation runs as a series of steps built with LangChain and LangGraph, rather than one large request. Each step has one job, so a bad result can be traced to the step that produced it and fixed there.
- **More than one model provider.** Models are reached through both the OpenAI API and OpenRouter, so the workflow isn't tied to one provider's models or pricing.
- **Tokens that match the frontend.** The UI is built with Next.js, Tailwind CSS and shadcn/ui, and the generated output targets the same kind of setup, so what you see in the preview is what you get in code.
- **Saved, editable systems.** Generated design systems are stored in PostgreSQL through Prisma, so users can return to one and keep refining it.

## The result

FERD.ai went from architecture to a delivered product, with the generation workflow at its centre.
