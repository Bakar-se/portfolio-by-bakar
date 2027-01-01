---
title: "Multi-Agent AI-Powered Customer Support System"
seoTitle: "Multi-Agent AI Customer Support System · Muhammad Abu Bakar"
description: "A multi-agent support system in LangGraph that handles Care+ insurance cancellations, retention offers, tech support and billing questions."
stack: ["Python", "LangChain", "LangGraph", "Gemini", "FAISS", "RAG", "SentenceTransformers", "Pydantic"]
date: "2026-02-01"
updated: "2026-12-23"
image: "cover.png"
featured: true
noindex: false
draft: false
webUrl: null
youtubeUrl: null
githubUrl: "https://github.com/Bakar-se/multi-agentic-support-system"
---

## The problem: one support line, very different requests

TechFlow Electronics sells Care+, an insurance plan for customers' phones. Customers get in touch for very different reasons: some want to cancel Care+, some have a phone that isn't working, and some have a question about a charge.

Those conversations need different handling. A customer who wants to cancel should hear a retention offer that fits why they're leaving before anything is cancelled. A customer with a technical problem should get help fixing it, not a discount. And nothing should be cancelled until the customer has clearly confirmed it.

Rather than one general-purpose chatbot, I built a support system that handles all of that with a team of AI agents, each with one job.

## How the multi-agent workflow works

The agents are orchestrated with LangGraph. While handling a message they share one state, so each agent sees what the ones before it decided: the customer's intent, their profile, the policy retrieved and any offer made.

1. **Orchestrator.** Greets the customer, asks for their email, and classifies what they want: to cancel, technical help, a billing question, or something general. For cancellations it also works out why: cost, a problem with the device, or doubts about whether the plan is worth it. It returns that as structured output and routes the conversation. It never tries to retain or cancel anyone itself.
2. **Retention agent.** Handles cancellations. It looks up the customer, reads the relevant Care+ policy, and calculates an offer based on the customer's tier and their reason for leaving. It must try to keep the customer before anything is cancelled, and only hands over once the customer has explicitly confirmed they still want to cancel.
3. **Processor agent.** Carries out confirmed cancellations: it updates the customer's status, refers to the refund and return policy, and confirms what happened. It doesn't try to persuade anyone.
4. **Tech support agent.** Walks the customer through fixing their problem, step by step, using the troubleshooting guide.
5. **Billing agent.** Looks up the customer and explains their charges using the billing policies.

The tech support and billing agents are never allowed to offer discounts or attempt retention, so a customer asking for help doesn't get treated as someone about to leave.

## Grounding answers in policy with RAG

The agents answer from TechFlow's own documents, not just from what the model already knows, using retrieval-augmented generation (RAG). The return policy, the Care+ benefits and the troubleshooting guide are split into chunks, embedded with SentenceTransformers and stored in a FAISS index. Each agent retrieves the most relevant chunks for the conversation and answers from them.

Three tools give the agents access to data: one looks up a customer's profile, one calculates a retention offer from the business rules, and one updates a customer's status and logs the change.

## Testing it

I tested the system as a customer would use it, running conversations through it by hand across different situations. It also includes five scripted scenarios, one for each main path:

- cancelling because the plan costs too much;
- cancelling because the phone is faulty;
- questioning whether the plan is worth keeping;
- asking for help with a technical problem;
- asking about an unexpected charge.

Each scenario checks that the conversation reaches the right agent, uses the right tools and retrieval, and ends with the right outcome. Every step is logged as it runs: which agent is active, each tool call, what was retrieved and the final result.

The model is Google Gemini 2.5 Flash. The code is [on GitHub](https://github.com/Bakar-se/multi-agentic-support-system).
