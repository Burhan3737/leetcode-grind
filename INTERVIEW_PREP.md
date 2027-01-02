# Technical Interview Prep Guide (Beyond LeetCode)

Passing Big Tech loops (Google, Amazon, Meta, Microsoft, Uber, Lyft, DoorDash, Shopify, Stripe, Databricks) requires more than DSA alone. Use the **Interview Prep** tab in the app to track your progress across all four pillars below.

---

## 1. Behavioral & Leadership Rounds

### The Scope-First STAR / CARL Formula
- **Situation (15%):** System/project context, scale, and stakes in 1-2 sentences.
- **Task (15%):** *Your* specific ownership and mandate.
- **Action (50%):** Focus strictly on **"I"**, not "we". Name trade-offs evaluated, ambiguity resolved, pushback handled, and concrete engineering steps.
- **Result + Learning (20%):** Quantified impact (latency %, time saved, users, reliability) + **1 sentence on what you learned or would do differently**.

### Company Cultural Lenses
| Company | Primary Focus | What Wins |
|---|---|---|
| **Amazon** | 16 Leadership Principles (every round + Bar Raiser) | Verbatim metrics, 3+ levels of "Dive Deep", clear Ownership & Customer Obsession |
| **Google** | Googleyness & Leadership (G&L) | Thriving in ambiguity, psychological safety, humility, elevating teammates |
| **Meta** | Move Fast & Impact | Pragmatic scope-cutting, conflict resolution, shipping measurable outcomes |
| **Microsoft** | Growth Mindset | Learning from mistakes/feedback, inclusive cross-team collaboration |
| **Shopify** | Life Story (often decides the offer) | Authentic chronological arc, high agency, builder mentality |
| **Uber / DoorDash / Lyft / Databricks** | Execution & Ownership | Operating with urgency, data-informed decisions, low ego under critique |

### The 7-Story Master Bank
Prepare 7 tight stories (≤ 2.5 min spoken each) to cover ~90% of prompts:
1. Hardest technical challenge / proudest project
2. Failure, production bug, or missed deadline
3. Technical disagreement / influence without authority
4. Ambiguous or under-defined scope
5. Tight deadline / pragmatic MVP trade-off
6. Going above & beyond (ownership)
7. Fast learning or receiving critical feedback

---

## 2. System Design (High-Level Design / HLD)

### The 45-Minute HLD Script
1. **Requirements & Scope (5 min):** 3-5 core functional flows + non-functional goals (scale, latency, consistency vs availability).
2. **Back-of-the-Envelope Estimation (4 min):** DAU → QPS (1M/day ≈ 12 QPS; peak 2-3x), storage/day & 5-year, cache size (80/20 rule).
3. **API & Data Model (6 min):** Clean REST/gRPC contracts + schema + SQL vs NoSQL choice.
4. **High-Level Architecture (15 min):** Walk end-to-end happy path (Client → LB → Stateless Services → Cache / DB / Queue / Object Store).
5. **Deep Dives & Bottlenecks (15 min):** Sharding & consistent hashing, hot keys, replication lag, idempotency, retries/DLQ, failure modes.

### Core Must-Do Problems
Rate Limiter · URL Shortener · News Feed · Chat System · Uber/DoorDash Dispatch · Stripe Payment & Ledger · Notification System.

---

## 3. Low-Level Design (LLD / OOD) & Practical Coding

### The 7-Step LLD Protocol
1. **Scope** (5 min): core operations and what is out of scope.
2. **Entities and relationships** (5 min): clean domain nouns, enums, and who owns whom. Favor composition over inheritance.
3. **Interfaces** (8 min): public methods with clear contracts, SOLID principles.
4. **Main path** (12 min): write the code for the most important operation, from start to end.
5. **Trace** (5 min): follow one scenario through your code out loud, with real values.
6. **Edge cases and concurrency** (5 min): validation, locking, integer cents for money.
7. **Extension** (5 min, if asked): show how your classes take a new requirement.

That is 45 minutes with the extension, and 40 without it. The split is our suggestion, not a company rule.

Two ways to lose this round: you work on edge cases before the main path runs, or you go silent after a hint. When the interviewer gives a hint, say what you heard and what you will change.

To train it, do the five small [object-design drills](practicals/lld-drills/README.md) (15-25 minutes each, with tests, in JS and Python).

### Multi-Level "Build Then Extend" Practicals (CodeSignal / Stripe / DoorDash / Instacart / Intuit)
This repo includes 3 full 4-level timed practicals with tests in JS and Python:
- [Practical 1: Dasher Payout](practicals/p1-dasher-payout/README.md) (DoorDash style)
- [Practical 2: In-Memory Database](practicals/p2-inmemory-db/README.md) (Intuit / CodeSignal style)
- [Practical 3: Banking System](practicals/p3-banking-system/README.md) (Instacart / CodeSignal style)

**Golden rule for 4-level assessments:** Level 3 almost always adds **timestamps / TTL / scheduling**, and Level 4 adds **history / snapshots / merging**. Centralize time-advancement into one helper called at the top of every method.

---

## 4. CS Fundamentals, Debugging & AI-Assisted Rounds

- **AI-Assisted Rounds (Meta, Shopify, Amazon, Instacart, DoorDash; Stripe in candidate reports only):** You are graded as the **Senior Driver / Reviewer**. Read the full repo first, ask for a plan before codegen, run tests after every checkpoint, and catch/narrate AI mistakes out loud. Never accept code you cannot explain line by line.
- **Debugging / Code Review (Amazon, Cohere, Stripe):** Reproduce via failing test → binary-search state (don't guess) → fix root cause → add regression test.
- **CS Core:** Processes vs Threads, Mutex/Semaphore/Deadlocks, DNS/TCP/HTTP2-3/WebSockets, B+ Tree vs LSM indexes, ACID, Isolation Levels, MVCC vs OCC, HashMap internals.
