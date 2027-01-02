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
5. **Day of:** quiet room, charger, water, ID if proctored. Close every other app. **No AI tools of your own**; the only
   exception is an assistant built into the test, when its instructions allow it (Amazon's repository section, Instacart on
   CodeSignal). Scotiabank explicitly prohibits AI during recruitment, and proctored OAs flag it.

### Platform-specific tactics

Take a timed one in the app's **OA Simulator** tab. [OA_PLATFORMS.md](OA_PLATFORMS.md) has each platform's rules and sources.
Sources for the company facts on this page are listed in [COMPANY_INTEL.md](COMPANY_INTEL.md#sources).

**CodeSignal GCA** (Uber, Databricks, Pinterest, DoorDash, Faire practice, Meta in some reports): 4 questions / 70 min.
- Q1 is easy (~5 min), Q2 easy-implementation (~10 min), **Q3 is a long, careful implementation** (string processing, command or rule simulation, records, sometimes a matrix),
  Q4 is the hardest (needs an O(n log n) or hashing insight).
- Do Q1 → Q2 fast. Then **read both Q3 and Q4** and do the one you see a path for first.
- Partial credit counts: if a full solution isn't coming, get a brute force passing the small tests, then improve.
- The score is based on tests passed. Hidden tests include big inputs, so O(n²) on n = 10⁵ fails them.

**HackerRank** (Amazon, Stripe, DoorDash, some RBC/Intuit)

Amazon's intern test (Amazon's student page, checked January 2027): coding ~70 min, work style ~15 min, survey ~5 min, and
**no Work Simulation** (that is in the full-time test). HackerRank's Amazon page describes a Coding section, then a Code Repository
section. Candidates report that interns get 1 algorithm problem + 1 bug fix in that repository; one 2026 report had 2 algorithm problems.
- **Finish Coding before you open the repository section: you cannot go back.**
- You choose the repository framework when you open the invite and cannot change it. Pick the one you know best, and try the sample test.
- Amazon's student page: do not copy and paste, and **never press print screen**: the session ends and you are locked out.
- No AI in Coding. The repository assistant, if the test has it, guides you but does not write full solutions. It does not count
  towards the score, but the evaluator can read the conversation.
- Each coding question has 2 sample and 13 hidden tests, and output must match exactly. HackerRank says debug output does not
  affect the score, but if the question expects printed output, remove your debug prints.
- Reports say Amazon's 2026 coding questions are **long story problems** (warehouse, VM rentals, deliveries) that reduce to sort + greedy +
  heap, prefix sums or a sliding window. Spend the first 5 minutes turning the story into: input → output → rules → tie-breaks.
  Reports suggest tests may be scored all-or-nothing (unverified forum claim), so edge cases matter.
- Click "Run" against the sample tests, then **write your own edge case in custom input** before submitting.
- **Your latest submission is the one scored, not your best.** Don't resubmit a worse version of a question you solved.
- Amazon work-style survey: answer consistently, leaning to the Leadership Principles (ownership, customer focus, bias for action, dive deep).
- Stripe: 1 practical problem in several parts, about 60 min (reported). Write clean, readable code. Older reports add a written
  free-response question: if you get one, be concrete.

**CodeSignal multi-level "industry" assessment** (Instacart, Intuit in 2026; also Capital One, Coinbase, Ramp): **1 problem, 4 levels, 90 min.**
- Each level unlocks when the previous one passes its tests. Unit tests are visible. Partial credit counts.
- CodeSignal itself estimates 90-165 minutes of work, so **nobody is expected to finish**. Levels 1-3 clean + some of Level 4 is a strong score.
- Level 3 almost always adds **timestamps / TTL / scheduled actions**; Level 4 adds **history, backup/restore or merging**.
  Design Level 1 with that in mind: store timestamps and keep one helper that every method calls (see P2/P3 reference notes).
- Method names and return formats must match the spec exactly. Re-read the signature before each level.

**Codility** (Scotiabank, sometimes RBC): ~3 problems, **correctness AND performance tests are hidden**.
- You see only the examples. Everything else is hidden, so **write your own edge-case tests** (empty, one element, max size, all negative).
- Performance tests at n = 100,000 kill O(n²). Check your complexity before submitting.

**CoderPad** (Shopify assessment/Craft, Instacart, Meta screen): a real editor you can run, sometimes with execution OFF (reported for Meta's traditional round).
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

**When no pattern fits**, ask these five questions in order:

1. **Can I work backward from the answer?** 70 Climbing Stairs: the last move onto step n came from step n-1 or n-2.
2. **Do I know a related problem?** 15 3Sum: sort, fix one number, and the rest is 167 Two Sum II.
3. **Can I solve a simpler version first?** 42 Trapping Rain Water: how much water sits above just one bar?
4. **Which fact in the statement have I not used?** 136 Single Number: every other value appears exactly twice, so XOR cancels the pairs.
5. **What do small cases show by hand?** 198 House Robber: solve 1, 2, 3 and 4 houses and see how each answer uses the earlier ones.

**When they ask for a follow-up** ("what if the input doesn't fit in memory / is a stream?"): it means you're doing
well. Discuss trade-offs; you don't always need to code it.

### AI-allowed rounds (Amazon, Meta, Shopify and others)
Officially, Meta says many of its interviews now include an AI assistant, Amazon's assessment can have one in its repository section, and
Shopify describes three modes (no AI, AI optional, AI mandatory) and says it is still working this out. We found no company that says officially which **intern** round allows
AI, so assume it is banned unless that round's instructions allow it. Some assistants only explain (you find and write the fix);
others write code (you set the scope and review it). Sources: [COMPANY_INTEL.md](COMPANY_INTEL.md#sources).

The rule here is simple: you **own and verify every line**. Prompt with a clear spec, read the output
critically, write tests, catch the model's mistake out loud. Never paste and submit. (Shopify's Farhan Thawar: "AI does not
currently get to merge code at Shopify on its own.") Practise this once with an assistant on a medium you've already solved: can you
catch its bugs?

---

## Behavioral (don't skip it)
Every live loop has behavioral questions (Amazon: Leadership Principles in every round; Shopify: Life Story round
decides offers). Use the **Behavioral & Leadership** track in the **Interview Prep** tab and
[INTERVIEW_PREP.md](INTERVIEW_PREP.md) to build and rehearse your 7-Story Master Bank out loud.
