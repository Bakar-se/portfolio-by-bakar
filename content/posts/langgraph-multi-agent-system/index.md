---
title: "How to Build a Multi-Agent AI System with LangGraph"
seoTitle: "LangGraph Multi-Agent Tutorial: Build an AI Support System"
description: "Build a multi-agent AI system with LangGraph: an orchestrator that routes with structured output, specialist agents, RAG grounding, and guardrails in code."
date: "2027-01-01"
category: "AI"
tags: ["LangGraph", "LangChain", "AI Agents", "RAG", "Python", "Gemini"]
project: "ai-customer-support"
draft: false
---

The first version of an AI support assistant is usually one chatbot with one long prompt: be helpful, know our policies, offer a discount if someone wants to leave, but not if they just have a technical problem, and never cancel anything unless they're sure. The prompt grows with every edge case, and the model follows most of it, most of the time.

"Most of the time" isn't good enough when the assistant can cancel a customer's insurance or hand out discounts.

This Post shows how I built a [multi-agent customer support system](/projects/ai-customer-support) with LangGraph instead: a team of small agents, each with one job, where the rules that matter are enforced by code rather than by asking the model nicely. The first part covers the design decisions, for founders and product leads. The rest is the implementation, for the engineers building it.

## The idea: code decides what happens, the model decides what to say

The system handles support for a fictional electronics retailer, TechFlow Electronics, which sells an insurance plan called Care+. Customers get in touch for different reasons: to cancel Care+, to fix a phone that isn't working, or to ask about a charge.

Each of those needs different behaviour, and some of it is high-stakes. A customer who wants to cancel should hear a retention offer before anything happens. A customer with a broken phone should get help, not a discount. And nothing should be cancelled until the customer clearly confirms it.

The design principle that runs through the whole system is simple: **let the model handle language, and let code handle decisions.**

- The model reads the customer's message and classifies it. Code decides where it goes next.
- The model writes the reply. Code calculates what offer the customer is entitled to.
- The model explains the cancellation policy. Code decides whether the cancellation actually happens.

For a business, that's the difference between an assistant that usually behaves and one whose behaviour you can reason about, test and explain to a compliance team.

## The architecture

The system is five agents, orchestrated with [LangGraph](https://www.langchain.com/langgraph):

```text
customer message
      │
      ▼
 Orchestrator ──── classifies intent ────┐
      │                │                 │
  cancel           technical          billing
      │                │                 │
      ▼                ▼                 ▼
  Retention       Tech support        Billing
      │
 confirmed?
      │
      ▼
  Processor
```

| Agent | Job | Never does |
| --- | --- | --- |
| **Orchestrator** | Greets the customer, asks for their email, classifies what they want | Retain or cancel anyone |
| **Retention** | Understands why they're leaving and makes one suitable offer | Cancel without explicit confirmation |
| **Processor** | Carries out a confirmed cancellation and logs it | Try to persuade |
| **Tech support** | Walks the customer through a fix using the troubleshooting guide | Offer discounts |
| **Billing** | Explains charges using the billing policies | Offer discounts |

The model is Google Gemini 2.5 Flash. The knowledge base is a small set of Markdown policy documents, searched with retrieval-augmented generation (RAG). The full code is [on GitHub](https://github.com/Bakar-se/multi-agentic-support-system).

## Step 1: define the shared state

In LangGraph, agents are nodes in a graph, and they communicate through a shared **state** object. Each node receives the state, does its work, and returns an updated version. Defining that state first forces you to decide what information flows between agents:

```python
# state.py
class ConversationState(TypedDict):
    user_message: str
    customer_email: Optional[str]
    customer_data: Optional[dict]        # profile loaded by a tool
    intent: Optional[str]                # set by the orchestrator
    cancellation_reason: Optional[str]   # 'financial_hardship', 'product_issues', 'service_value'
    retrieved_context: list[str]         # policy snippets from RAG
    retention_offer: Optional[dict]      # calculated from business rules
    final_action: Optional[str]          # 'ready_to_cancel', 'cancelled', 'routed_to_support', ...
```

Notice that most fields are facts and decisions, not chat text: an intent, a reason, an offer, an action. That's what makes the system testable. After a run, you can check `intent == "cancel_insurance"` and `final_action == "cancelled"` without reading a single generated sentence.

## Step 2: classify with structured output

The orchestrator's only real job is to turn a free-text message into a routing decision. Rather than asking the model to reply "cancel" or "billing" and hoping it sticks to the format, it uses **structured output**: a Pydantic model the response must conform to.

```python
# agents/orchestrator.py (simplified)
class IntentClassification(BaseModel):
    customer_email: Optional[str] = None
    intent: Literal[
        "cancel_insurance", "technical_issue", "billing_question", "general_question"
    ]
    cancellation_reason: Optional[str] = None
    greeting_message: str
    needs_email: bool

llm = ChatGoogleGenerativeAI(model="gemini-2.5-flash", temperature=0.3)
structured_llm = llm.with_structured_output(IntentClassification)

try:
    classification = structured_llm.invoke(formatted_prompt)
except Exception:
    # If the model fails, fall back to the safest option
    classification = IntentClassification(
        intent="general_question",
        greeting_message="Hello! How can I help you today?",
        needs_email=True,
    )
```

Three details matter here:

- **`Literal` limits the intent to four values**, so the router never sees an intent it doesn't know.
- **The temperature is low (0.3)**, because classification should be consistent, not creative.
- **Failure has a safe default.** If the model call fails, the message is treated as a general question, which changes nothing in the customer's account.

The orchestrator's prompt also forbids it from trying to retain or cancel anyone. Its job ends at classification.

## Step 3: route with plain code

Routing is where many multi-agent systems hand control back to the model ("decide which agent should handle this"). Here, it's an ordinary Python function reading the state:

```python
# graph.py (simplified)
def route_after_orchestrator(state: ConversationState) -> str:
    intent = state.get("intent")
    if intent == "cancel_insurance":
        return "retention_agent"
    if intent == "technical_issue":
        return "tech_support_agent"
    if intent == "billing_question":
        return "billing_agent"
    return "end"

def route_after_retention(state: ConversationState) -> str:
    if state.get("final_action") == "ready_to_cancel":
        return "processor_agent"
    return "end"

workflow = StateGraph(ConversationState)
workflow.add_node("orchestrator_agent", orchestrator_agent)
workflow.add_node("retention_agent", retention_agent)
workflow.add_node("processor_agent", processor_agent)
workflow.add_node("tech_support_agent", tech_support_agent)
workflow.add_node("billing_agent", billing_agent)

workflow.set_entry_point("orchestrator_agent")
workflow.add_conditional_edges("orchestrator_agent", route_after_orchestrator, {
    "retention_agent": "retention_agent",
    "tech_support_agent": "tech_support_agent",
    "billing_agent": "billing_agent",
    "end": END,
})
workflow.add_conditional_edges("retention_agent", route_after_retention, {
    "processor_agent": "processor_agent",
    "end": END,
})
workflow.add_edge("processor_agent", END)
workflow.add_edge("tech_support_agent", END)
workflow.add_edge("billing_agent", END)

graph = workflow.compile()
```

The graph makes the system's possible paths explicit. There is exactly one way to reach the processor, the agent that cancels: through the retention agent, with `final_action` set to `ready_to_cancel`. You can see that by reading the code, and you can test it.

## Step 4: keep business rules out of the model

The retention agent needs to offer something, and offers cost money. So the model never invents one. A **tool** looks up the offer in a rules file, keyed by the customer's reason for leaving and their tier. Here's an excerpt:

```json
{
  "financial_hardship": {
    "premium_customers": [
      { "type": "pause", "duration_months": 6, "cost": 0,
        "description": "Pause subscription for 6 months with no charges" }
    ],
    "regular_customers": [
      { "type": "pause", "duration_months": 3, "cost": 0,
        "description": "Pause subscription for 3 months" }
    ]
  }
}
```

```python
# agents/retention.py (simplified)
customer = get_customer_data.invoke({"email": customer_email})
offer = calculate_retention_offer.invoke({
    "customer_tier": customer["tier"],
    "reason": cancellation_reason,
})
```

The agent then passes the offer to the model and asks it to present that offer, warmly and without being pushy. The model controls the wording, not the terms. Changing what customers are offered means editing a JSON file, not rewriting and retesting a prompt.

The same thinking applies to the other agents, structurally. The tech support and billing agents aren't just told not to offer discounts; they don't import the offer tool at all, and no offer ever appears in their context. An agent can't hand out what it was never given.

## Step 5: ground answers in your documents with RAG

The agents should answer from TechFlow's policies, not from what the model happens to believe about insurance. That's what RAG does: find the most relevant passages in your documents and put them in the prompt.

Indexing happens once. The policy documents (the return policy, the Care+ benefits and the troubleshooting guide) are split into overlapping chunks, turned into embeddings, and stored in a FAISS index:

```python
# rag/loader.py and rag/vectorstore.py (simplified)
splitter = RecursiveCharacterTextSplitter(
    chunk_size=1500,      # about 300–500 tokens
    chunk_overlap=200,    # so a sentence cut at a boundary appears in both chunks
    separators=["\n\n", "\n", ". ", " ", ""],
)
chunks = splitter.split_documents(documents)

embeddings = HuggingFaceEmbeddings(
    model_name="sentence-transformers/all-MiniLM-L6-v2",
    encode_kwargs={"normalize_embeddings": True},
)
vectorstore = FAISS.from_documents(chunks, embeddings)

def get_retriever(k: int = 4):
    return vectorstore.as_retriever(search_type="similarity", search_kwargs={"k": k})
```

Each agent then retrieves what it needs, and tags every snippet with the document it came from:

```python
retrieved = get_retriever(k=3).invoke(f"{user_message} Reason: {cancellation_reason}")
context = [f"[{doc.metadata['source']}] {doc.page_content}" for doc in retrieved]
```

A few practical choices are worth copying:

- **The embedding model runs locally.** `all-MiniLM-L6-v2` is small and runs on a CPU, so indexing costs nothing and no documents leave the machine.
- **Source tags go into the prompt**, so the model can say where a policy comes from, and you can see which document influenced an answer when debugging.
- **Each agent shapes its own query.** The tech support agent prefixes its search with "technical issue troubleshooting:", which pulls results towards the troubleshooting guide.

## Step 6: require confirmation before irreversible actions

Cancelling is the one action that can't easily be undone, so it has the strictest gate. The retention agent only marks a cancellation as ready when the customer's message contains an explicit confirmation:

```python
confirmation_phrases = [
    "yes, cancel", "yes cancel", "proceed with cancellation", "confirm cancellation",
    "still want to cancel", "yes i want to cancel", "go ahead and cancel",
]
should_escalate = any(phrase in user_message.lower() for phrase in confirmation_phrases)
final_action = "ready_to_cancel" if should_escalate else None
```

This is deliberately conservative. A model might interpret "I guess so" as a yes. A phrase check won't, so the failure mode is asking the customer once more, not cancelling by mistake. The cost is that customers must phrase their confirmation in a recognisable way, which is one of the things I'd improve (more on that below).

## Testing it

Because decisions live in the state, testing is mostly about checking fields. The project includes five scripted scenarios, one for each main path:

1. Cancelling because the plan costs too much.
2. Cancelling because the phone is faulty.
3. Questioning whether the plan is worth keeping.
4. Asking for help with a technical problem.
5. Asking about an unexpected charge.

Each run prints which agent is active, every tool call, what was retrieved and the final state, so you can confirm that a billing question reached the billing agent, retrieved billing policy and ended without an offer. I also tested it by hand, the way a customer would use it, across other situations.

## What I'd change before production

The system demonstrates the architecture, and it's honest to say where a production version would need more:

- **Conversation memory.** Each message currently runs through the graph from the orchestrator with a fresh state; only the customer's email is carried between turns. A real assistant needs the whole conversation, which LangGraph supports by saving state between runs with a checkpointer.
- **A better confirmation step.** Instead of matching phrases, the retention agent could ask a direct yes-or-no question and classify only that answer with structured output, keeping the strictness without the rigid wording.
- **Real data sources.** Customers come from a CSV file and status changes are written to a log file. Production needs a database, and a record of who changed what.
- **An evaluation set.** Five scenarios show the paths work. A larger set of real, labelled conversations would measure how often the orchestrator classifies correctly, and catch regressions when a prompt or model changes.

## When is a multi-agent system worth it?

Multi-agent isn't automatically better than one well-prompted model. It earns its complexity when:

- **Different requests need genuinely different behaviour**, especially when one kind of behaviour would be wrong for another, like discounts in a tech support conversation.
- **Some actions are high-stakes**, so you want them behind explicit, testable gates.
- **Business rules change often**, and you'd rather edit a rules file than retest a giant prompt.

If your assistant only answers questions from a knowledge base, a single agent with good retrieval is simpler and probably enough.

## Conclusion

The most useful lesson from building this system wasn't about LangGraph's API. It was about where to draw the line between the model and the code. Let the model do what it's good at (understanding messages and writing natural replies), and keep routing, business rules and irreversible actions in code you can read and test.

The [case study](/projects/ai-customer-support) has more on what the system does, and the full code is [on GitHub](https://github.com/Bakar-se/multi-agentic-support-system).
