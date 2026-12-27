# Interview playbook: OAs and live rounds

## The problem-solving protocol (use it on EVERY practice problem, so it's automatic on the day)

**U-P-C-T-O: Understand, Plan, Code, Test, Optimize**

1. **Understand (2-3 min).** Re-read. Read the **constraints** (they reveal the intended complexity, see the table
   at the top of [PATTERNS.md](PATTERNS.md)). Work one example by hand. List edge cases: empty, one element,
   duplicates, negatives, all same, already sorted, max size.
2. **Plan (3-5 min).** State the brute force + its complexity *first*. Then ask "which pattern?" Run through the
   triggers in PATTERNS.md. Write the approach as 3-5 comment lines **before** any code.
3. **Code (10-15 min).** Translate the comments. Use clear names. Don't optimize micro-details.
4. **Test (3-5 min).** Run your example by hand through the code (live rounds) or run the tests (practice / OA).
   Then edge cases.
5. **Optimize / state complexity.** Time and space, out loud.

### Time caps (practice)
| Difficulty | Cap to find an approach | Cap total | If you hit the cap |
|---|---|---|---|
| Easy | 10 min | 20 min | Look at the hint / approach (not code), close it, write it yourself. Log **Y** or **R**. |
| Medium | 20 min | 40 min | Same. Read the editorial *approach*, close it, code from scratch, log **R**. |
| Hard | 25 min | 50 min | Same. Hards are stretch only. |

Being stuck for an hour teaches you almost nothing. Reading the idea and then re-deriving it tomorrow (the review
queue does this automatically) is how patterns actually stick.

---

## An OA invite just landed

1. **Read the invite.** Note: platform, number of questions, time limit, deadline, proctoring (camera / screen share).
   Write them at the top of today's notes.
2. **Never miss the deadline.** Databricks reports auto-rejects for late starts. Shopify's window is short.
3. **When to take it:**
   - Window ≤ 3 days → take it on the last full day, in the morning, rested.
   - Window ≥ 5 days → spend 2-3 days on the matching company pack ([COMPANY_INTEL.md](COMPANY_INTEL.md)) + one
     70-min mock, then take it. Don't wait until the final hour (tech issues happen).
   - **Rolling-review companies (Shopify, Amazon, Uber)**: earlier is better. Take it within 2-3 days.
4. **If the invite includes a practice test, do it the same day.** It shows the exact editor, language version, and
   whether a heap library exists.
5. **Day of:** quiet room, charger, water, ID if proctored. Close every other app. **No AI tools open.** Scotiabank
   explicitly prohibits AI during recruitment, and proctored OAs flag it.

### Platform-specific tactics

Take a timed one in the app's **OA Simulator** tab. [OA_PLATFORMS.md](OA_PLATFORMS.md) has each platform's rules and sources.

**CodeSignal GCA** (Uber, Databricks, Pinterest, Meta, Instacart, DoorDash, Faire practice): 4 questions / 70 min.
- Q1 is easy (~5 min), Q2 easy-implementation (~10 min), **Q3 is a long, careful implementation** (string processing, command or rule simulation, records, sometimes a matrix),
  Q4 is the hardest (needs an O(n log n) or hashing insight).
- Do Q1 → Q2 fast. Then **read both Q3 and Q4** and do the one you see a path for first.
- Partial credit counts: if a full solution isn't coming, get a brute force passing the small tests, then improve.
- The score is based on tests passed. Hidden tests include big inputs, so O(n²) on n = 10⁵ fails them.

**HackerRank** (Amazon, Stripe, DoorDash, some RBC/Intuit): Amazon's has 2 coding problems (90 min) + work-style survey, and 2026 intern
reports describe the debugging part as an AI-assisted bug fix in a small repo.
- Amazon's 2026 coding questions are **long story problems** (warehouse, VM rentals, deliveries) that reduce to sort + greedy +
  heap, prefix sums or a sliding window. Spend the first 5 minutes turning the story into: input → output → rules → tie-breaks.
  Reports suggest tests may be scored all-or-nothing, so edge cases matter (unverified forum claim).
- Click "Run" against the sample tests, then **write your own edge case in custom input** before submitting.
- **Your latest submission is the one scored, not your best.** Don't resubmit a worse version of a question you solved.
- Amazon work-style survey: answer consistently, leaning to the Leadership Principles (ownership, customer focus, bias for action, dive deep).
- Stripe: 1 practical coding question + 1 free-response written question. Write clean, readable code; the written answer must be concrete.

**CodeSignal multi-level "industry" assessment** (Instacart, Intuit in 2026; also Capital One, Coinbase, Ramp): **1 problem, 4 levels, 90 min.**
- Each level unlocks when the previous one passes its tests. Unit tests are visible. Partial credit counts.
- CodeSignal itself estimates 90-165 minutes of work, so **nobody is expected to finish**. Levels 1-3 clean + some of Level 4 is a strong score.
- Level 3 almost always adds **timestamps / TTL / scheduled actions**; Level 4 adds **history, backup/restore or merging**.
  Design Level 1 with that in mind: store timestamps and keep one helper that every method calls (see P2/P3 reference notes).
- Method names and return formats must match the spec exactly. Re-read the signature before each level.

**Codility** (Scotiabank, sometimes RBC): ~3 problems, **correctness AND performance tests are hidden**.
- You see only the examples. Everything else is hidden, so **write your own edge-case tests** (empty, one element, max size, all negative).
- Performance tests at n = 100,000 kill O(n²). Check your complexity before submitting.

**CoderPad** (Shopify assessment/Craft, Instacart, Meta screen): a real editor you can run, sometimes with execution OFF (Meta).
- Practise with execution off: solve in a plain editor, trace by hand, *then* run.

---

## The 45-minute live round script

| Minute | What you do | What you say |
|---|---|---|
| 0-2 | Listen, then restate | "So I need to ___, given ___, returning ___. Is that right?" |
| 2-5 | Clarify | "Can the input be empty? Duplicates? Negatives? How big can n get? Sorted?" |
| 5-8 | Example | Work a small example **out loud** on the doc / screen. |
| 8-12 | Brute force | "The straightforward way is ___, which is O(n²). I'll improve that." |
| 12-15 | Optimize + agree | "Because ___ (insight), I can use a hashmap / two pointers / BFS, O(n). Does that sound good before I code?" **Wait for the nod.** |
| 15-30 | Code | Narrate *intent*, not syntax: "Now I handle the window shrinking." Keep functions small. |
| 30-37 | Test | Trace your example line by line. Then an edge case. Fix bugs calmly: "I see the issue, the pointer should ___." |
| 37-40 | Complexity | "Time O(n), space O(n) for the map." |
| 40-45 | Your questions | Ask about their team, how interns are mentored, what a good first month looks like. |

**When stuck:** say what you know. *"I know a brute force works. The bottleneck is the repeated lookup. Can I trade
memory for time?"* Interviewers give hints to people who think out loud, and taking a hint well is a positive
signal. Silence is the only real failure mode.

**When they ask for a follow-up** ("what if the input doesn't fit in memory / is a stream?"): it means you're doing
well. Discuss trade-offs; you don't always need to code it.

### AI-allowed rounds (Shopify "AI optional / AI required", Meta pilot)
The rule here is simple: you **own and verify every line**. Prompt with a clear spec, read the output
critically, write tests, catch the model's mistake out loud. Never paste and submit. (Shopify's VP Eng: "AI cannot
merge code on its own.") Practise this once with an assistant on a medium you've already solved: can you
catch its bugs?

---

## Behavioral (don't skip it)
Every live loop has behavioral questions (Amazon: Leadership Principles in every round; Shopify: Life Story round
decides offers). Use the **Behavioral & Leadership** track in the **Interview Prep** tab and
[INTERVIEW_PREP.md](INTERVIEW_PREP.md) to build and rehearse your 7-Story Master Bank out loud.
