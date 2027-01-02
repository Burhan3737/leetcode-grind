# Company intel: what each target actually asks

Compiled from LeetCode company-frequency data, dated 2025-26 online-assessment reports, and public candidate interview reports. Full evidence and methodology are in [RESEARCH.md](RESEARCH.md). Treat this as a strong signal of style and high-frequency topics, not a fixed script. Where a cell about a test or interview does not say *official*, treat it as candidate reports.

## Summary: one table

| Company | OA platform & format | Live rounds | Style | Priority pack |
|---|---|---|---|---|
| **Amazon** | HackerRank. Interns (official): coding ~70 min + work style ~15 + survey ~5, **no Work Simulation**. Coding, then repository section (HackerRank). *Reported:* **1 algorithm problem + 1 repo bug fix** with limited AI; one 2026 report had 2 algorithm problems | 1-2 × 45-60 min: 1 DSA problem + Leadership Principles behavioral each | 2026 OA coding = **long story problems: greedy + sort + heap, prefix sums, sliding window** (not the 2019-era classics). Live: LC medium | Amazon |
| **Shopify** | "Shopify Assessments" (~1 h): Criteria cognitive test + CoderPad coding (some report 3 problems, all tests must pass). Most repeated item: **robot-on-a-grid command simulation** (LC 874 is Shopify's #1; 3 sources). Single reports: a DP question, a short "Ruby only" snippet | **Craft** (pair programming or project deep dive; may be "no AI / AI optional / AI required") → **Life Story** (decides offer) | LC easy-medium + practical | Practical |
| **Google** | Sometimes an OA + a **work-style questionnaire** (2026 reports) | 2 × 45 min in a **plain doc, no IDE**, + host matching | LC medium-hard: **graphs, trees, hashing, DP, intervals** | Google |
| **Microsoft** | Online coding assessment | Virtual rounds, team match | LC easy-medium: **LRU cache, rotated sorted array, linked-list reversal, O(1) setAll dictionary** | Microsoft |
| **Meta** | CodeSignal, two reported formats: 4 questions / ~70 min, or 1 system in 4 levels / 90 min | 45-min screen, ~2 problems, no AI, **execution OFF** (reported). Official: **many interviews now include an AI assistant**; it does not say which intern rounds | Arrays, strings, hashmaps, trees, graphs, intervals | Meta |
| **Uber** | **CodeSignal GCA: 4 Q / 70 min, proctored, 3-day window** | 2 × 60 min, LC medium (sometimes hard) | **Graphs, BFS/shortest path, heaps, intervals, hashmaps** | Marketplace |
| **DoorDash** | CodeSignal (4 Q, med-hard, 2023) **or HackerRank** ("calculate Dasher payout", Toronto, Nov 2025) | Official, early career (search excerpts only): 2 coding rounds + Engineering Values chat; coding is moving to a **60-min AI-assisted session in your own editor** (interns not named). Older reports: array/sorting, graph traversal, "K nearest restaurants", two sum, reverse linked list | Practical + LC medium | Marketplace + Practical |
| **Lyft** | Emailed questionnaire; intern loop reported a **Byteboard** round (frontend+backend practical) | Technical + domain. 2026 repeats: **key-value store with versions / transactions**, paginated fetch; top LC: 994, 76, 981. ("Median in a sliding window" is one Glassdoor report, no frequency support) | Practical + BFS + sliding window | Marketplace + Practical |
| **Stripe** | HackerRank, ~60 min: **1 practical problem in several parts** (reported). Older reports add a written free-response question | 2 engineers; **multi-part "build then extend"** (2026: transaction fee calculator, ledger, reconcile CSVs, record linkage = union-find), parsing, HTTP/API, hashmaps | Practical, NOT puzzles | Practical |
| **Pinterest** | CodeSignal GCA 4 Q / 70 min (some: HackerRank) | Interns (official, 2024): 30-min recruiter call, then **1 × 60-min technical**. Reported topics, LC medium-hard: **graphs/DFS, DP, heaps, hashing** | LC medium-hard | Google (similar) |
| **Databricks** | **CodeSignal 4 Q / 70 min, camera on; OA is the main gate** | Algorithmic + implementation rounds | **Grid simulation, tree ancestors (LCA), hit counter / time windows** (#1 is Design Hit Counter), IP-range queries, small-class implementation | Marketplace + matrix and design problems |
| **Instacart** | **Updated (2026 reports):** CodeSignal **multi-level industry assessment** (banking system, worker payroll, task manager) + a full-stack **AI-pairing** assessment. Older reports: 4-Q GCA | CoderPad live (no debugger), onsite 2 coding | Multi-level "build then extend" + arrays/hashmaps at speed | **Practical** (P3 banking first) |
| **NVIDIA** | **Varies by team** (reported): 2-3 problems, sometimes with multiple choice | Interns: typically **phone interviews only**; an interview may include a coding exercise, usually on HackerRank (official). Reported: LC easy-medium, **linked-list palindrome O(1) space**, edge cases, complexity | Fundamentals | Microsoft (similar) |
| **Wealthsimple** | **No OA**: video submission | 1 h pair programming (**OOP modelling: stocks / portfolio**) + project review | Practical, collaboration scored | Practical |
| **Faire** | Optional CodeSignal practice | 1 h pair programming: **text justification, interval counting, in-memory file system**, likes system | Practical medium | Practical |
| **Cohere** | Python string-parsing OA | **Debugging rounds** + coding | Practical + debugging | Practical |
| **Intuit** | 4 DSA questions; HackerRank "trapping rain water" reported; **CodeSignal in-memory database** (multi-level, 2026) | 2 technical | Arrays, two pointers, hashmaps, intervals | Amazon (similar) |
| **Scotiabank** | Plum + one-way video + **Codility: 3 problems, all tests must pass**. No AI allowed. | Recruiter → team | Arrays, strings, hashmaps | Banks |
| **RBC** | CodeSignal or HackerRank, easy-medium: hashmaps, arrays/matrices, strings | HireVue video + panel | Easy-medium | Banks |
| **TD** | Usually **no coding test** | 1 round: OOP pillars, **how a hashmap works**, data structure choice (browser tabs), linked lists | Theory + projects | Banks |

## What this means: the syllabus, by frequency

| Pattern | Amz | Shop | Goog | MSFT | Meta | Uber | DD | Stripe | Pin | Dbx | Banks | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Arrays / hashing / strings | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | **Must own** |
| Two pointers / sliding window | ● | ● | ● | ● | ● | ● | ● |  | ● | ● | ● | **Must own** (3413 in the Amazon pack: sort + prefix sum + window) |
| Stack / binary search | ● |  | ● | ● | ● | ● |  |  | ● |  | ● | Core |
| Linked list | ● |  |  | ● | ● |  | ● |  |  |  | ● | Core |
| Trees | ● |  | ● | ● | ● | ● |  |  | ● | ● |  | Core |
| Heap / top-K | ● |  | ● |  | ● | ● | ● |  | ● |  |  | Core |
| Intervals | ● |  | ● |  | ● | ● |  |  |  |  |  | Core |
| Graphs BFS/DFS | ● |  | ● |  | ● | ● | ● |  | ● |  |  | Core |
| Design / OOP / practical | ● | ● |  | ● |  |  | ● | ● |  | ● | ● | Core |
| Matrix simulation |  |  |  |  |  | ● |  |  | ● | ● | ● | Core |
| Greedy (sort-and-pick story problems) | ● |  | ○ |  |  | ○ |  |  |  |  |  | Amazon pack (767, 621) |
| Monotonic deque / time windows | ○ |  |  | ● |  | ● |  |  |  | ● |  | Stretch (239) + Marketplace pack |
| Trie | ○ |  |  |  |  |  | ○ |  | ○ |  |  | Learn 208 |
| Multi-level "industry" OA | ○ |  |  |  |  |  |  | ● |  |  |  | P2 + P3 (also **Instacart, Intuit**) |
| DP | ○ | ○ | ● |  |  |  |  |  | ● |  |  | Light |
| Backtracking |  |  | ○ |  | ○ |  |  |  |  |  |  | Light |

● reported for this company · ○ occasionally · blank = not reported for intern processes

---

## Company packs (whenever an invite arrives)
Do the pack for the company that's next in your pipeline. All are free LeetCode problems unless noted. Problems
marked ✓ are common ones you may have done already. They go first, as **re-solves from blank**.

### Amazon pack (also Intuit)
**What the 2026 Amazon coding questions look like (reports):** long "story" problems (a warehouse, VM rentals, delivery centres) that reduce to
**sort + greedy + heap, prefix sums, or a sliding window**, with tie-break rules buried in the text. Read the whole
statement, underline every tie-break rule, and write them as comments before coding.
For interns, candidates report one of these plus a bug fix in a small repository, so practise both. The "2 problems in 90 minutes" you may
see elsewhere is the format on Amazon's SDE II page, not the intern one.
- ✓ re-solve: 42 Trapping Rain Water, 3 Longest Substring, 49 Group Anagrams, 56 Merge Intervals, 146 LRU Cache, 994 Rotting Oranges, 973 K Closest Points, 692 Top K Frequent Words
- New: [3413. Maximum Coins From K Consecutive Bags](https://leetcode.com/problems/maximum-coins-from-k-consecutive-bags/) (M; **Amazon's #2 problem this quarter**, reported in an Amazon OA Oct 2026: sort + prefix sum + sliding window), [767. Reorganize String](https://leetcode.com/problems/reorganize-string/) (M, heap-greedy), [621. Task Scheduler](https://leetcode.com/problems/task-scheduler/) (M, greedy), [1268. Search Suggestions System](https://leetcode.com/problems/search-suggestions-system/) (M, sort + binary search, or a trie), [763. Partition Labels](https://leetcode.com/problems/partition-labels/) (M, greedy), [23. Merge k Sorted Lists](https://leetcode.com/problems/merge-k-sorted-lists/) (H, heap)
- Plus: practice 2 Leadership Principle stories out loud (see the Behavioral track in [INTERVIEW_PREP.md](INTERVIEW_PREP.md)).

### Google pack (also Pinterest)
Google's raw frequency list is mostly popularity noise (it includes SQL and trivial Easys), so this pack leans on
problems that are distinctive to Google or common across several companies.
- ✓ re-solve: 128 Longest Consecutive Sequence, 207 Course Schedule, 56 Merge Intervals, 322 Coin Change
- New: [846. Hand of Straights](https://leetcode.com/problems/hand-of-straights/) (M), [399. Evaluate Division](https://leetcode.com/problems/evaluate-division/) (M, graph), [1048. Longest String Chain](https://leetcode.com/problems/longest-string-chain/) (M, DP), [528. Random Pick with Weight](https://leetcode.com/problems/random-pick-with-weight/) (M, prefix sum + binary search), [394. Decode String](https://leetcode.com/problems/decode-string/) (M, stack)
- **Format drill:** solve 2 of these in a Google Doc. No IDE, no running. Then paste into LeetCode and see how many bugs you had.

### Microsoft pack (also NVIDIA, TD)
- ✓ re-solve: 146 LRU Cache, 33 Search in Rotated Sorted Array, 206 Reverse Linked List, 234 Palindrome Linked List, SetAll dictionary
- New: [8. String to Integer (atoi)](https://leetcode.com/problems/string-to-integer-atoi/) (M, edge cases), [151. Reverse Words in a String](https://leetcode.com/problems/reverse-words-in-a-string/) (M), [25. Reverse Nodes in k-Group](https://leetcode.com/problems/reverse-nodes-in-k-group/) (H), [706. Design HashMap](https://leetcode.com/problems/design-hashmap/) (E): be ready to **explain how a hashmap works** (buckets, hashing, collisions, resizing). TD asks this directly.

### Meta pack
- ✓ re-solve: 680 Valid Palindrome II, 236 LCA of Binary Tree, 973 K Closest Points, 560 Subarray Sum Equals K
- New: [1249. Minimum Remove to Make Valid Parentheses](https://leetcode.com/problems/minimum-remove-to-make-valid-parentheses/) (M), [921. Minimum Add to Make Parentheses Valid](https://leetcode.com/problems/minimum-add-to-make-parentheses-valid/) (M), [162. Find Peak Element](https://leetcode.com/problems/find-peak-element/) (M), [938. Range Sum of BST](https://leetcode.com/problems/range-sum-of-bst/) (E), [528. Random Pick with Weight](https://leetcode.com/problems/random-pick-with-weight/) (M)
- **Format drill** (traditional round): CoderPad-style with **execution off**: write, trace by hand, only then run.

### Marketplace pack: Uber, Lyft, DoorDash, Databricks
- ✓ re-solve: 743 Network Delay Time, 1091 Shortest Path in Binary Matrix, 827 Making A Large Island, 973 K Closest Points, 981 Time Based Key-Value Store, 54 Spiral Matrix
- New: [977. Squares of a Sorted Array](https://leetcode.com/problems/squares-of-a-sorted-array/) (E; reported Nov 2026 at Uber, Instacart, Google), [933. Number of Recent Calls](https://leetcode.com/problems/number-of-recent-calls/) (E; free twin of Databricks' #1, Design Hit Counter), [1438. Longest Continuous Subarray With Absolute Diff ≤ Limit](https://leetcode.com/problems/longest-continuous-subarray-with-absolute-diff-less-than-or-equal-to-limit/) (M; **Uber** 2026, monotonic deque like 239), [1834. Single-Threaded CPU](https://leetcode.com/problems/single-threaded-cpu/) (M, heap scheduling, **DoorDash**), [787. Cheapest Flights Within K Stops](https://leetcode.com/problems/cheapest-flights-within-k-stops/) (M), [1631. Path With Minimum Effort](https://leetcode.com/problems/path-with-minimum-effort/) (M, Dijkstra on grid)
- Lyft: build a **key-value store with versions and transactions** (set/get/begin/commit/rollback) as a 45-min practical. That family repeats in 2026 Lyft reports; P2 + 981 are the warm-up.
- Practical: [P1 Dasher payout](practicals/p1-dasher-payout/README.md) all 4 levels (**DoorDash** reported a payout OA).
- **Format drill:** one 70-min virtual contest, proctored-style: camera on, no other tabs.

### Practical pack: Shopify, Stripe, Wealthsimple, Faire, Cohere, Instacart, Intuit, Lyft (Byteboard)
- [P1 Dasher payout](practicals/p1-dasher-payout/README.md), [P2 In-memory DB](practicals/p2-inmemory-db/README.md) and [P3 Banking system](practicals/p3-banking-system/README.md): all levels, **each in one 90-minute sitting**. P3 first for **Instacart**, P2 first for **Intuit**.
- **Shopify:** [874. Walking Robot Simulation](https://leetcode.com/problems/walking-robot-simulation/) (M; Shopify's #1 and the most repeated intern item: a robot / rover following commands on a grid). Then extend it yourself: add a command that reports position, then multiple robots that can't collide.
- Warm-up for P3: [2043. Simple Bank System](https://leetcode.com/problems/simple-bank-system/) (M; Stripe + Instacart lists).
- New: [1396. Design Underground System](https://leetcode.com/problems/design-underground-system/) (M), [355. Design Twitter](https://leetcode.com/problems/design-twitter/) (M, Faire's "likes system" cousin), [1146. Snapshot Array](https://leetcode.com/problems/snapshot-array/) (M), [68. Text Justification](https://leetcode.com/problems/text-justification/) (H, **Faire**)
- **Wealthsimple OOP drill (30 min, no LeetCode equivalent):** model a `Portfolio` with `buy(symbol, qty, price)`, `sell(...)`, `position(symbol)`, `averageCost(symbol)`, `cash()`. Talk through your class design out loud before coding.
- **Stripe extras:** read Stripe's API docs on [idempotent requests](https://docs.stripe.com/api/idempotent_requests) and [pagination](https://docs.stripe.com/api/pagination) (15 min).
- **Cohere debugging drill:** take one of your own old solutions, introduce 2 bugs, wait a day, find them from failing tests only.
- **Shopify:** be ready for the cognitive test (Criteria-style: timed patterns, logic, numeracy). Do one free online practice set the day the invite arrives.

### Banks pack: Scotiabank (Codility), RBC, TD
- ✓ re-solve: 1 Two Sum, 49 Group Anagrams, 36 Valid Sudoku, 3 Longest Substring, 53 Maximum Subarray, 121 Best Time to Buy and Sell Stock (RBC's top problem)
- New: [41. First Missing Positive](https://leetcode.com/problems/first-missing-positive/) (H; Codility's classic "smallest missing positive"), [448. Find All Numbers Disappeared in an Array](https://leetcode.com/problems/find-all-numbers-disappeared-in-an-array/) (E), [189. Rotate Array](https://leetcode.com/problems/rotate-array/) (M)
- Codility's own free lessons are at [app.codility.com/programmers/lessons](https://app.codility.com/programmers/lessons/). Do 3-4 "painless/respectable" tasks to get used to hidden performance tests.

---

## Sources
- Public LeetCode company-frequency datasets and 2025-26 OA reports (summarized in [RESEARCH.md](RESEARCH.md))
- DoorDash (Glassdoor self-reports, mixed years and roles, found via web search 2026-12-02; the CodeSignal 4-Q intern report is from 2023, the HackerRank payout report from Nov 2025):
  [report](https://www.glassdoor.co.in/Interview/DoorDash-Interview-E813073-RVW73563276.htm),
  [report](https://www.glassdoor.co.in/Interview/DoorDash-Interview-E813073-RVW81683277.htm),
  [backend interview questions (Toronto)](https://static.glassdoor.co.nz/Interview/DoorDash-Backend-Developer-Interview-Questions-EI_IE813073.0,8_KO9,26.htm),
  [report](https://www.glassdoor.ca/Interview/DoorDash-Interview-E813073-RVW104031955.htm);
  [Summer 2026 Toronto intern posting](https://www.themuse.com/jobs/doordash/software-engineer-intern-summer-2026-toronto), [DoorDash Canada Greenhouse board](https://job-boards.greenhouse.io/doordashcanada/jobs/7263628)
- Lyft (Glassdoor self-reports, small samples, mostly not intern-specific):
  [report](https://www.glassdoor.ca/Interview/Lyft-Interview-E700614-RVW101925561.htm),
  [report](https://www.glassdoor.ca/Interview/Lyft-Interview-E700614-RVW101015977.htm),
  [report](https://www.glassdoor.ca/Interview/Lyft-Interview-E700614-RVW101247928.htm)
- GitHub frequency data and dated OA reports: see [RESEARCH.md](RESEARCH.md) §8 for every repo and file used.
- DoorDash and Lyft come from web checks only, so their rows are less certain.
- Official pages, checked January 2027:
  Amazon [student assessment page](https://atoz.amazon/en-us/jobs/hiring-process/online-assessment/university/software-development-engineer),
  [SDE II assessment page](https://atoz.amazon/en-us/jobs/hiring-process/online-assessment/software-development-engineer-ii),
  [HackerRank's Amazon page](https://candidatesupport.hackerrank.com/articles/1494260168-preparing-for-your-amazon-oa);
  [Meta hiring process](https://www.metacareers.com/hiring-process/);
  [Shopify on its three AI modes](https://internships.shopify.com/pages/zero-experience-infinite-leverage) (June 2026);
  [Instacart AI usage guide](https://www.instacart.careers/ai-usage-guide);
  [Pinterest intern and new-grad process](https://www.pinterestcareers.com/life-at-pinterest-blog/interviewing/interview-process-general-software-engineering-interns-and-new-grads/) (April 2024);
  [NVIDIA how we hire](https://www.nvidia.com/en-us/about-nvidia/careers/how-we-hire/) (it also says unapproved AI tools such as ChatGPT disqualify you)
- Official pages that we could only read as search excerpts (January 2027): DoorDash
  [university careers](https://careersatdoordash.com/university-careers/) and
  [interviews around AI](https://careersatdoordash.com/blog/doordash-is-rebuilding-its-engineering-interviews-around-ai/) (2026)
- Reports and prep sites (not official): [Amazon OA reports](https://aicodinginterview.com/interviews/amazon/),
  [an Amazon intern OA with two coding questions](https://medium.com/@sreejaguduguntla/amazon-sde-i-intern-6-months-2026-interview-experience-off-campus-fa9098f5b737) (April 2026, search excerpt only),
  [Meta OA formats](https://www.finalroundai.com/blog/meta-online-assessment),
  [Stripe OA](https://www.educative.io/interview/companies/stripe/online-assessment),
  [NVIDIA OA](https://www.educative.io/interview/companies/nvidia/online-assessment)
