# GitHub research: what the data says, and what changed

**Researched 2026-12-02.** A research agent mined public GitHub repos: LeetCode company-frequency data (snapshot
2026-10-20), dated 2025-26 online-assessment reports, CodeSignal practice repos, and curated study lists (Grind 75,
NeetCode). I then spot-checked the two highest-impact claims against the raw CSVs myself:
- **Amazon (last 3 months):** #2 is *Maximum Coins From K Consecutive Bags* (93.1). *Trapping Rain Water* is 79.8, *Reorganize String* 68.2. *Reorder Data in Log Files* and *Most Common Word* are absent.
- **Shopify (all-time):** #1 is *Walking Robot Simulation*.

## The verdict in five lines
1. **The plan was already right about the core.** Its order matches the Tech Interview Handbook's priority order almost exactly. The big-tech "canon" (1, 3, 11, 15, 20, 49, 56, 121, 128, 146, 200, 207, 238, 347, 560, 875, 994) was all in it.
2. **The Amazon pack was built on 2019-era lore.** The 2026 Amazon OA uses long story problems that reduce to greedy + sort + heap, prefix sums or sliding windows. Fixed.
3. **Three patterns were missing:** trie, monotonic deque, and greedy as its own skill. Added (Day 10, Day 4 stretch, PATTERNS §21-22).
4. **CodeSignal's multi-level assessment is 1 problem / 4 levels / 90 min**, and Instacart and Intuit now use it. P2's timing is fixed and **P3 (banking system)** is new.
5. **AI-assisted rounds are appearing** (Amazon intern OA, DoorDash, Stripe, Instacart, Shopify). Days 0-14 stay AI-free on purpose; one optional drill was added for after Day 14.

## Coverage of each company's top list (before → after the changes)
| Company | Before | After | Note |
|---|---|---|---|
| Amazon | 73% | 83% | strongest data |
| NVIDIA | 75% | 80% | |
| Microsoft | 56% | 66% | |
| Meta | 60% | 66% | |
| Google | 50% | 56% | list is inflated by popular Easys and SQL |
| Databricks | 40% | 48% | |
| Lyft | 36% | 40% | |
| Uber | 16% | 26% | rest is mostly Premium / Hard |
| Stripe | 16% | 25% | Stripe is practical, covered by P1-P3 |
| DoorDash | 16% | 20% | DoorDash OA is the payout practical (P1) |
| Pinterest | 10% | 13% | Hard-heavy list, low return for 14 days |

Low coverage at Uber, DoorDash, Stripe and Pinterest is deliberate: their lists are mostly Premium-only or Hard problems,
or their rounds are practical (covered by P1-P3). Chasing them in 14 days is a bad trade.

## Decision log
| # | Agent's recommendation | Decision | Where |
|---|---|---|---|
| 1 | Amazon pack: 819 → **3413** Maximum Coins From K Consecutive Bags | **Accepted** (verified in raw CSV) | COMPANY_INTEL |
| 2 | Amazon pack: 937 → **767** Reorganize String; describe the 2026 OA shape | **Accepted** | COMPANY_INTEL |
| 3 | Day 2: 937 → **26** Remove Duplicates from Sorted Array | **Accepted** (custom-comparator practice still in 692, 3413) | ROADMAP |
| 4 | Day 4: **42** Trapping Rain Water → core; 704 becomes a warm-up | **Accepted** | ROADMAP |
| 5 | Day 5: **2** Add Two Numbers → core; 143 → stretch | **Accepted** | ROADMAP |
| 6 | Day 12: 46 → **17** Letter Combinations; 46 to stretch | **Accepted** | ROADMAP |
| 7 | Day 12: 62 → **53** Maximum Subarray; 62 to stretch | **Accepted** | ROADMAP |
| 8 | Day 2 stretch: 151 → **5** Longest Palindromic Substring | **Accepted** (151 stays in the Microsoft pack) | ROADMAP |
| 9 | Day 10: 684 → **208** Implement Trie | **Accepted** (684 moved to stretch, not deleted) + PATTERNS §21 | ROADMAP, PATTERNS |
| 10 | Day 4 stretch: 153 → **239** Sliding Window Maximum + deque note | **Accepted** + PATTERNS §5 deque template | ROADMAP, PATTERNS |
| 11 | P2 = one 90-min sitting; add a banking mock with 2043 warm-up | **Accepted**: wrote **P3 banking system** in JS with 4-level tests and a reference solution | practicals/ |
| 12 | Instacart / Intuit / Amazon rows updated | **Accepted**; Instacart now points to the Practical pack | COMPANY_INTEL |
| 13 | Add **874** Walking Robot Simulation for Shopify | **Accepted** (verified: Shopify's #1) | COMPANY_INTEL |
| 14 | Marketplace: 480 → **1438**; add **977**, **933** | **Accepted**, but **kept 295** as Day 8 stretch: Lyft's sliding-window median has one Glassdoor source from my earlier web search | COMPANY_INTEL |
| 15 | Day 9: 417 → **827** Making A Large Island | **Accepted** (417 moved to stretch) | ROADMAP |
| + | Greedy as its own pattern (Amazon OA) | **Added** PATTERNS §22 with a verified Reorganize String template | PATTERNS |
| + | JS: LeetCode's priority-queue library is v6; most online solutions use the v5 API | **Added** to JS_SURVIVAL_KIT | JS kit |
| + | Optional AI-assisted repo bug-fix drill | **Added** to "After Day 14" only | ROADMAP |
| − | Shopify single reports: DP question, "Ruby only" snippet | Noted in COMPANY_INTEL, no plan change (one report each) | |

Everything below is the agent's full evidence report, unedited, with every source.

---

## Evidence report (from the research agent)

Researched 2026-12-02. Read-only. All data was pulled from public GitHub repos via the GitHub API or raw.githubusercontent.com.
"Plan" means every LeetCode link in `ROADMAP.md` + `COMPANY_INTEL.md` (127 distinct problems: 77 core, 25 stretch, 25 pack-only).

**Big caveat up front (high confidence).** LeetCode's company-tag "frequency" for the big 4 is now dominated by
universally popular problems. Google's 3-month top-30 includes **2235 Add Two Integers**, **1929 Concatenation of Array**
and **175 Combine Two Tables (SQL)**. Meta's and Microsoft's include **9 Palindrome Number** and **4 Median of Two Sorted Arrays**.
The same pattern shows in two independently scraped repos (liquidslr, Oct 2026; snehasishroy, Jul 2026), so it comes from the
LeetCode source, not from one scraper. So read big-4 lists as **"what is popular and sometimes asked"**, not as a ranked exam
syllabus. Signal is better for (a) problems that appear across **several** companies, (b) company-distinctive problems (§3.4),
and (c) the dated OA reports in §4.

---

### 1. Repos examined

| Repo | What it has | Last updated | Usefulness |
|---|---|---|---|
| [liquidslr/leetcode-company-wise-problems](https://github.com/liquidslr/leetcode-company-wise-problems) (36k stars) | Per-company CSVs: 30 days / 3 months / 6 months / >6 months / All. Columns: difficulty, title, frequency (0-100), acceptance, link, topics. No problem numbers. | Snapshot **2026-10-20** (commit 2026-10-21) | **Primary frequency source.** Has 15 of the 16 targets + Intuit. **No Wealthsimple, TD or Scotiabank.** RBC has 2 problems. |
| [snehasishroy/leetcode-companywise-interview-questions](https://github.com/snehasishroy/leetcode-companywise-interview-questions) (8.8k stars) | Same windows, with LC IDs. Frequency is coarse (100/87.5/75/62.5...). | Snapshot **2026-07-12** | Used for slug→LC# mapping and as a cross-check. Agrees with liquidslr. |
| [seanprashad/leetcode-patterns](https://github.com/seanprashad/leetcode-patterns) (14k stars) | 179 curated problems by pattern, with per-company frequency counts (`src/data/questions.json`) | Data **2026-11-29** | Third independent cross-check (§3.2). |
| [perixtar/Tech-OA-Interview-Questions](https://github.com/perixtar/Tech-OA-Interview-Questions) (7.5k stars) | ~4.9k company-tagged, dated OA/interview questions (coding, LLD, AI coding). Synced daily from FastPrep, a commercial site. | **2026-12-02** | **Best OA-shape source.** Shows *what kind* of problem each company gives now. Does not separate OA from live rounds, and most titles are paraphrased, not LC numbers. |
| [kevin-2023-code/Tech-OA-Questions](https://github.com/kevin-2023-code/Tech-OA-Questions) (115 stars, created 2026-10) | 881 OA questions with **Platform, Level (Intern/New grad...), Format** columns (`data/questions.csv`). Synced from TrueInterview, a commercial site. | **2026-12-02** | Only source with level + platform per OA question. Small n per company. Medium trust. |
| [kevin-2023-code/Tech-Interview-Questions](https://github.com/kevin-2023-code/Tech-Interview-Questions) | 7.7k interview + OA questions, including an "AI coding rounds" section | 2026-12-02 | AI-assisted round evidence (§4). |
| [EricZheng0404/LibreSignal](https://github.com/EricZheng0404/LibreSignal) (180 stars) | CodeSignal ICF practice: bank system, in-memory DB, file storage, workers. 4 levels each, with pytest suites. | 2026-11-05 | High. Canonical ICF mocks. |
| [PaulLockett/CodeSignal_Practice_Industry_Coding_Framework](https://github.com/PaulLockett/CodeSignal_Practice_Industry_Coding_Framework) (461 stars) | ICF mock (file storage) + CodeSignal's level time estimates | 2026-03-17 | High. Source of the "90-165 min of work capped at 90 min" figure. |
| [memindemir06/codesignal-icf-practice](https://github.com/memindemir06/codesignal-icf-practice) | ICF format doc that cites CodeSignal's KB (updated Aug 2026), 10 drills, 6 four-level mocks (banking, in-memory DB, cloud storage, FX, worker hours, metrics) | 2026-11-18 | High for format facts. Python only. |
| [spartypkp/open-gauntlet](https://github.com/spartypkp/open-gauntlet) (14 stars) | Local 4-level progressive-OA simulator. Maps problems to companies (Anthropic, Ramp, Coinbase, Dropbox). | 2026-04-03 | Medium. Shows which companies use the format. |
| [HuangZiheng-o-O/CodeSignal_Practice_Industry_Coding](https://github.com/HuangZiheng-o-O/CodeSignal_Practice_Industry_Coding) | Index of 25 ICF practice repos as submodules | 2026-10-07 | Pointer only. |
| [yangshun/tech-interview-handbook](https://github.com/yangshun/tech-interview-handbook) (144k stars) | Grind 75 list (`apps/website/contents/_components/QuestionGroups.json`) + study-plan article | 2026-08-07 | High for the curated-list comparison. |
| [neetcode-gh/leetcode](https://github.com/neetcode-gh/leetcode) (6.5k stars) | NeetCode 150/Blind 75 by pattern (`.problemSiteData.json`) + **JS solutions for all 150** | 2026-11-16 | High (coverage check + JS solutions). |
| [datastructures-js/priority-queue](https://github.com/datastructures-js/priority-queue) | The PQ library LeetCode preloads for JS | v6.3.5, 2025-10-13 | JS gotcha (§6). |
| [SimplifyJobs/Summer2027-Internships](https://github.com/SimplifyJobs/Summer2027-Internships) (48k stars) | Live Summer 2027 internship list | 2026-12-02 | Low for this task. Has no OA-type info. Canadian target postings seen: NVIDIA (Toronto/Canada), Databricks (Vancouver among 4 locations), Stripe ML intern (Toronto). |
| [abhinavroy23/Amazon-OA-Questions](https://github.com/abhinavroy23/Amazon-OA-Questions), [swolecoder/Amazon-Online-Assessment-Questions-LeetCode](https://github.com/swolecoder/Amazon-Online-Assessment-Questions-LeetCode) | Classic Amazon OA set: Top-K keywords, Zombie in Matrix, Critical Routers, Product Suggestions, Treasure Island | Content from **2020** | **Stale.** Useful only to explain where the plan's Amazon pack (937, 819, 1268, 994, 692) comes from. |
| [krishnadey30/LeetCode-Questions-CompanyWise](https://github.com/krishnadey30/LeetCode-Questions-CompanyWise), [hxu296/leetcode-company-wise-problems-2022](https://github.com/hxu296/leetcode-company-wise-problems-2022) | Older company-wise CSVs | Last push 2024; data ~2021-22 | Not mined: stale, superseded by liquidslr. |
| Many 1-star repos created 2026-10/12 (e.g. `tccpaamr/amazon-oa-questions`, `hwxxm973/codesignal-gca-prep`, `iiew544/codesignal-gca-scoring`, `*-oa-patterns`) | Long SEO articles with affiliate links | 2026 | **Low trust.** Cited only where they quote an official page, and marked as such. |

---

### 2. Per-company top problems (liquidslr snapshot 2026-10-20)

Freq = LeetCode's relative frequency score inside that company's window (top problem = 100). "In plan?" = CORE / stretch /
pack (COMPANY_INTEL only) / `-` (absent). LC numbers come from snehasishroy's ID column.
For small companies the "All" list is the whole sample (all-time, recency unknown), so **low confidence**. Many of the
Uber / DoorDash / Pinterest / Lyft / Databricks top problems are LeetCode **Premium-only** (e.g. 253, 286, 305, 362, 348, 465,
1055, 1101, 1166, 1428, 1429, 158, 716, 269). This is from memory of LC flags; the CSVs don't mark Premium.

#### Amazon
Window: **Three Months** (443 problems in window). Sample confidence: **high**.

| Rank | LC # | Title | Diff | Freq | In plan? |
|---|---|---|---|---|---|
| 1 | 1 | [Two Sum](https://leetcode.com/problems/two-sum/) | E | 100.0 | CORE |
| 2 | 3413 | [Maximum Coins From K Consecutive Bags](https://leetcode.com/problems/maximum-coins-from-k-consecutive-bags/) | M | 93.1 | - |
| 3 | 3 | [Longest Substring Without Repeating Characters](https://leetcode.com/problems/longest-substring-without-repeating-characters/) | M | 79.8 | CORE |
| 4 | 42 | [Trapping Rain Water](https://leetcode.com/problems/trapping-rain-water/) | H | 79.8 | stretch |
| 5 | 49 | [Group Anagrams](https://leetcode.com/problems/group-anagrams/) | M | 73.4 | CORE |
| 6 | 56 | [Merge Intervals](https://leetcode.com/problems/merge-intervals/) | M | 72.4 | CORE |
| 7 | 146 | [LRU Cache](https://leetcode.com/problems/lru-cache/) | M | 72.4 | CORE |
| 8 | 4 | [Median of Two Sorted Arrays](https://leetcode.com/problems/median-of-two-sorted-arrays/) | H | 71.5 | - |
| 9 | 5 | [Longest Palindromic Substring](https://leetcode.com/problems/longest-palindromic-substring/) | M | 71.5 | - |
| 10 | 11 | [Container With Most Water](https://leetcode.com/problems/container-with-most-water/) | M | 71.5 | CORE |
| 11 | 121 | [Best Time to Buy and Sell Stock](https://leetcode.com/problems/best-time-to-buy-and-sell-stock/) | E | 71.5 | CORE |
| 12 | 283 | [Move Zeroes](https://leetcode.com/problems/move-zeroes/) | E | 71.5 | - |
| 13 | 347 | [Top K Frequent Elements](https://leetcode.com/problems/top-k-frequent-elements/) | M | 71.5 | CORE |
| 14 | 875 | [Koko Eating Bananas](https://leetcode.com/problems/koko-eating-bananas/) | M | 71.5 | CORE |
| 15 | 2 | [Add Two Numbers](https://leetcode.com/problems/add-two-numbers/) | M | 69.3 | stretch |
| 16 | 14 | [Longest Common Prefix](https://leetcode.com/problems/longest-common-prefix/) | E | 69.3 | - |
| 17 | 15 | [3Sum](https://leetcode.com/problems/3sum/) | M | 69.3 | CORE |
| 18 | 53 | [Maximum Subarray](https://leetcode.com/problems/maximum-subarray/) | M | 69.3 | pack |
| 19 | 200 | [Number of Islands](https://leetcode.com/problems/number-of-islands/) | M | 69.3 | CORE |
| 20 | 560 | [Subarray Sum Equals K](https://leetcode.com/problems/subarray-sum-equals-k/) | M | 69.3 | CORE |
| 21 | 994 | [Rotting Oranges](https://leetcode.com/problems/rotting-oranges/) | M | 69.3 | CORE |
| 22 | 236 | [Lowest Common Ancestor of a Binary Tree](https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/) | M | 68.2 | CORE |
| 23 | 767 | [Reorganize String](https://leetcode.com/problems/reorganize-string/) | M | 68.2 | - |
| 24 | 20 | [Valid Parentheses](https://leetcode.com/problems/valid-parentheses/) | E | 65.7 | CORE |
| 25 | 22 | [Generate Parentheses](https://leetcode.com/problems/generate-parentheses/) | M | 65.7 | - |
| 26 | 207 | [Course Schedule](https://leetcode.com/problems/course-schedule/) | M | 64.3 | CORE |
| 27 | 238 | [Product of Array Except Self](https://leetcode.com/problems/product-of-array-except-self/) | M | 62.8 | CORE |
| 28 | 9 | [Palindrome Number](https://leetcode.com/problems/palindrome-number/) | E | 61.2 | - |
| 29 | 36 | [Valid Sudoku](https://leetcode.com/problems/valid-sudoku/) | M | 61.2 | stretch |
| 30 | 128 | [Longest Consecutive Sequence](https://leetcode.com/problems/longest-consecutive-sequence/) | M | 61.2 | CORE |

#### Google
Window: **Three Months** (452 in window). Sample confidence: **high**.

| Rank | LC # | Title | Diff | Freq | In plan? |
|---|---|---|---|---|---|
| 1 | 1 | [Two Sum](https://leetcode.com/problems/two-sum/) | E | 100.0 | CORE |
| 2 | 2 | [Add Two Numbers](https://leetcode.com/problems/add-two-numbers/) | M | 71.7 | stretch |
| 3 | 9 | [Palindrome Number](https://leetcode.com/problems/palindrome-number/) | E | 69.4 | - |
| 4 | 4 | [Median of Two Sorted Arrays](https://leetcode.com/problems/median-of-two-sorted-arrays/) | H | 69.4 | - |
| 5 | 3 | [Longest Substring Without Repeating Characters](https://leetcode.com/problems/longest-substring-without-repeating-characters/) | M | 66.8 | CORE |
| 6 | 121 | [Best Time to Buy and Sell Stock](https://leetcode.com/problems/best-time-to-buy-and-sell-stock/) | E | 66.8 | CORE |
| 7 | 14 | [Longest Common Prefix](https://leetcode.com/problems/longest-common-prefix/) | E | 65.7 | - |
| 8 | 15 | [3Sum](https://leetcode.com/problems/3sum/) | M | 65.0 | CORE |
| 9 | 7 | [Reverse Integer](https://leetcode.com/problems/reverse-integer/) | M | 61.6 | - |
| 10 | 128 | [Longest Consecutive Sequence](https://leetcode.com/problems/longest-consecutive-sequence/) | M | 61.6 | CORE |
| 11 | 49 | [Group Anagrams](https://leetcode.com/problems/group-anagrams/) | M | 61.6 | CORE |
| 12 | 1929 | [Concatenation of Array](https://leetcode.com/problems/concatenation-of-array/) | E | 61.6 | - |
| 13 | 11 | [Container With Most Water](https://leetcode.com/problems/container-with-most-water/) | M | 60.9 | CORE |
| 14 | 20 | [Valid Parentheses](https://leetcode.com/problems/valid-parentheses/) | E | 60.9 | CORE |
| 15 | 26 | [Remove Duplicates from Sorted Array](https://leetcode.com/problems/remove-duplicates-from-sorted-array/) | E | 60.9 | - |
| 16 | 175 | [Combine Two Tables](https://leetcode.com/problems/combine-two-tables/) | E | 60.9 | - |
| 17 | 42 | [Trapping Rain Water](https://leetcode.com/problems/trapping-rain-water/) | H | 60.1 | stretch |
| 18 | 217 | [Contains Duplicate](https://leetcode.com/problems/contains-duplicate/) | E | 58.4 | CORE |
| 19 | 2235 | [Add Two Integers](https://leetcode.com/problems/add-two-integers/) | E | 57.5 | - |
| 20 | 88 | [Merge Sorted Array](https://leetcode.com/problems/merge-sorted-array/) | E | 56.5 | - |
| 21 | 70 | [Climbing Stairs](https://leetcode.com/problems/climbing-stairs/) | E | 55.5 | CORE |
| 22 | 242 | [Valid Anagram](https://leetcode.com/problems/valid-anagram/) | E | 55.5 | CORE |
| 23 | 5 | [Longest Palindromic Substring](https://leetcode.com/problems/longest-palindromic-substring/) | M | 55.5 | - |
| 24 | 169 | [Majority Element](https://leetcode.com/problems/majority-element/) | E | 54.4 | - |
| 25 | 875 | [Koko Eating Bananas](https://leetcode.com/problems/koko-eating-bananas/) | M | 54.4 | CORE |
| 26 | 53 | [Maximum Subarray](https://leetcode.com/problems/maximum-subarray/) | M | 54.4 | pack |
| 27 | 35 | [Search Insert Position](https://leetcode.com/problems/search-insert-position/) | E | 53.2 | - |
| 28 | 283 | [Move Zeroes](https://leetcode.com/problems/move-zeroes/) | E | 53.2 | - |
| 29 | 17 | [Letter Combinations of a Phone Number](https://leetcode.com/problems/letter-combinations-of-a-phone-number/) | M | 52.0 | - |
| 30 | 28 | [Find the Index of the First Occurrence in a String](https://leetcode.com/problems/find-the-index-of-the-first-occurrence-in-a-string/) | E | 52.0 | - |

#### Microsoft
Window: **Three Months** (207 in window). Sample confidence: **high**.

| Rank | LC # | Title | Diff | Freq | In plan? |
|---|---|---|---|---|---|
| 1 | 1 | [Two Sum](https://leetcode.com/problems/two-sum/) | E | 100.0 | CORE |
| 2 | 20 | [Valid Parentheses](https://leetcode.com/problems/valid-parentheses/) | E | 76.6 | CORE |
| 3 | 2 | [Add Two Numbers](https://leetcode.com/problems/add-two-numbers/) | M | 72.3 | stretch |
| 4 | 3 | [Longest Substring Without Repeating Characters](https://leetcode.com/problems/longest-substring-without-repeating-characters/) | M | 72.3 | CORE |
| 5 | 26 | [Remove Duplicates from Sorted Array](https://leetcode.com/problems/remove-duplicates-from-sorted-array/) | E | 72.3 | - |
| 6 | 146 | [LRU Cache](https://leetcode.com/problems/lru-cache/) | M | 69.9 | CORE |
| 7 | 4 | [Median of Two Sorted Arrays](https://leetcode.com/problems/median-of-two-sorted-arrays/) | H | 69.9 | - |
| 8 | 17 | [Letter Combinations of a Phone Number](https://leetcode.com/problems/letter-combinations-of-a-phone-number/) | M | 69.9 | - |
| 9 | 5 | [Longest Palindromic Substring](https://leetcode.com/problems/longest-palindromic-substring/) | M | 67.2 | - |
| 10 | 15 | [3Sum](https://leetcode.com/problems/3sum/) | M | 67.2 | CORE |
| 11 | 121 | [Best Time to Buy and Sell Stock](https://leetcode.com/problems/best-time-to-buy-and-sell-stock/) | E | 67.2 | CORE |
| 12 | 560 | [Subarray Sum Equals K](https://leetcode.com/problems/subarray-sum-equals-k/) | M | 67.2 | CORE |
| 13 | 1335 | [Minimum Difficulty of a Job Schedule](https://leetcode.com/problems/minimum-difficulty-of-a-job-schedule/) | H | 67.2 | - |
| 14 | 53 | [Maximum Subarray](https://leetcode.com/problems/maximum-subarray/) | M | 64.1 | pack |
| 15 | 198 | [House Robber](https://leetcode.com/problems/house-robber/) | M | 64.1 | CORE |
| 16 | 829 | [Consecutive Numbers Sum](https://leetcode.com/problems/consecutive-numbers-sum/) | H | 64.1 | - |
| 17 | 9 | [Palindrome Number](https://leetcode.com/problems/palindrome-number/) | E | 60.5 | - |
| 18 | 239 | [Sliding Window Maximum](https://leetcode.com/problems/sliding-window-maximum/) | H | 60.5 | - |
| 19 | 14 | [Longest Common Prefix](https://leetcode.com/problems/longest-common-prefix/) | E | 60.5 | - |
| 20 | 28 | [Find the Index of the First Occurrence in a String](https://leetcode.com/problems/find-the-index-of-the-first-occurrence-in-a-string/) | E | 60.5 | - |
| 21 | 128 | [Longest Consecutive Sequence](https://leetcode.com/problems/longest-consecutive-sequence/) | M | 60.5 | CORE |
| 22 | 78 | [Subsets](https://leetcode.com/problems/subsets/) | M | 60.5 | CORE |
| 23 | 283 | [Move Zeroes](https://leetcode.com/problems/move-zeroes/) | E | 60.5 | - |
| 24 | 21 | [Merge Two Sorted Lists](https://leetcode.com/problems/merge-two-sorted-lists/) | E | 56.3 | CORE |
| 25 | 42 | [Trapping Rain Water](https://leetcode.com/problems/trapping-rain-water/) | H | 56.3 | stretch |
| 26 | 51 | [N-Queens](https://leetcode.com/problems/n-queens/) | H | 56.3 | - |
| 27 | 424 | [Longest Repeating Character Replacement](https://leetcode.com/problems/longest-repeating-character-replacement/) | M | 56.3 | CORE |
| 28 | 84 | [Largest Rectangle in Histogram](https://leetcode.com/problems/largest-rectangle-in-histogram/) | H | 56.3 | - |
| 29 | 347 | [Top K Frequent Elements](https://leetcode.com/problems/top-k-frequent-elements/) | M | 56.3 | CORE |
| 30 | 54 | [Spiral Matrix](https://leetcode.com/problems/spiral-matrix/) | M | 56.3 | CORE |

#### Meta
Window: **Three Months** (162 in window). Sample confidence: **high**.

| Rank | LC # | Title | Diff | Freq | In plan? |
|---|---|---|---|---|---|
| 1 | 1 | [Two Sum](https://leetcode.com/problems/two-sum/) | E | 100.0 | CORE |
| 2 | 4 | [Median of Two Sorted Arrays](https://leetcode.com/problems/median-of-two-sorted-arrays/) | H | 82.4 | - |
| 3 | 15 | [3Sum](https://leetcode.com/problems/3sum/) | M | 82.4 | CORE |
| 4 | 20 | [Valid Parentheses](https://leetcode.com/problems/valid-parentheses/) | E | 76.0 | CORE |
| 5 | 2 | [Add Two Numbers](https://leetcode.com/problems/add-two-numbers/) | M | 71.9 | stretch |
| 6 | 26 | [Remove Duplicates from Sorted Array](https://leetcode.com/problems/remove-duplicates-from-sorted-array/) | E | 66.9 | - |
| 7 | 121 | [Best Time to Buy and Sell Stock](https://leetcode.com/problems/best-time-to-buy-and-sell-stock/) | E | 66.9 | CORE |
| 8 | 136 | [Single Number](https://leetcode.com/problems/single-number/) | E | 66.9 | - |
| 9 | 3 | [Longest Substring Without Repeating Characters](https://leetcode.com/problems/longest-substring-without-repeating-characters/) | M | 63.9 | CORE |
| 10 | 283 | [Move Zeroes](https://leetcode.com/problems/move-zeroes/) | E | 63.9 | - |
| 11 | 11 | [Container With Most Water](https://leetcode.com/problems/container-with-most-water/) | M | 63.9 | CORE |
| 12 | 78 | [Subsets](https://leetcode.com/problems/subsets/) | M | 63.9 | CORE |
| 13 | 28 | [Find the Index of the First Occurrence in a String](https://leetcode.com/problems/find-the-index-of-the-first-occurrence-in-a-string/) | E | 63.9 | - |
| 14 | 567 | [Permutation in String](https://leetcode.com/problems/permutation-in-string/) | M | 63.9 | CORE |
| 15 | 5 | [Longest Palindromic Substring](https://leetcode.com/problems/longest-palindromic-substring/) | M | 60.4 | - |
| 16 | 31 | [Next Permutation](https://leetcode.com/problems/next-permutation/) | M | 60.4 | - |
| 17 | 125 | [Valid Palindrome](https://leetcode.com/problems/valid-palindrome/) | E | 60.4 | CORE |
| 18 | 238 | [Product of Array Except Self](https://leetcode.com/problems/product-of-array-except-self/) | M | 60.4 | CORE |
| 19 | 7 | [Reverse Integer](https://leetcode.com/problems/reverse-integer/) | M | 60.4 | - |
| 20 | 14 | [Longest Common Prefix](https://leetcode.com/problems/longest-common-prefix/) | E | 56.4 | - |
| 21 | 215 | [Kth Largest Element in an Array](https://leetcode.com/problems/kth-largest-element-in-an-array/) | M | 56.4 | CORE |
| 22 | 21 | [Merge Two Sorted Lists](https://leetcode.com/problems/merge-two-sorted-lists/) | E | 56.4 | CORE |
| 23 | 9 | [Palindrome Number](https://leetcode.com/problems/palindrome-number/) | E | 56.4 | - |
| 24 | 42 | [Trapping Rain Water](https://leetcode.com/problems/trapping-rain-water/) | H | 56.4 | stretch |
| 25 | 70 | [Climbing Stairs](https://leetcode.com/problems/climbing-stairs/) | E | 56.4 | CORE |
| 26 | 217 | [Contains Duplicate](https://leetcode.com/problems/contains-duplicate/) | E | 56.4 | CORE |
| 27 | 32 | [Longest Valid Parentheses](https://leetcode.com/problems/longest-valid-parentheses/) | H | 56.4 | - |
| 28 | 904 | [Fruit Into Baskets](https://leetcode.com/problems/fruit-into-baskets/) | M | 56.4 | - |
| 29 | 1004 | [Max Consecutive Ones III](https://leetcode.com/problems/max-consecutive-ones-iii/) | M | 51.4 | stretch |
| 30 | 33 | [Search in Rotated Sorted Array](https://leetcode.com/problems/search-in-rotated-sorted-array/) | M | 51.4 | CORE |

#### Uber
Window: **Six Months** (33 in window; 30-day and 3-month windows had only 1 and 5). Sample confidence: **medium**.

| Rank | LC # | Title | Diff | Freq | In plan? |
|---|---|---|---|---|---|
| 1 | 1429 | [First Unique Number](https://leetcode.com/problems/first-unique-number/) | M | 100.0 | - |
| 2 | 305 | [Number of Islands II](https://leetcode.com/problems/number-of-islands-ii/) | H | 94.9 | - |
| 3 | 977 | [Squares of a Sorted Array](https://leetcode.com/problems/squares-of-a-sorted-array/) | E | 88.6 | - |
| 4 | 2858 | [Minimum Edge Reversals So Every Node Is Reachable](https://leetcode.com/problems/minimum-edge-reversals-so-every-node-is-reachable/) | H | 88.6 | - |
| 5 | 815 | [Bus Routes](https://leetcode.com/problems/bus-routes/) | H | 84.7 | - |
| 6 | 1475 | [Final Prices With a Special Discount in a Shop](https://leetcode.com/problems/final-prices-with-a-special-discount-in-a-shop/) | E | 84.7 | - |
| 7 | 1101 | [The Earliest Moment When Everyone Become Friends](https://leetcode.com/problems/the-earliest-moment-when-everyone-become-friends/) | M | 84.7 | - |
| 8 | 427 | [Construct Quad Tree](https://leetcode.com/problems/construct-quad-tree/) | M | 80.2 | - |
| 9 | 871 | [Minimum Number of Refueling Stops](https://leetcode.com/problems/minimum-number-of-refueling-stops/) | H | 80.2 | - |
| 10 | 200 | [Number of Islands](https://leetcode.com/problems/number-of-islands/) | M | 74.6 | CORE |
| 11 | 1438 | [Longest Continuous Subarray With Absolute Diff Less Than or Equal to Limit](https://leetcode.com/problems/longest-continuous-subarray-with-absolute-diff-less-than-or-equal-to-limit/) | M | 74.6 | - |
| 12 | 269 | [Alien Dictionary](https://leetcode.com/problems/alien-dictionary/) | H | 74.6 | - |
| 13 | 2812 | [Find the Safest Path in a Grid](https://leetcode.com/problems/find-the-safest-path-in-a-grid/) | M | 74.6 | - |
| 14 | 79 | [Word Search](https://leetcode.com/problems/word-search/) | M | 67.3 | stretch |
| 15 | 230 | [Kth Smallest Element in a BST](https://leetcode.com/problems/kth-smallest-element-in-a-bst/) | M | 67.3 | CORE |
| 16 | 1428 | [Leftmost Column with at Least a One](https://leetcode.com/problems/leftmost-column-with-at-least-a-one/) | M | 67.3 | - |
| 17 | 827 | [Making A Large Island](https://leetcode.com/problems/making-a-large-island/) | H | 67.3 | - |
| 18 | 3367 | [Maximize Sum of Weights after Edge Removals](https://leetcode.com/problems/maximize-sum-of-weights-after-edge-removals/) | H | 67.3 | - |
| 19 | 212 | [Word Search II](https://leetcode.com/problems/word-search-ii/) | H | 57.2 | - |
| 20 | 564 | [Find the Closest Palindrome](https://leetcode.com/problems/find-the-closest-palindrome/) | H | 57.2 | - |
| 21 | 56 | [Merge Intervals](https://leetcode.com/problems/merge-intervals/) | M | 57.2 | CORE |
| 22 | 410 | [Split Array Largest Sum](https://leetcode.com/problems/split-array-largest-sum/) | H | 57.2 | - |
| 23 | 2571 | [Minimum Operations to Reduce an Integer to 0](https://leetcode.com/problems/minimum-operations-to-reduce-an-integer-to-0/) | M | 57.2 | - |
| 24 | 2503 | [Maximum Number of Points From Grid Queries](https://leetcode.com/problems/maximum-number-of-points-from-grid-queries/) | H | 57.2 | - |
| 25 | 384 | [Shuffle an Array](https://leetcode.com/problems/shuffle-an-array/) | M | 57.2 | - |
| 26 | 1966 | [Binary Searchable Numbers in an Unsorted Array](https://leetcode.com/problems/binary-searchable-numbers-in-an-unsorted-array/) | M | 57.2 | - |
| 27 | 2948 | [Make Lexicographically Smallest Array by Swapping Elements](https://leetcode.com/problems/make-lexicographically-smallest-array-by-swapping-elements/) | M | 57.2 | - |
| 28 | 1915 | [Number of Wonderful Substrings](https://leetcode.com/problems/number-of-wonderful-substrings/) | M | 57.2 | - |
| 29 | 1639 | [Number of Ways to Form a Target String Given a Dictionary](https://leetcode.com/problems/number-of-ways-to-form-a-target-string-given-a-dictionary/) | H | 57.2 | - |
| 30 | 547 | [Number of Provinces](https://leetcode.com/problems/number-of-provinces/) | M | 57.2 | CORE |

#### Nvidia
Window: **Six Months** (only 20 in window). Sample confidence: **medium**.

| Rank | LC # | Title | Diff | Freq | In plan? |
|---|---|---|---|---|---|
| 1 | 49 | [Group Anagrams](https://leetcode.com/problems/group-anagrams/) | M | 100.0 | CORE |
| 2 | 146 | [LRU Cache](https://leetcode.com/problems/lru-cache/) | M | 93.6 | CORE |
| 3 | 93 | [Restore IP Addresses](https://leetcode.com/problems/restore-ip-addresses/) | M | 93.6 | - |
| 4 | 743 | [Network Delay Time](https://leetcode.com/problems/network-delay-time/) | M | 85.3 | CORE |
| 5 | 875 | [Koko Eating Bananas](https://leetcode.com/problems/koko-eating-bananas/) | M | 85.3 | CORE |
| 6 | 121 | [Best Time to Buy and Sell Stock](https://leetcode.com/problems/best-time-to-buy-and-sell-stock/) | E | 85.3 | CORE |
| 7 | 347 | [Top K Frequent Elements](https://leetcode.com/problems/top-k-frequent-elements/) | M | 85.3 | CORE |
| 8 | 200 | [Number of Islands](https://leetcode.com/problems/number-of-islands/) | M | 85.3 | CORE |
| 9 | 394 | [Decode String](https://leetcode.com/problems/decode-string/) | M | 85.3 | pack |
| 10 | 23 | [Merge k Sorted Lists](https://leetcode.com/problems/merge-k-sorted-lists/) | H | 73.7 | pack |
| 11 | 622 | [Design Circular Queue](https://leetcode.com/problems/design-circular-queue/) | M | 73.7 | - |
| 12 | 138 | [Copy List with Random Pointer](https://leetcode.com/problems/copy-list-with-random-pointer/) | M | 73.7 | stretch |
| 13 | 141 | [Linked List Cycle](https://leetcode.com/problems/linked-list-cycle/) | E | 73.7 | CORE |
| 14 | 1 | [Two Sum](https://leetcode.com/problems/two-sum/) | E | 73.7 | CORE |
| 15 | 3 | [Longest Substring Without Repeating Characters](https://leetcode.com/problems/longest-substring-without-repeating-characters/) | M | 73.7 | CORE |
| 16 | 239 | [Sliding Window Maximum](https://leetcode.com/problems/sliding-window-maximum/) | H | 73.7 | - |
| 17 | 34 | [Find First and Last Position of Element in Sorted Array](https://leetcode.com/problems/find-first-and-last-position-of-element-in-sorted-array/) | M | 73.7 | - |
| 18 | 158 | [Read N Characters Given read4 II - Call Multiple Times](https://leetcode.com/problems/read-n-characters-given-read4-ii-call-multiple-times/) | H | 73.7 | - |
| 19 | 48 | [Rotate Image](https://leetcode.com/problems/rotate-image/) | M | 73.7 | CORE |
| 20 | 42 | [Trapping Rain Water](https://leetcode.com/problems/trapping-rain-water/) | H | 73.7 | stretch |

#### Lyft
Window: **All (no recent window had enough rows)** (25 problems in All). Sample confidence: **medium**.

| Rank | LC # | Title | Diff | Freq | In plan? |
|---|---|---|---|---|---|
| 1 | 994 | [Rotting Oranges](https://leetcode.com/problems/rotting-oranges/) | M | 100.0 | CORE |
| 2 | 76 | [Minimum Window Substring](https://leetcode.com/problems/minimum-window-substring/) | H | 94.1 | stretch |
| 3 | 158 | [Read N Characters Given read4 II - Call Multiple Times](https://leetcode.com/problems/read-n-characters-given-read4-ii-call-multiple-times/) | H | 91.9 | - |
| 4 | 981 | [Time Based Key-Value Store](https://leetcode.com/problems/time-based-key-value-store/) | M | 86.6 | CORE |
| 5 | 109 | [Convert Sorted List to Binary Search Tree](https://leetcode.com/problems/convert-sorted-list-to-binary-search-tree/) | M | 76.1 | - |
| 6 | 958 | [Check Completeness of a Binary Tree](https://leetcode.com/problems/check-completeness-of-a-binary-tree/) | M | 74.3 | - |
| 7 | 632 | [Smallest Range Covering Elements from K Lists](https://leetcode.com/problems/smallest-range-covering-elements-from-k-lists/) | H | 70.0 | - |
| 8 | 1094 | [Car Pooling](https://leetcode.com/problems/car-pooling/) | M | 70.0 | - |
| 9 | 443 | [String Compression](https://leetcode.com/problems/string-compression/) | M | 70.0 | CORE |
| 10 | 716 | [Max Stack](https://leetcode.com/problems/max-stack/) | H | 67.4 | - |
| 11 | 126 | [Word Ladder II](https://leetcode.com/problems/word-ladder-ii/) | H | 64.4 | - |
| 12 | 91 | [Decode Ways](https://leetcode.com/problems/decode-ways/) | M | 64.4 | - |
| 13 | 155 | [Min Stack](https://leetcode.com/problems/min-stack/) | M | 60.9 | CORE |
| 14 | 1620 | [Coordinate With Maximum Network Quality](https://leetcode.com/problems/coordinate-with-maximum-network-quality/) | M | 51.1 | - |
| 15 | 148 | [Sort List](https://leetcode.com/problems/sort-list/) | M | 51.1 | - |
| 16 | 98 | [Validate Binary Search Tree](https://leetcode.com/problems/validate-binary-search-tree/) | M | 51.1 | CORE |
| 17 | 128 | [Longest Consecutive Sequence](https://leetcode.com/problems/longest-consecutive-sequence/) | M | 43.4 | CORE |
| 18 | 208 | [Implement Trie (Prefix Tree)](https://leetcode.com/problems/implement-trie-prefix-tree/) | M | 43.4 | - |
| 19 | 253 | [Meeting Rooms II](https://leetcode.com/problems/meeting-rooms-ii/) | M | 43.4 | CORE |
| 20 | 365 | [Water and Jug Problem](https://leetcode.com/problems/water-and-jug-problem/) | M | 43.4 | - |
| 21 | 3 | [Longest Substring Without Repeating Characters](https://leetcode.com/problems/longest-substring-without-repeating-characters/) | M | 43.4 | CORE |
| 22 | 17 | [Letter Combinations of a Phone Number](https://leetcode.com/problems/letter-combinations-of-a-phone-number/) | M | 43.4 | - |
| 23 | 2101 | [Detonate the Maximum Bombs](https://leetcode.com/problems/detonate-the-maximum-bombs/) | M | 43.4 | - |
| 24 | 304 | [Range Sum Query 2D - Immutable](https://leetcode.com/problems/range-sum-query-2d-immutable/) | M | 43.4 | - |
| 25 | 1008 | [Construct Binary Search Tree from Preorder Traversal](https://leetcode.com/problems/construct-binary-search-tree-from-preorder-traversal/) | M | 43.4 | - |

#### DoorDash
Window: **All (no recent window had enough rows)** (30 problems in All). Sample confidence: **medium**.

| Rank | LC # | Title | Diff | Freq | In plan? |
|---|---|---|---|---|---|
| 1 | 286 | [Walls and Gates](https://leetcode.com/problems/walls-and-gates/) | M | 100.0 | - |
| 2 | 329 | [Longest Increasing Path in a Matrix](https://leetcode.com/problems/longest-increasing-path-in-a-matrix/) | H | 92.3 | - |
| 3 | 124 | [Binary Tree Maximum Path Sum](https://leetcode.com/problems/binary-tree-maximum-path-sum/) | H | 88.5 | - |
| 4 | 1268 | [Search Suggestions System](https://leetcode.com/problems/search-suggestions-system/) | M | 84.7 | pack |
| 5 | 1235 | [Maximum Profit in Job Scheduling](https://leetcode.com/problems/maximum-profit-in-job-scheduling/) | H | 77.3 | - |
| 6 | 875 | [Koko Eating Bananas](https://leetcode.com/problems/koko-eating-bananas/) | M | 75.5 | CORE |
| 7 | 1166 | [Design File System](https://leetcode.com/problems/design-file-system/) | M | 74.2 | - |
| 8 | 317 | [Shortest Distance from All Buildings](https://leetcode.com/problems/shortest-distance-from-all-buildings/) | H | 72.0 | - |
| 9 | 1834 | [Single-Threaded CPU](https://leetcode.com/problems/single-threaded-cpu/) | M | 71.2 | pack |
| 10 | 588 | [Design In-Memory File System](https://leetcode.com/problems/design-in-memory-file-system/) | H | 66.6 | - |
| 11 | 556 | [Next Greater Element III](https://leetcode.com/problems/next-greater-element-iii/) | M | 65.5 | - |
| 12 | 658 | [Find K Closest Elements](https://leetcode.com/problems/find-k-closest-elements/) | M | 65.5 | - |
| 13 | 826 | [Most Profit Assigning Work](https://leetcode.com/problems/most-profit-assigning-work/) | M | 63.2 | - |
| 14 | 2049 | [Count Nodes With the Highest Score](https://leetcode.com/problems/count-nodes-with-the-highest-score/) | M | 60.4 | - |
| 15 | 1347 | [Minimum Number of Steps to Make Two Strings Anagram](https://leetcode.com/problems/minimum-number-of-steps-to-make-two-strings-anagram/) | M | 60.4 | - |
| 16 | 772 | [Basic Calculator III](https://leetcode.com/problems/basic-calculator-iii/) | H | 57.2 | - |
| 17 | 827 | [Making A Large Island](https://leetcode.com/problems/making-a-large-island/) | H | 57.2 | - |
| 18 | 1790 | [Check if One String Swap Can Make Strings Equal](https://leetcode.com/problems/check-if-one-string-swap-can-make-strings-equal/) | E | 57.2 | - |
| 19 | 1359 | [Count All Valid Pickup and Delivery Options](https://leetcode.com/problems/count-all-valid-pickup-and-delivery-options/) | H | 55.3 | - |
| 20 | 986 | [Interval List Intersections](https://leetcode.com/problems/interval-list-intersections/) | M | 53.2 | - |
| 21 | 1173 | [Immediate Food Delivery I](https://leetcode.com/problems/immediate-food-delivery-i/) | E | 53.2 | - |
| 22 | 1174 | [Immediate Food Delivery II](https://leetcode.com/problems/immediate-food-delivery-ii/) | M | 53.2 | - |
| 23 | 2565 | [Subsequence With the Minimum Score](https://leetcode.com/problems/subsequence-with-the-minimum-score/) | H | 53.2 | - |
| 24 | 2611 | [Mice and Cheese](https://leetcode.com/problems/mice-and-cheese/) | M | 53.2 | - |
| 25 | 456 | [132 Pattern](https://leetcode.com/problems/132-pattern/) | M | 53.2 | - |
| 26 | 987 | [Vertical Order Traversal of a Binary Tree](https://leetcode.com/problems/vertical-order-traversal-of-a-binary-tree/) | H | 50.9 | - |
| 27 | 84 | [Largest Rectangle in Histogram](https://leetcode.com/problems/largest-rectangle-in-histogram/) | H | 50.9 | - |
| 28 | 542 | [01 Matrix](https://leetcode.com/problems/01-matrix/) | M | 50.9 | - |
| 29 | 209 | [Minimum Size Subarray Sum](https://leetcode.com/problems/minimum-size-subarray-sum/) | M | 50.9 | CORE |
| 30 | 210 | [Course Schedule II](https://leetcode.com/problems/course-schedule-ii/) | M | 48.1 | CORE |

#### Shopify
Window: **All (no recent window had enough rows)** (4 problems in All). Sample confidence: **low**.

| Rank | LC # | Title | Diff | Freq | In plan? |
|---|---|---|---|---|---|
| 1 | 874 | [Walking Robot Simulation](https://leetcode.com/problems/walking-robot-simulation/) | M | 100.0 | - |
| 2 | 146 | [LRU Cache](https://leetcode.com/problems/lru-cache/) | M | 83.3 | CORE |
| 3 | 256 | [Paint House](https://leetcode.com/problems/paint-house/) | M | 69.9 | - |
| 4 | 535 | [Encode and Decode TinyURL](https://leetcode.com/problems/encode-and-decode-tinyurl/) | M | 64.3 | - |

#### Stripe
Window: **All (no recent window had enough rows)** (12 problems in All). Sample confidence: **low**.

| Rank | LC # | Title | Diff | Freq | In plan? |
|---|---|---|---|---|---|
| 1 | 2483 | [Minimum Penalty for a Shop](https://leetcode.com/problems/minimum-penalty-for-a-shop/) | M | 100.0 | - |
| 2 | 2303 | [Calculate Amount Paid in Taxes](https://leetcode.com/problems/calculate-amount-paid-in-taxes/) | E | 97.2 | - |
| 3 | 1169 | [Invalid Transactions](https://leetcode.com/problems/invalid-transactions/) | M | 94.0 | - |
| 4 | 787 | [Cheapest Flights Within K Stops](https://leetcode.com/problems/cheapest-flights-within-k-stops/) | M | 86.0 | stretch |
| 5 | 1087 | [Brace Expansion](https://leetcode.com/problems/brace-expansion/) | M | 80.8 | - |
| 6 | 56 | [Merge Intervals](https://leetcode.com/problems/merge-intervals/) | M | 73.9 | CORE |
| 7 | 2050 | [Parallel Courses III](https://leetcode.com/problems/parallel-courses-iii/) | H | 64.3 | - |
| 8 | 161 | [One Edit Distance](https://leetcode.com/problems/one-edit-distance/) | M | 64.3 | - |
| 9 | 2768 | [Number of Black Blocks](https://leetcode.com/problems/number-of-black-blocks/) | M | 64.3 | - |
| 10 | 1604 | [Alert Using Same Key-Card Three or More Times in a One Hour Period](https://leetcode.com/problems/alert-using-same-key-card-three-or-more-times-in-a-one-hour-period/) | M | 64.3 | - |
| 11 | 2043 | [Simple Bank System](https://leetcode.com/problems/simple-bank-system/) | M | 64.3 | - |
| 12 | 31 | [Next Permutation](https://leetcode.com/problems/next-permutation/) | M | 64.3 | - |

#### Pinterest
Window: **All (no recent window had enough rows)** (30 problems in All). Sample confidence: **medium**.

| Rank | LC # | Title | Diff | Freq | In plan? |
|---|---|---|---|---|---|
| 1 | 332 | [Reconstruct Itinerary](https://leetcode.com/problems/reconstruct-itinerary/) | H | 100.0 | - |
| 2 | 465 | [Optimal Account Balancing](https://leetcode.com/problems/optimal-account-balancing/) | H | 97.5 | - |
| 3 | 815 | [Bus Routes](https://leetcode.com/problems/bus-routes/) | H | 95.5 | - |
| 4 | 282 | [Expression Add Operators](https://leetcode.com/problems/expression-add-operators/) | H | 89.0 | - |
| 5 | 1055 | [Shortest Way to Form String](https://leetcode.com/problems/shortest-way-to-form-string/) | M | 82.7 | - |
| 6 | 322 | [Coin Change](https://leetcode.com/problems/coin-change/) | M | 75.8 | CORE |
| 7 | 2302 | [Count Subarrays With Score Less Than K](https://leetcode.com/problems/count-subarrays-with-score-less-than-k/) | H | 70.3 | - |
| 8 | 494 | [Target Sum](https://leetcode.com/problems/target-sum/) | M | 70.3 | - |
| 9 | 410 | [Split Array Largest Sum](https://leetcode.com/problems/split-array-largest-sum/) | H | 70.3 | - |
| 10 | 642 | [Design Search Autocomplete System](https://leetcode.com/problems/design-search-autocomplete-system/) | H | 68.6 | - |
| 11 | 392 | [Is Subsequence](https://leetcode.com/problems/is-subsequence/) | E | 66.8 | - |
| 12 | 571 | [Find Median Given Frequency of Numbers](https://leetcode.com/problems/find-median-given-frequency-of-numbers/) | H | 62.5 | - |
| 13 | 720 | [Longest Word in Dictionary](https://leetcode.com/problems/longest-word-in-dictionary/) | M | 62.5 | - |
| 14 | 1293 | [Shortest Path in a Grid with Obstacles Elimination](https://leetcode.com/problems/shortest-path-in-a-grid-with-obstacles-elimination/) | H | 60.0 | - |
| 15 | 2402 | [Meeting Rooms III](https://leetcode.com/problems/meeting-rooms-iii/) | H | 60.0 | - |
| 16 | 1110 | [Delete Nodes And Return Forest](https://leetcode.com/problems/delete-nodes-and-return-forest/) | M | 60.0 | - |
| 17 | 43 | [Multiply Strings](https://leetcode.com/problems/multiply-strings/) | M | 57.1 | - |
| 18 | 1723 | [Find Minimum Time to Finish All Jobs](https://leetcode.com/problems/find-minimum-time-to-finish-all-jobs/) | H | 57.1 | - |
| 19 | 1580 | [Put Boxes Into the Warehouse II](https://leetcode.com/problems/put-boxes-into-the-warehouse-ii/) | M | 57.1 | - |
| 20 | 1564 | [Put Boxes Into the Warehouse I](https://leetcode.com/problems/put-boxes-into-the-warehouse-i/) | M | 57.1 | - |
| 21 | 1244 | [Design A Leaderboard](https://leetcode.com/problems/design-a-leaderboard/) | M | 57.1 | - |
| 22 | 311 | [Sparse Matrix Multiplication](https://leetcode.com/problems/sparse-matrix-multiplication/) | M | 53.6 | - |
| 23 | 295 | [Find Median from Data Stream](https://leetcode.com/problems/find-median-from-data-stream/) | H | 49.4 | stretch |
| 24 | 443 | [String Compression](https://leetcode.com/problems/string-compression/) | M | 49.4 | CORE |
| 25 | 17 | [Letter Combinations of a Phone Number](https://leetcode.com/problems/letter-combinations-of-a-phone-number/) | M | 43.9 | - |
| 26 | 38 | [Count and Say](https://leetcode.com/problems/count-and-say/) | M | 43.9 | - |
| 27 | 1235 | [Maximum Profit in Job Scheduling](https://leetcode.com/problems/maximum-profit-in-job-scheduling/) | H | 43.9 | - |
| 28 | 767 | [Reorganize String](https://leetcode.com/problems/reorganize-string/) | M | 43.9 | - |
| 29 | 723 | [Candy Crush](https://leetcode.com/problems/candy-crush/) | M | 43.9 | - |
| 30 | 721 | [Accounts Merge](https://leetcode.com/problems/accounts-merge/) | M | 43.9 | - |

#### Databricks
Window: **All (no recent window had enough rows)** (25 problems in All). Sample confidence: **medium**.

| Rank | LC # | Title | Diff | Freq | In plan? |
|---|---|---|---|---|---|
| 1 | 362 | [Design Hit Counter](https://leetcode.com/problems/design-hit-counter/) | M | 100.0 | - |
| 2 | 751 | [IP to CIDR](https://leetcode.com/problems/ip-to-cidr/) | M | 98.3 | - |
| 3 | 348 | [Design Tic-Tac-Toe](https://leetcode.com/problems/design-tic-tac-toe/) | M | 93.2 | - |
| 4 | 438 | [Find All Anagrams in a String](https://leetcode.com/problems/find-all-anagrams-in-a-string/) | M | 86.7 | - |
| 5 | 2096 | [Step-By-Step Directions From a Binary Tree Node to Another](https://leetcode.com/problems/step-by-step-directions-from-a-binary-tree-node-to-another/) | M | 84.0 | - |
| 6 | 198 | [House Robber](https://leetcode.com/problems/house-robber/) | M | 79.8 | CORE |
| 7 | 981 | [Time Based Key-Value Store](https://leetcode.com/problems/time-based-key-value-store/) | M | 77.8 | CORE |
| 8 | 213 | [House Robber II](https://leetcode.com/problems/house-robber-ii/) | M | 76.8 | - |
| 9 | 933 | [Number of Recent Calls](https://leetcode.com/problems/number-of-recent-calls/) | E | 64.9 | - |
| 10 | 1293 | [Shortest Path in a Grid with Obstacles Elimination](https://leetcode.com/problems/shortest-path-in-a-grid-with-obstacles-elimination/) | H | 64.9 | - |
| 11 | 900 | [RLE Iterator](https://leetcode.com/problems/rle-iterator/) | M | 64.9 | - |
| 12 | 2131 | [Longest Palindrome by Concatenating Two Letter Words](https://leetcode.com/problems/longest-palindrome-by-concatenating-two-letter-words/) | M | 62.7 | - |
| 13 | 1146 | [Snapshot Array](https://leetcode.com/problems/snapshot-array/) | M | 62.7 | pack |
| 14 | 742 | [Closest Leaf in a Binary Tree](https://leetcode.com/problems/closest-leaf-in-a-binary-tree/) | M | 62.7 | - |
| 15 | 980 | [Unique Paths III](https://leetcode.com/problems/unique-paths-iii/) | H | 53.9 | - |
| 16 | 567 | [Permutation in String](https://leetcode.com/problems/permutation-in-string/) | M | 53.9 | CORE |
| 17 | 1091 | [Shortest Path in Binary Matrix](https://leetcode.com/problems/shortest-path-in-binary-matrix/) | M | 44.4 | CORE |
| 18 | 1928 | [Minimum Cost to Reach Destination in Time](https://leetcode.com/problems/minimum-cost-to-reach-destination-in-time/) | H | 44.4 | - |
| 19 | 2276 | [Count Integers in Intervals](https://leetcode.com/problems/count-integers-in-intervals/) | H | 44.4 | - |
| 20 | 1197 | [Minimum Knight Moves](https://leetcode.com/problems/minimum-knight-moves/) | M | 44.4 | - |
| 21 | 994 | [Rotting Oranges](https://leetcode.com/problems/rotting-oranges/) | M | 44.4 | CORE |
| 22 | 68 | [Text Justification](https://leetcode.com/problems/text-justification/) | H | 36.9 | stretch |
| 23 | 8 | [String to Integer (atoi)](https://leetcode.com/problems/string-to-integer-atoi/) | M | 36.9 | pack |
| 24 | 56 | [Merge Intervals](https://leetcode.com/problems/merge-intervals/) | M | 36.9 | CORE |
| 25 | 1 | [Two Sum](https://leetcode.com/problems/two-sum/) | E | 36.9 | CORE |

#### Instacart
Window: **All (no recent window had enough rows)** (9 problems in All). Sample confidence: **low**.

| Rank | LC # | Title | Diff | Freq | In plan? |
|---|---|---|---|---|---|
| 1 | 34 | [Find First and Last Position of Element in Sorted Array](https://leetcode.com/problems/find-first-and-last-position-of-element-in-sorted-array/) | M | 100.0 | - |
| 2 | 1701 | [Average Waiting Time](https://leetcode.com/problems/average-waiting-time/) | M | 92.2 | - |
| 3 | 2133 | [Check if Every Row and Column Contains All Numbers](https://leetcode.com/problems/check-if-every-row-and-column-contains-all-numbers/) | E | 89.7 | - |
| 4 | 977 | [Squares of a Sorted Array](https://leetcode.com/problems/squares-of-a-sorted-array/) | E | 89.7 | - |
| 5 | 981 | [Time Based Key-Value Store](https://leetcode.com/problems/time-based-key-value-store/) | M | 74.9 | CORE |
| 6 | 3043 | [Find the Length of the Longest Common Prefix](https://leetcode.com/problems/find-the-length-of-the-longest-common-prefix/) | M | 74.9 | - |
| 7 | 44 | [Wildcard Matching](https://leetcode.com/problems/wildcard-matching/) | H | 68.8 | - |
| 8 | 2043 | [Simple Bank System](https://leetcode.com/problems/simple-bank-system/) | M | 68.8 | - |
| 9 | 49 | [Group Anagrams](https://leetcode.com/problems/group-anagrams/) | M | 68.8 | CORE |

#### RBC
Window: **All (no recent window had enough rows)** (2 problems in All). Sample confidence: **low**.

| Rank | LC # | Title | Diff | Freq | In plan? |
|---|---|---|---|---|---|
| 1 | 121 | [Best Time to Buy and Sell Stock](https://leetcode.com/problems/best-time-to-buy-and-sell-stock/) | E | 100.0 | CORE |
| 2 | 54 | [Spiral Matrix](https://leetcode.com/problems/spiral-matrix/) | M | 100.0 | CORE |

#### Faire
Window: **All (no recent window had enough rows)** (6 problems in All). Sample confidence: **low**.

| Rank | LC # | Title | Diff | Freq | In plan? |
|---|---|---|---|---|---|
| 1 | 79 | [Word Search](https://leetcode.com/problems/word-search/) | M | 100.0 | stretch |
| 2 | 273 | [Integer to English Words](https://leetcode.com/problems/integer-to-english-words/) | H | 84.5 | - |
| 3 | 2468 | [Split Message Based on Limit](https://leetcode.com/problems/split-message-based-on-limit/) | H | 76.3 | - |
| 4 | 591 | [Tag Validator](https://leetcode.com/problems/tag-validator/) | H | 70.6 | - |
| 5 | 239 | [Sliding Window Maximum](https://leetcode.com/problems/sliding-window-maximum/) | H | 70.6 | - |
| 6 | 845 | [Longest Mountain in Array](https://leetcode.com/problems/longest-mountain-in-array/) | M | 62.4 | - |

#### Intuit
Window: **All (no recent window had enough rows)** (30 problems in All). Sample confidence: **medium**.

| Rank | LC # | Title | Diff | Freq | In plan? |
|---|---|---|---|---|---|
| 1 | 20 | [Valid Parentheses](https://leetcode.com/problems/valid-parentheses/) | E | 100.0 | CORE |
| 2 | 66 | [Plus One](https://leetcode.com/problems/plus-one/) | E | 81.7 | - |
| 3 | 174 | [Dungeon Game](https://leetcode.com/problems/dungeon-game/) | H | 81.7 | - |
| 4 | 628 | [Maximum Product of Three Numbers](https://leetcode.com/problems/maximum-product-of-three-numbers/) | E | 79.8 | - |
| 5 | 3619 | [Count Islands With Total Value Divisible by K](https://leetcode.com/problems/count-islands-with-total-value-divisible-by-k/) | M | 79.8 | - |
| 6 | 3148 | [Maximum Difference Score in a Grid](https://leetcode.com/problems/maximum-difference-score-in-a-grid/) | M | 77.7 | - |
| 7 | 2467 | [Most Profitable Path in a Tree](https://leetcode.com/problems/most-profitable-path-in-a-tree/) | M | 77.7 | - |
| 8 | 146 | [LRU Cache](https://leetcode.com/problems/lru-cache/) | M | 75.5 | CORE |
| 9 | 1698 | [Number of Distinct Substrings in a String](https://leetcode.com/problems/number-of-distinct-substrings-in-a-string/) | M | 75.5 | - |
| 10 | 2915 | [Length of the Longest Subsequence That Sums to Target](https://leetcode.com/problems/length-of-the-longest-subsequence-that-sums-to-target/) | M | 72.9 | - |
| 11 | 2234 | [Maximum Total Beauty of the Gardens](https://leetcode.com/problems/maximum-total-beauty-of-the-gardens/) | H | 72.9 | - |
| 12 | 3088 | [Make String Anti-palindrome](https://leetcode.com/problems/make-string-anti-palindrome/) | H | 72.9 | - |
| 13 | 2453 | [Destroy Sequential Targets](https://leetcode.com/problems/destroy-sequential-targets/) | M | 72.9 | - |
| 14 | 2489 | [Number of Substrings With Fixed Ratio](https://leetcode.com/problems/number-of-substrings-with-fixed-ratio/) | M | 72.9 | - |
| 15 | 695 | [Max Area of Island](https://leetcode.com/problems/max-area-of-island/) | M | 72.9 | CORE |
| 16 | 770 | [Basic Calculator IV](https://leetcode.com/problems/basic-calculator-iv/) | H | 72.9 | - |
| 17 | 139 | [Word Break](https://leetcode.com/problems/word-break/) | M | 70.0 | CORE |
| 18 | 322 | [Coin Change](https://leetcode.com/problems/coin-change/) | M | 70.0 | CORE |
| 19 | 295 | [Find Median from Data Stream](https://leetcode.com/problems/find-median-from-data-stream/) | H | 66.7 | stretch |
| 20 | 1 | [Two Sum](https://leetcode.com/problems/two-sum/) | E | 58.0 | CORE |
| 21 | 1411 | [Number of Ways to Paint N × 3 Grid](https://leetcode.com/problems/number-of-ways-to-paint-n-3-grid/) | H | 58.0 | - |
| 22 | 493 | [Reverse Pairs](https://leetcode.com/problems/reverse-pairs/) | H | 58.0 | - |
| 23 | 664 | [Strange Printer](https://leetcode.com/problems/strange-printer/) | H | 58.0 | - |
| 24 | 772 | [Basic Calculator III](https://leetcode.com/problems/basic-calculator-iii/) | H | 58.0 | - |
| 25 | 70 | [Climbing Stairs](https://leetcode.com/problems/climbing-stairs/) | E | 58.0 | CORE |
| 26 | 300 | [Longest Increasing Subsequence](https://leetcode.com/problems/longest-increasing-subsequence/) | M | 51.8 | stretch |
| 27 | 739 | [Daily Temperatures](https://leetcode.com/problems/daily-temperatures/) | M | 51.8 | CORE |
| 28 | 56 | [Merge Intervals](https://leetcode.com/problems/merge-intervals/) | M | 51.8 | CORE |
| 29 | 1931 | [Painting a Grid With Three Different Colors](https://leetcode.com/problems/painting-a-grid-with-three-different-colors/) | H | 51.8 | - |
| 30 | 647 | [Palindromic Substrings](https://leetcode.com/problems/palindromic-substrings/) | M | 51.8 | - |


---

### 3. Overlap analysis

#### 3.1 Coverage per company (top-N list vs. plan)

| Company | Top-N | In plan (any) | Core only | Core+stretch | After §7 changes (any) | Confidence |
|---|---|---|---|---|---|---|
| Amazon | 30 | 22 (73%) | 18 (60%) | 21 (70%) | 25 (83%) | high (data) |
| Google | 30 | 15 (50%) | 12 (40%) | 14 (46%) | 17 (56%) | high (data), but list is popularity-inflated |
| Microsoft | 30 | 17 (56%) | 14 (46%) | 16 (53%) | 20 (66%) | high |
| Meta | 30 | 18 (60%) | 15 (50%) | 18 (60%) | 20 (66%) | high |
| Uber | 30 (6 mo) | 5 (16%) | 4 (13%) | 5 (16%) | 8 (26%) | medium. Many Premium/Hard |
| NVIDIA | 20 (6 mo) | 15 (75%) | 11 (55%) | 13 (65%) | 16 (80%) | medium |
| Lyft | 25 (All) | 9 (36%) | 8 (32%) | 9 (36%) | 10 (40%) | low-medium |
| DoorDash | 30 (All) | 5 (16%) | 3 (10%) | 3 (10%) | 6 (20%) | low-medium. DoorDash OA is practical (§4) |
| Shopify | 4 (All) | 1 (25%) | 1 | 1 | 2 (50%) | low (n=4) |
| Stripe | 12 (All) | 2 (16%) | 1 | 2 | 3 (25%) | low. Stripe is practical, not LC |
| Pinterest | 30 (All) | 3 (10%) | 2 | 3 | 4 (13%) | low-medium. List is mostly Hard |
| Databricks | 25 (All) | 10 (40%) | 7 (28%) | 8 (32%) | 12 (48%) | low-medium |
| Instacart | 9 (All) | 2 (22%) | 2 | 2 | 4 (44%) | low |
| RBC | 2 (All) | 2 (100%) | 2 | 2 | 2 | very low (n=2: 121, 54) |
| Faire | 6 (All) | 1 (16%) | 0 | 1 | 2 (33%) | low |
| Intuit (bonus) | 30 (All) | 11 (36%) | 9 | 11 | 11 | low-medium |
| Wealthsimple, TD, Scotiabank | none | not in any frequency repo | | | | n/a |

Pooled across all 16 lists: 138/343 list slots are covered by the plan now, and 162/343 after the §7 changes.

**Reading:** the plan already covers the big-4 "core canon" well (the top-30s contain 1, 3, 11, 15, 20, 49, 56, 121, 128,
146, 200, 238, 347, 560, 875, 994, 207...). The low coverage at Uber, DoorDash, Pinterest, Stripe and Faire is mostly
**Premium/Hard problems or practical-style rounds**, so chasing those lists in 14 days is a bad trade. The practical
rounds are better covered by P1/P2 (§4).

#### 3.2 High-frequency problems MISSING from the plan, ranked by number of target top-lists

| # lists | LC # | Problem | Diff | Which companies' top lists | Extra evidence | Verdict |
|---|---|---|---|---|---|---|
| 4 | 5 | Longest Palindromic Substring | M | Amazon, Google, Microsoft, Meta | Grind 75 (wk 6), NeetCode 150, seanprashad 4 targets | **ADD** (strongest gap) |
| 4 | 17 | Letter Combinations of a Phone Number | M | Google, Microsoft, Lyft, Pinterest | Grind 75 (wk 7), NC150 | **ADD** (backtracking template) |
| 4 | 283 | Move Zeroes | E | Amazon, Google, Microsoft, Meta | seanprashad 4 targets | optional 5-min warm-up |
| 4 | 14 | Longest Common Prefix | E | Amazon, Google, Microsoft, Meta | | optional warm-up |
| 4 | 9 | Palindrome Number | E | Amazon, Google, Microsoft, Meta | | skip (popularity noise) |
| 4 | 4 | Median of Two Sorted Arrays | H | Amazon, Google, Microsoft, Meta | | skip (popularity noise, too hard for ROI) |
| 3 | 26 | Remove Duplicates from Sorted Array | E | Google, Microsoft, Meta | **OA reports 2026-08 at Microsoft, Meta, NVIDIA** (TrueInterview) | **ADD** |
| 3 | 239 | Sliding Window Maximum | H | Microsoft, NVIDIA, Faire | seanprashad: 6 targets. Monotonic **deque**, a pattern the plan lacks | **ADD (stretch)** |
| 3 | 28 | Find the Index of the First Occurrence | E | Google, Microsoft, Meta | | skip |
| 2 | 977 | Squares of a Sorted Array | E | Uber, Instacart | seanprashad 6 targets. OA reports 2026-11 Google/Uber/Instacart. perixtar Uber 2026-09 + Instacart 2026-11 | **ADD (pack)** |
| 2 | 767 | Reorganize String | M | Amazon, Pinterest | Amazon-distinctive (§3.4). Heap-greedy, the Amazon OA shape | **ADD (Amazon pack)** |
| 2 | 827 | Making A Large Island | H | Uber, DoorDash | OA reports 2026-07 Meta, Uber (TrueInterview) | **ADD** |
| 2 | 2043 | Simple Bank System | M | Stripe, Instacart | Level-1 of the canonical CodeSignal ICF "banking" problem | **ADD (practical pack)** |
| 2 | 815 | Bus Routes | H | Uber, Pinterest | perixtar Pinterest 2026-10 | optional (Marketplace stretch) |
| 2 | 410 | Split Array Largest Sum | H | Uber, Pinterest | | skip for 14 days |
| 2 | 1235 | Maximum Profit in Job Scheduling | H | DoorDash, Pinterest | Grind 75 wk 8 | skip for 14 days |
| 2 | 84 | Largest Rectangle in Histogram | H | Microsoft, DoorDash | Grind 75 wk 8 | skip / maintenance |
| 2 | 31 | Next Permutation | M | Meta, Stripe | | optional |
| 2 | 34 | Find First and Last Position | M | NVIDIA, Instacart (#1) | perixtar Instacart 2026-11 | optional (binary-search variant) |
| 1 | 3413 | Maximum Coins From K Consecutive Bags | M | **Amazon #2 (93.1)** | TrueInterview: "Max Money from K Consecutive Bags", Amazon OA, 2026-10. Amazon 30-day list | **ADD (Amazon pack)** |
| 1 | 208 | Implement Trie | M | Lyft | Grind 75 wk 4, NC150 (plan has 0/3 NC trie problems). Underlies 1268 (Amazon pack, DoorDash #4) | **ADD** |
| 1 | 1438 | Longest Continuous Subarray With Abs Diff ≤ Limit | M | Uber | perixtar Uber 2026-10. Same monotonic-deque skill as 239 | **ADD (Marketplace pack)** |
| 1 | 874 | Walking Robot Simulation | M | **Shopify #1** | Shopify "Mars Rover Robot Controller" (perixtar 2026-10) + "Simulate a Robot Following Commands on a Grid", **Intern**, 2026-06 (TrueInterview) | **ADD (Practical pack)** |
| 1 | 933 | Number of Recent Calls (free twin of Premium 362 Design Hit Counter = **Databricks #1**) | E | Databricks | perixtar Databricks "Rolling Hit Counter" 2026-11 | **ADD (Marketplace pack)** |
| 1 | 438 | Find All Anagrams in a String | M | Databricks #4 | Grind 75 wk 7. Microsoft-distinctive. perixtar Databricks "Find First Anagram Index" 2026-04 | ADD as a 5-min extension of 567 |

#### 3.3 Plan problems in NO target top-list (cut candidates)
All of these still appear in at least 2 targets' *all-time* lists, so none are "never asked". These are the weakest **by recency**:

- **Core:** 19, 46, 57, 62, 100, 102, 104, 110, 112, 133, 143, 167, 199, 205, 206, 226, 234, 235, 380, 383, 417, 543, 684, 692,
  704, **937**, 973, 1046, 1456, 1679, Meeting Rooms II (253).
  Most are deliberate pattern templates (tree basics, 704, 206, 1046), and the plan is right to keep them. Several have strong *other*
  evidence: 206 (OA report Microsoft 2026-09, NVIDIA), 234 (NVIDIA report 2026-08 "Linked List Palindrome in Constant Space"),
  253 (**Meeting Rooms / Maximum Concurrent Processes** reported for Amazon, Google, Meta, Uber OAs 2026-10), 380 (in 7 targets'
  all-time lists), 973 (Amazon/DoorDash reports).
  **Real cut candidates:** **937** (Amazon 2019-era OA lore. Not in Amazon's 3-month or 6-month top-30, and only 3 targets list it at all),
  **417** (pure graph drill, no company signal), **684** (redundant with 547 for union-find), **62** (no top-list signal; 53 is stronger).
- **Stretch:** 39, 41, 113, 127, 130, 151, 153, 289, 435, 572, 621, 680, 735, 1143. Weakest: **153, 1143, 39**.
- **Pack:** 25, 162, 189, 355, 399, 448, 480, 528, 706, 763, 819, 846, 921, 938, 1048, 1249, 1396, 1631.
  Weakest: **819 Most Common Word** (2019-20 Amazon lore) and **480 Sliding Window Median** (the plan cites Lyft, but 480 is in
  **no** Lyft list in either repo. It appears for Amazon, Google, Microsoft, Meta, DoorDash all-time).
  Note: **1249** is weak in liquidslr's Meta 3-month list but **87.5%** in snehasishroy's Meta 6-month list, and Meta reports
  "Minimum Removal for Balanced Parentheses" in 2026-08 (perixtar). KEEP.

#### 3.4 Company-distinctive problems (high in one big-4 6-month list, absent from the other three's top-120)
Better signal than raw rank because it strips out the popularity floor (liquidslr 6-month, high-confidence data, medium-confidence interpretation):
- **Amazon:** 3413 Max Coins K Consecutive Bags, **767 Reorganize String**, 236 LCA (in plan), **735 Asteroid Collision** (plan stretch), 124, 127, 210 (plan), 179 Largest Number, 205 (plan), **443 String Compression** (plan), 907, 153, 328, 139 (plan).
- **Meta:** 567 (plan), 131, 525 Contiguous Array, 387, 129 Sum Root to Leaf, 101, 150, 392, 383 (plan), 986, 1249 (plan pack), 1539. snehasishroy Meta 6-month also has **408 Valid Word Abbreviation (87.5%)**, **314 Vertical Order**, 680. 408 and 314 are LeetCode Premium as far as I know.
- **Microsoft:** 1335, 829, 110 (plan), 300 (plan stretch), 85, 224 Basic Calculator, 64, 297, **438**, 733, 518.
- **Google:** mostly noise (SQL / Easy). Real ones: 359 Logger Rate Limiter, 394 Decode String (plan pack), 416, 102 (plan), 148 Sort List.

---

### 4. OA format findings

| Company | What repos show (2025-2026) | Plan says | Verdict / confidence |
|---|---|---|---|
| **Amazon** | Intern-tagged OA items 2026: "Work Simulation & Work Style Assessment" (2026-11), **"AI Assistant Repo Bug-Fix" (AI coding, OA, Intern/New grad, 2026-10)**, "Diagnose Return Eligibility Scoring Bugs" (2026-10). Coding items are **long-story greedy/heap/prefix-sum problems**: "VM Inventory Rental – Heap Simulation" (Intern, 2026-01), "Prefix Frequency Partition" (Intern, 2026-01), "Make Array Bitonic" (Intern, 2026-08), "Max Money from K Consecutive Bags" (= LC 3413, 2026-10), "Delivery-Center Grid Minimum Inconvenience". New-grad repo-debug items: "Debug a Node.js car-rental backend", "Fix a Buggy Spring Boot Movie Search". An SEO repo quotes Amazon's official SDE prep page: **2 coding questions / 90 min**, + work styles, 7-day window, pass/fail in 2 days. It also relays an *unverified* forum claim that scoring is all-or-nothing per test case. | HackerRank: 2 coding + debugging + work simulation + LP survey (~2 h) | **Mostly consistent.** Two updates: (1) the "debugging" part is now reported as an **AI-assisted bug-fix in a small real repo** (medium-low confidence, n≈3). (2) The coding questions are **not** the 2019-20 classics (937, 819, Zombie in Matrix) that the plan's Amazon pack is built on. Expect story problems with tie-break rules (heap + sort + greedy, prefix sums). Medium-high confidence. |
| **CodeSignal GCA** (Uber, Meta, others) | 4 questions / 70 min, scored 200-600, proctored, syntax-only web lookup. Retakes are limited. Q-tiers: Q1 easy array/string, Q2 hashing/two-pointer, Q3 trees/BFS/1-D DP/simulation, Q4 graphs/harder DP/dense simulation. Clean Q1-Q3 + partial Q4 is reported as a strong score (`iiew544`, `hwxxm973` quoting CodeSignal docs. Low-trust repos, consistent with each other). | 4 Q / 70 min | **Consistent.** Medium confidence. |
| **CodeSignal ICA / ICF** ("industry coding", multi-level) | **1 problem, 4 progressive levels, 90 minutes**, visible unit tests, partial credit, score 200-600. Level unlocks when you pass the previous one. CodeSignal estimates 90-165 min of work and caps it at 90, so **finishing all 4 is not expected**. L1 CRUD + corner cases; L2 sort/top-N/prefix search/formatting; **L3 = timestamps + TTL/scheduled effects** almost always; L4 = history at time t / backup-restore / merge entities. Method signatures must match exactly. Canonical domains: **banking system**, in-memory DB, cloud file storage, worker hours/payroll. (memindemir06 citing CodeSignal KB Aug 2026; PaulLockett; LibreSignal.) | Plan's P2 = in-memory DB, "Levels 1-3 in ≤ 60 min; all 4 in ≤ 100 min" | **P2 content matches the real thing closely.** Timing should be **one 90-min sitting for all 4 levels** (not 60 + extra). Add a **banking** variant: it's "the canonical ICF problem" per memindemir06 and reported by name for Instacart. High confidence on format. |
| **Who uses ICA now** | **Instacart**: "Banking Account System" (CodeSignal, New grad, 2026-07), "Worker Attendance & Payroll" (CodeSignal, New grad, 2026-09), "Task Management System III", "Timed Task Management", "Worker Management with Promotions and Double-pay" (perixtar 2026-09). **Intuit**: "In-Memory Database" (CodeSignal, 2026-07). Also Capital One, Coinbase, Ramp, Anthropic, Dropbox (open-gauntlet, TrueInterview). | Instacart = "CodeSignal 4 Q (1E, 2M, 1 M-H)" | **Contradiction for Instacart:** 2026 reports are ICA multi-level + a "Full-Stack AI-Pairing Assessment" (CodeSignal, 2026-10). The 4-Q GCA claim looks outdated. Medium confidence. No repo evidence of ICA for Uber/Databricks/Meta. |
| **Databricks** | CodeSignal, Intern: "Laser Grid Robot Max Safe Run" (2026-10, grid simulation). "Count Cyclic Rotation Pairs" (Intern, 2026-09). "IP CIDR Range Query" (2026-06) = LC 751 (#2). "Rolling Hit Counter" (2026-11). Top list: 362 Hit Counter, 751, 348 Tic-Tac-Toe, 438, 2096 (LCA-style directions), 198/213, 981, 1146. | CodeSignal 4Q/70; matrix simulation + LCA | **Consistent**, and it sharpens the plan: add hit-counter / sliding-time-window and grid-simulation practice. Medium confidence. |
| **DoorDash** | "Calculate Dasher Pay" (2026-09), "Dasher Pay with Store Waits and Peak Hours" (2026-11), "Dasher Active Time" (2026-09). **8 "AI coding" items** (e.g. "Build a Dasher Payout Service", "Build a Resilient Bootstrap API", 2026-10/11). LC list: 286 Walls and Gates (#1, Premium; 542 01 Matrix is the free twin), 329, 124, **1268**, 1235, **875**, 1166 / 588 file systems, **1834** (in plan pack). | HackerRank Dasher payout; practical + LC medium | **Strongly confirms P1 Dasher payout.** New: DoorDash is adding AI-assisted build rounds. Medium confidence. |
| **Stripe** | HackerRank. Multi-part "Parts 1-5" problems: Transaction Fee Calculator, Split Tender (refunds), Record Linkage (= connected components / union-find), Merchant Matching, Financial Account Ledger, Reconcile CSVs, Request Routing, Invoice reconciliation, rule-expression parsing (2026-09 to 11). 19 "AI coding" items. | 1 practical + 1 written; multi-part build-then-extend | **Consistent.** Add: CSV parsing + union-find on records. Medium-high confidence. |
| **Shopify** | Intern-tagged: **robot-on-grid command simulation (2026-06)**, Valid Parentheses, **"Dynamic programming, ~45 min"**, and a "**Ruby only, ~10 min**" item (2025-08). Paint House (LC 256, Premium) on CoderPad. LC list: **874 Walking Robot Simulation #1**, 146, 256, 535. LLD: car rental, bank accounts, text editor, seat reservations. | CoderPad coding + Craft | **Partial contradiction:** DP and a Ruby-only snippet were reported for intern OA (single reports, low confidence). Robot simulation is the clearest repeat (3 sources). |
| **Lyft** | "Nested Transaction Key-Value Store", "Globally Versioned Key-Value Store", "Stateful Paginated Fetch" (2026-09), Rotten Oranges, Minimum Window Substring (2026). LC list: **994 #1, 76 #2, 981**, 443, 155, 98, 253. | Questionnaire / Byteboard; sliding-window median | Partially consistent. The **KV-store-with-versions/transactions** family is the real repeat (P2 + 981 cover it). **No data support for 480/295 at Lyft.** Low-medium confidence. |
| **Uber** | GCA reported. Recent items: Squares of a Sorted Array (2026-11), Meeting Rooms (2026-10), Number of Islands II / dynamic islands, Making a Large Island, Earliest Moment All Connected (union-find), Longest Continuous Subarray Abs Diff (1438), Sliding-window rate limiter, hit counter, "Time-Based KV Store with Production Testing" (AI coding, 2026-09). | GCA 4Q/70; graphs, heaps, intervals | **Consistent.** Union-find + grid + monotonic deque are the gaps. Medium confidence. |
| **Microsoft** | HackerRank / Codility items. Recent: Reverse a Linked List, Remove Duplicates from Sorted Array, Coin Change, Capacity to Ship Packages (binary search on answer), Temporal KV store, Copy list with special pointer (138). | LRU, rotated array, list reversal, setAll | Consistent. Medium confidence. |
| **NVIDIA** | Linked List Palindrome in Constant Space (2026-08), Valid Bracket Sequence, LFU Cache, Sum of Subarray Minimums, Remove Duplicates (2026-08). Top list: 49, 146, 93, 743, 875. | Usually no OA; 234 O(1) | **Confirms 234 and 146.** |
| **Pinterest** | 2026 items skew to **MLE OAs** (NN forward pass, k-means, Naive Bayes on CodeSignal). SWE-ish: Bus Routes, Optimal Account Balancing, Expression Add Operators, Shortest Way to Form String. | GCA; medium-hard | The SWE list is Hard-heavy. Low ROI for a 14-day plan. |
| **Google** | GHA / work-style assessment + coding (HackerRank items, 2026). Meeting Rooms / Max Concurrent Processes, Top-K, Contains Duplicate II, Squares of Sorted Array. | Questionnaire/OA sometimes | Consistent. Add awareness of the **work-style questionnaire**. |
| **Wealthsimple, RBC, TD, Scotiabank, Faire** | Almost no repo data (TD: 3 easy items 2026-09, e.g. "Notification Deduplication", "Photo Feed Grouping"; RBC: 121, 54) | as in plan | Can't validate from GitHub. Keep the plan's Glassdoor-based intel. |

**Cross-cutting new finding: AI-assisted coding rounds (medium confidence).** Tagged "AI coding" items for targets:
Amazon (OA, intern-level), DoorDash (8), Stripe (19), Instacart (CodeSignal full-stack AI-pairing), Shopify (3), Uber (1).
The format is "work with an AI assistant inside a small real repo: fix bugs, extend a service". The plan trains without AI on purpose,
which is right for the core. But it never practises this format, and Shopify's Craft round already may be "AI required" (per COMPANY_INTEL).

---

### 5. Study-plan repo takeaways

- **Grind 75** (techinterviewhandbook): the plan contains **53/75 (71%)**. Missing, by week: 733 Flood Fill, 232 Queue via Stacks,
  278 First Bad Version, 409 Longest Palindrome, 169 Majority Element, 67 Add Binary, 876 Middle of Linked List, 542 01 Matrix,
  150 Eval RPN, **208 Trie**, 721 Accounts Merge, 75 Sort Colors, 416 Partition Equal Subset Sum, **5 Longest Palindromic Substring**,
  105 Build Tree from Pre/Inorder, **17 Letter Combinations**, **438 Find All Anagrams**, 310 Min Height Trees, 297 Serialize Tree,
  224 Basic Calculator, 1235 Job Scheduling, 84 Largest Rectangle. (The JSON has a few wrong IDs, e.g. 908 for 876 and 1352 for 1235.
  The numbers above are the real LC numbers.)
- The handbook's own advice for limited time is **breadth-first or depth-then-breadth** with topic priority:
  Array/String/Hash → Sorting-searching/Matrix/LL/Queue/Stack → **Tree/Graph** (High) / Heap/Trie (Mid) → Interval/DP (Low-Mid).
  **The plan's order matches this almost exactly** (Days 1-5 → 6-10 → 11-12). Its mocks on Days 5/7/10/13/14 also give the "breadth" pass. Good.
- **NeetCode 150**: plan covers **85/150**. By pattern: Arrays 8/9, Two Pointers 5/5, Sliding Window 5/6, Stack 3/7, Binary Search 5/7,
  Linked List 10/11, Trees 11/15, **Tries 0/3**, Heap 6/7, Backtracking 4/9, Graphs 10/13, Adv. Graphs 2/6, 1-D DP 5/12, 2-D DP 2/11,
  **Greedy 3/8**, Intervals 4/6, Math 2/8, Bit 0/7.
- **Patterns the plan lacks or under-trains:**
  1. **Monotonic deque** (239, 1438). Shows up in Microsoft/NVIDIA/Faire/Uber lists and recent Uber reports. Not in PATTERNS.md's list.
  2. **Trie basics** (208). Zero trie problems now, yet 1268 (Amazon pack, DoorDash #4) and autocomplete-style questions (Pinterest 642) recur.
  3. **Greedy as its own pattern** (3/8 NC). This matters most for the **Amazon OA**, whose 2026 items are greedy + sort + heap stories. The plan
     has no greedy day. 767, 3413 and 621 in the Amazon pack partly cover it.
  4. **"Time-window counters / rate limiters / hit counters"** (933/362, 359, 981). Appear across Databricks, Uber, Google, PayPal, Lyft
     reports. 981 is in the plan. A hit counter is a 15-minute add.
- Plan's deliberate exclusions (segment trees, KMP, bitmask DP...) are **supported**: none of those appear in recent intern-level items.
  Bit manipulation shows up only as Easy one-offs.

---

### 6. JavaScript-specific findings

- **LeetCode** preloads `@datastructures-js/priority-queue` globally. NeetCode's JS solutions call `new MinPriorityQueue()` with no import
  ([0703](https://github.com/neetcode-gh/leetcode/blob/main/javascript/0703-kth-largest-element-in-a-stream.js),
  [0743](https://github.com/neetcode-gh/leetcode/blob/main/javascript/0743-network-delay-time.js)). **Gotcha (medium confidence):** those
  solutions use the **v5 API** (`enqueue(x, priority)`, `dequeue().element`). The library is now **v6.3.5 (2025-10)**, where
  `dequeue()` returns the value itself and priority comes from a comparator/callback. Copying older repo solutions can break silently.
  This supports the plan's "use YOUR heap" rule. Official LeetCode/CodeSignal help pages block automated fetches (HTTP 403), so the
  exact preinstalled version was not verified.
- **CodeSignal / HackerRank / Codility**: no GitHub evidence that any PQ library is preloaded. The JS_SURVIVAL_KIT claim stands (medium confidence).
- **ICF practice repos are Python-only** (LibreSignal, memindemir06, PaulLockett: pytest/unittest). The level specs (`level1.md`... `level4.md`)
  are language-neutral, so read the spec and write JS against your own tests. Or use the plan's JS P2, which already mirrors the in-memory DB mock.
- **NeetCode repo has JS solutions for all 150 problems.** That's a good post-attempt reference in your interview language.
- Shopify reported a "**Ruby only, ~10 min**" intern OA item (2025-08, single report, low confidence). If the invite says Ruby, spend 30 min on Ruby syntax.

---

### 7. Recommended changes (ranked by impact; total volume stays about the same)

Each core ADD is paired with a CUT/demotion. Net: core count unchanged, stretch unchanged, packs +5 problems.

| # | Type | Change | Where | Evidence |
|---|---|---|---|---|
| 1 | **SWAP** | Amazon pack: **819 Most Common Word → 3413 Maximum Coins From K Consecutive Bags** (M; sort + prefix sum + sliding window) | COMPANY_INTEL Amazon pack | Amazon 3-month **#2 (93.1)** and in the 30-day list. Reported as an Amazon OA question 2026-10. 819 is 2019-20 lore, absent from recent lists. High. |
| 2 | **SWAP** | Amazon pack re-solve: **937 → 767 Reorganize String** (heap-greedy). Note in the pack that the 2026 Amazon OA = story problems with tie-break rules (heap + sort + greedy). | COMPANY_INTEL Amazon pack + Summary row | 767 is Amazon-distinctive (6 mo) and in the Amazon 3-month top-30. 2026 intern OA items are heap/greedy simulations. High-medium. |
| 3 | **SWAP** | Day 2 core: **937 Reorder Data in Log Files → 26 Remove Duplicates from Sorted Array** (E). Keep the custom-comparator lesson via 692 (Day 8) and 3413. | ROADMAP Day 2 | 26 is in the Google/Microsoft/Meta 3-month top-30 and OA reports 2026-08 (Microsoft, Meta, NVIDIA). 937 is in no target top list. High. |
| 4 | **SWAP (promote)** | Day 4: **42 Trapping Rain Water stretch → core**; 704 Binary Search becomes a 5-min untimed warm-up (not counted) | ROADMAP Day 4 | 42 is in 5 targets' top lists (Amazon #4 at 79.8, Google, Microsoft, Meta, NVIDIA) + Grind 75. High. |
| 5 | **SWAP (promote)** | Day 5: **2 Add Two Numbers stretch → core**; 143 Reorder List → stretch | ROADMAP Day 5 | 2 is in the Amazon/Google/Microsoft/Meta top-30s (69-72). 143 is in none. High (data); medium (interpretation, popularity floor). |
| 6 | **SWAP** | Day 12 core: **46 Permutations → 17 Letter Combinations of a Phone Number** (same backtracking template). 46 moves to stretch, replacing 39. | ROADMAP Day 12 | 17 is in 4 target top lists (Google, Microsoft, Lyft, Pinterest) + Grind 75. 46 and 39 are in none. High. |
| 7 | **SWAP** | Day 12 core: **62 Unique Paths → 53 Maximum Subarray** (Kadane, from the Banks pack). 62 moves to stretch, replacing 1143. | ROADMAP Day 12 | 53 is in the Amazon/Google/Microsoft top-30s and an Amazon OA report 2026-10. 62 and 1143 are in no top list. Medium-high. |
| 8 | **SWAP** | Day 2 stretch: **151 → 5 Longest Palindromic Substring** (expand-around-center). 151 stays in the Microsoft pack. | ROADMAP Day 2 | The strongest missing problem: big-4 top-30 in **both** repos, Grind 75, NC150, seanprashad. High. |
| 9 | **SWAP** | Day 10 core: **684 Redundant Connection → 208 Implement Trie**. Union-find stays drilled via 547. Update the "NOT studying" line to "tries beyond insert/search/startsWith". | ROADMAP Day 10 | Trie: Grind 75 wk 4, NC150 (0/3 now), Lyft list, underpins 1268 (Amazon pack, DoorDash #4). 684 is in no top list. Medium-high. |
| 10 | **SWAP** | Day 4 stretch: **153 → 239 Sliding Window Maximum** (monotonic deque). Add a 5-line deque note to PATTERNS §5. | ROADMAP Day 4 | 239 is in the Microsoft/NVIDIA/Faire top lists and 6 targets in seanprashad. It's a new pattern. 153 is in no top list. Medium. |
| 11 | **CHANGE** | P2 in-memory DB: time it as **one 90-min sitting, all 4 levels, target L1-L3 clean** (the real ICA). Add a **banking-system ICF mock** to the Practical pack (spec from LibreSignal `Questions/bank_system/level1-4.md`, written in JS), with **2043 Simple Bank System** as its 15-min L1 warm-up. | ROADMAP Day 12 + COMPANY_INTEL Practical pack | ICA = 1 problem / 4 levels / 90 min, L3 = TTL, L4 = history/backup/merge. Banking is "the canonical ICF problem". Instacart banking 2026-07. 2043 is in the Stripe + Instacart lists. High. |
| 12 | **CHANGE** | COMPANY_INTEL rows: **Instacart** → "CodeSignal **ICA** (multi-level: banking / worker-payroll / task-manager) + AI-pairing full-stack assessment (2026)". **Intuit** → add "CodeSignal in-memory DB (ICA) 2026". **Amazon** → "debugging part may now be an AI-assisted repo bug-fix (2026 reports)". Point Instacart at the Practical pack instead of the Meta pack. | COMPANY_INTEL table + packs | TrueInterview + perixtar items (§4). Medium. |
| 13 | **ADD** | Practical pack: **874 Walking Robot Simulation** (Shopify robot/Mars-rover command simulation) | COMPANY_INTEL Practical pack | Shopify LC list #1. "Mars Rover Robot Controller" 2026-10. Intern "Simulate a Robot Following Commands on a Grid" 2026-06. Three sources. Medium-high. |
| 14 | **SWAP + ADD** | Marketplace pack: **480 Sliding Window Median → 1438 Longest Continuous Subarray With Abs Diff ≤ Limit** (reuses the 239 deque). **Add 977 Squares of a Sorted Array** (Uber, Instacart) and **933 Number of Recent Calls** (free twin of Databricks #1, 362 Hit Counter). | COMPANY_INTEL Marketplace pack | 480 has no Lyft data support. 1438 is in Uber's 6-month list + an Uber report 2026-10. 977 is reported 2026-11 at Google/Uber/Instacart. Databricks "Rolling Hit Counter" 2026-11. Medium. |
| 15 | **SWAP** | Day 9 core: **417 Pacific Atlantic → 827 Making A Large Island** (H, but it is "695 + one more pass"). Move 417 to maintenance. | ROADMAP Day 9 | 827 is in the Uber + DoorDash top lists and OA reports 2026-07 (Meta, Uber). 417 has no company signal. Medium. |

**KEEP (validated by data; don't touch):** 1 Two Sum, 3, 20, 49, 56 (5 lists), 121, 128, **146 LRU (5 lists + Amazon "LRU Cache for
Query Results" 2026-11)**, 200, 207, 238, 347, 560, **875 Koko (4 lists)**, **981 Time-Based KV (Lyft, Databricks, Instacart + Uber AI-coding)**,
994, 1091 (Meta report 2026-09, Databricks), Meeting Rooms II (Amazon/Google/Meta/Uber OA reports 2026-10), 234 + 206 (NVIDIA/Microsoft
reports), 1249 (Meta), 1268 (Amazon pack; DoorDash #4), 1834 (DoorDash), **P1 Dasher payout (3 DoorDash reports 2025-2026)**.

**Not recommended despite frequency:** 4 Median of Two Sorted Arrays, 9 Palindrome Number, 14, 28 (popularity noise). Pinterest's
Hard-heavy list (332, 465, 282, 815). Uber's Premium items (305, 1101, 1429).

**Optional, if time allows after Day 14 (maintenance):** one 45-min **AI-assisted repo bug-fix drill** (clone any small Node/Express
repo, plant 3 bugs, fix them with an assistant while narrating). Amazon OA (intern), DoorDash, Stripe, Instacart and Shopify all show
this format in 2026. Keep the no-AI rule for Days 0-14.

---

### 8. Sources

Frequency data
- https://github.com/liquidslr/leetcode-company-wise-problems (CSV paths `<Company>/2. Three Months.csv`, `3. Six Months.csv`, `5. All.csv`, e.g. https://raw.githubusercontent.com/liquidslr/leetcode-company-wise-problems/HEAD/Amazon/2.%20Three%20Months.csv)
- https://github.com/snehasishroy/leetcode-companywise-interview-questions (e.g. https://raw.githubusercontent.com/snehasishroy/leetcode-companywise-interview-questions/HEAD/meta/six-months.csv)
- https://github.com/seanprashad/leetcode-patterns (https://raw.githubusercontent.com/seanprashad/leetcode-patterns/HEAD/src/data/questions.json)
- https://github.com/krishnadey30/LeetCode-Questions-CompanyWise (stale, not mined)
- https://github.com/hxu296/leetcode-company-wise-problems-2022 (stale, not mined)

OA / interview question banks
- https://github.com/perixtar/Tech-OA-Interview-Questions (`formats/coding.md`, `coding-page-2.md`, `coding-page-3.md`, `ai-coding.md`, `low-level-design.md`)
- https://github.com/kevin-2023-code/Tech-OA-Questions (`data/questions.csv`)
- https://github.com/kevin-2023-code/Tech-Interview-Questions (README "AI coding rounds")
- https://github.com/abhinavroy23/Amazon-OA-Questions (2020-era)
- https://github.com/swolecoder/Amazon-Online-Assessment-Questions-LeetCode (2020-era)
- Low-trust SEO repos, cited only for quoted official facts: https://github.com/tccpaamr/amazon-oa-questions , https://github.com/iiew544/codesignal-gca-scoring , https://github.com/hwxxm973/codesignal-gca-prep

CodeSignal ICA / ICF
- https://github.com/memindemir06/codesignal-icf-practice (docs/01-test-format.md, which cites https://support.codesignal.com/hc/en-us/articles/19116922232983-What-are-the-Industry-Coding-Assessment-ICA-rules and https://codesignal.com/resource/industry-coding-framework/ . Both official pages returned HTTP 403 to automated fetch.)
- https://github.com/EricZheng0404/LibreSignal
- https://github.com/PaulLockett/CodeSignal_Practice_Industry_Coding_Framework
- https://github.com/spartypkp/open-gauntlet
- https://github.com/SrZhang4160/codesignal-icf-practice
- https://github.com/ItsEricSun/codesignal-industry-coding-practice
- https://github.com/HuangZiheng-o-O/CodeSignal_Practice_Industry_Coding

Study plans
- https://github.com/yangshun/tech-interview-handbook (apps/website/contents/coding-interview-study-plan.md, apps/website/contents/_components/QuestionGroups.json)
- https://github.com/neetcode-gh/leetcode (.problemSiteData.json, javascript/)
- https://github.com/jwasham/coding-interview-university (not mined: long-horizon CS curriculum, not a 2-week plan)
- https://github.com/ashishps1/awesome-leetcode-resources (not mined: link list)

JS / internships
- https://github.com/datastructures-js/priority-queue (v6.3.5, 2025-10-13)
- https://github.com/SimplifyJobs/Summer2027-Internships
- https://github.com/vanshb03/Summer2027-Internships
- Official LeetCode environment page (403 to automated fetch): https://support.leetcode.com/hc/en-us/articles/360011833974-What-are-the-environments-for-the-programming-languages
