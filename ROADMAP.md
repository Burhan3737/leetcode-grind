# The 14-day roadmap

> **This is an optional 14-day order, not the main path.** The main way to practise is the app's **Problems** tab and its
> review queue. Use this page only if you want a day-by-day sequence to follow.

**Day 0 = tonight (Wed Dec 2). Day 1 = Thu Dec 3. Day 14 = Wed Dec 16.**

> **Updated Dec 2 after the GitHub research** ([RESEARCH.md](RESEARCH.md)): 11 swaps backed by LeetCode company-frequency data
> (Oct 2026) and dated 2026 OA reports. Total volume unchanged.
If you start on a different day, change `start` in `tools/config.json`. The tools count days from it.

Every day follows the same loop (details in [README.md](README.md#the-daily-loop)):
`review queue` → `learn the pattern` → `core problems` → `stretch` → `log + insights`.

- **Core** = must do. If a day goes badly, do only the core and the review queue. That is the minimum day.
- **Stretch** = do it if you finished the core with time left. Skip it without guilt.
- **Bold** company names = companies in your target list that have publicly reported this topic or exact problem
  (sources in [COMPANY_INTEL.md](COMPANY_INTEL.md)).
- ~75 core problems + ~25 stretch. That is deliberate. 75 problems you *own* beat 300 you've seen once.

> **OA invite arrives early?** Don't panic and don't jump ahead. Follow
> [INTERVIEW_PLAYBOOK.md → "An OA invite just landed"](INTERVIEW_PLAYBOOK.md#an-oa-invite-just-landed).

---

## Phase 1: Foundations that every OA tests (Days 0-5)

Arrays, hashing, strings, two pointers, sliding window, stacks, binary search and linked lists cover about
**60-70% of OA questions** at every company on your list. If an OA lands on Day 4, you can already pass these.

### Day 0 (tonight, ~1.5 h): Setup + first blood
- [ ] Read [README.md](README.md) fully (15 min). Skim [JS_SURVIVAL_KIT.md](JS_SURVIVAL_KIT.md) (10 min). Considering Python? Read the comparison at the top of [PYTHON_SURVIVAL_KIT.md](PYTHON_SURVIVAL_KIT.md).
- [ ] Turn **off** Copilot / AI autocomplete in VS Code for this folder (see README "Rules").
- [ ] LeetCode account ready, language set to **JavaScript** (or **Python3** if you chose the Python track).
- [ ] Run `node toolkit/ds.test.js` (Python track: `python toolkit/test_ds.py`). You should see "all tests passed".
- [ ] Core: [1. Two Sum](https://leetcode.com/problems/two-sum/), [217. Contains Duplicate](https://leetcode.com/problems/contains-duplicate/), [242. Valid Anagram](https://leetcode.com/problems/valid-anagram/)
- [ ] Log all three with `node tools/log.js ...`, then run `node tools/review.js`. The system is live.

### Day 1 (Thu Dec 3): Arrays & Hashing
Learn: [PATTERNS.md §1 Hashing / frequency map](PATTERNS.md#1-hashing--frequency-map)
- Core
  - [ ] [49. Group Anagrams](https://leetcode.com/problems/group-anagrams/) (M) **Amazon**
  - [ ] [347. Top K Frequent Elements](https://leetcode.com/problems/top-k-frequent-elements/) (M) (solve with bucket sort, no heap yet)
  - [ ] [238. Product of Array Except Self](https://leetcode.com/problems/product-of-array-except-self/) (M)
  - [ ] [128. Longest Consecutive Sequence](https://leetcode.com/problems/longest-consecutive-sequence/) (M) **Google**
  - [ ] [383. Ransom Note](https://leetcode.com/problems/ransom-note/) (E) (warm-up, Codility style)
  - [ ] [205. Isomorphic Strings](https://leetcode.com/problems/isomorphic-strings/) (E)
- Stretch
  - [ ] [36. Valid Sudoku](https://leetcode.com/problems/valid-sudoku/) (M) (hashing over a matrix)
  - [ ] [41. First Missing Positive](https://leetcode.com/problems/first-missing-positive/) (H) (Codility's "MissingInteger" in hard mode. **Scotiabank / RBC** use Codility)
  - [ ] [136. Single Number](https://leetcode.com/problems/single-number/) (E) (5 minutes: the XOR trick, [§24](PATTERNS.md#24-bit-tricks-xor-and-n--n---1). **Meta**)

### Day 2 (Fri Dec 4): Two Pointers + String manipulation
Learn: [§2 Two pointers](PATTERNS.md#2-two-pointers), [JS_SURVIVAL_KIT strings + sorting](JS_SURVIVAL_KIT.md)
- Core
  - [ ] [125. Valid Palindrome](https://leetcode.com/problems/valid-palindrome/) (E)
  - [ ] [167. Two Sum II](https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/) (M)
  - [ ] [15. 3Sum](https://leetcode.com/problems/3sum/) (M) (skipping duplicates is the whole lesson)
  - [ ] [11. Container With Most Water](https://leetcode.com/problems/container-with-most-water/) (M)
  - [ ] [443. String Compression](https://leetcode.com/problems/string-compression/) (M) (in-place string work, OA favourite)
  - [ ] [26. Remove Duplicates from Sorted Array](https://leetcode.com/problems/remove-duplicates-from-sorted-array/) (E) **Google, Microsoft, Meta** (in-place read/write pointers; reported in 2026 OAs at Microsoft, Meta, NVIDIA)
- Stretch
  - [ ] [680. Valid Palindrome II](https://leetcode.com/problems/valid-palindrome-ii/) (E) **Meta**
  - [ ] [5. Longest Palindromic Substring](https://leetcode.com/problems/longest-palindromic-substring/) (M) **Amazon, Google, Microsoft, Meta** (expand around center; in all four big-tech top-30 lists)

### Day 3 (Sat Dec 5): Sliding Window + Prefix Sum
Learn: [§3 Sliding window](PATTERNS.md#3-sliding-window), [§4 Prefix sum + hashmap](PATTERNS.md#4-prefix-sum--hashmap)
- Core
  - [ ] [121. Best Time to Buy and Sell Stock](https://leetcode.com/problems/best-time-to-buy-and-sell-stock/) (E)
  - [ ] [3. Longest Substring Without Repeating Characters](https://leetcode.com/problems/longest-substring-without-repeating-characters/) (M)
  - [ ] [424. Longest Repeating Character Replacement](https://leetcode.com/problems/longest-repeating-character-replacement/) (M)
  - [ ] [567. Permutation in String](https://leetcode.com/problems/permutation-in-string/) (M)
  - [ ] [209. Minimum Size Subarray Sum](https://leetcode.com/problems/minimum-size-subarray-sum/) (M)
  - [ ] [560. Subarray Sum Equals K](https://leetcode.com/problems/subarray-sum-equals-k/) (M) (prefix sum + map. Shows up everywhere)
- Stretch
  - [ ] [1004. Max Consecutive Ones III](https://leetcode.com/problems/max-consecutive-ones-iii/) (M)
  - [ ] [76. Minimum Window Substring](https://leetcode.com/problems/minimum-window-substring/) (H) (the boss of this pattern)

### Day 4 (Sun Dec 6): Stack + Binary Search
Learn: [§5 Stack / monotonic stack](PATTERNS.md#5-stack--monotonic-stack), [§6 Binary search](PATTERNS.md#6-binary-search)
- Core
  - [ ] [20. Valid Parentheses](https://leetcode.com/problems/valid-parentheses/) (E)
  - [ ] [155. Min Stack](https://leetcode.com/problems/min-stack/) (M)
  - [ ] [739. Daily Temperatures](https://leetcode.com/problems/daily-temperatures/) (M) (monotonic stack template)
  - [ ] [704. Binary Search](https://leetcode.com/problems/binary-search/) (E) (5-minute warm-up: type the template perfectly, once)
  - [ ] [33. Search in Rotated Sorted Array](https://leetcode.com/problems/search-in-rotated-sorted-array/) (M) **Microsoft**
  - [ ] [875. Koko Eating Bananas](https://leetcode.com/problems/koko-eating-bananas/) (M) (binary search on the *answer*)
  - [ ] [42. Trapping Rain Water](https://leetcode.com/problems/trapping-rain-water/) (H) **Amazon, Google, Microsoft, Meta, NVIDIA, Intuit** (Amazon's #4 problem this quarter. Two pointers or monotonic stack. Do it last; a red here is fine.)
- Stretch
  - [ ] [735. Asteroid Collision](https://leetcode.com/problems/asteroid-collision/) (M) **Amazon**
  - [ ] [239. Sliding Window Maximum](https://leetcode.com/problems/sliding-window-maximum/) (H) **Microsoft, NVIDIA, Faire** (monotonic *deque*, see PATTERNS §5)

### Day 5 (Mon Dec 7): Linked Lists + MINI-MOCK #1
Learn: [§7 Linked list](PATTERNS.md#7-linked-list) (dummy node, fast/slow, reverse)
- Core
  - [ ] [206. Reverse Linked List](https://leetcode.com/problems/reverse-linked-list/) (E) **Microsoft, DoorDash** (do iterative AND recursive)
  - [ ] [21. Merge Two Sorted Lists](https://leetcode.com/problems/merge-two-sorted-lists/) (E)
  - [ ] [141. Linked List Cycle](https://leetcode.com/problems/linked-list-cycle/) (E)
  - [ ] [234. Palindrome Linked List](https://leetcode.com/problems/palindrome-linked-list/) (E) **NVIDIA** (must do O(1) space)
  - [ ] [19. Remove Nth Node From End](https://leetcode.com/problems/remove-nth-node-from-end-of-list/) (M)
  - [ ] [2. Add Two Numbers](https://leetcode.com/problems/add-two-numbers/) (M) **Amazon, Google, Microsoft, Meta** (dummy head + carry)
- Stretch: [143. Reorder List](https://leetcode.com/problems/reorder-list/) (M), [138. Copy List with Random Pointer](https://leetcode.com/problems/copy-list-with-random-pointer/) (M) **Amazon, Microsoft**
- [ ] **MINI-MOCK #1 (45 min, timer, no hints, plain editor):** [1679. Max Number of K-Sum Pairs](https://leetcode.com/problems/max-number-of-k-sum-pairs/) + [1456. Maximum Number of Vowels in a Substring of Given Length](https://leetcode.com/problems/maximum-number-of-vowels-in-a-substring-of-given-length/). Log each honestly.

---

## Phase 2: The interview core (Days 6-10)

Trees, heaps, intervals and graphs are what separate "passed the OA" from "passed the live round". **Google,
Uber, Pinterest and Amazon** lean on graphs/BFS and heaps. **Databricks** asks tree-ancestor problems.

**From Day 6 on, add the TALK-ALOUD REP** (README explains it): one problem a day solved out loud, in a plain
editor (no autocomplete, no running) for the first pass, recorded on your phone. This trains the live round.

### Day 6 (Tue Dec 8): Trees I: DFS / recursion
Learn: [§8 Tree DFS](PATTERNS.md#8-tree-dfs-recursion) (the "what does my child return to me?" question)
- Core
  - [ ] [104. Maximum Depth of Binary Tree](https://leetcode.com/problems/maximum-depth-of-binary-tree/) (E)
  - [ ] [226. Invert Binary Tree](https://leetcode.com/problems/invert-binary-tree/) (E)
  - [ ] [100. Same Tree](https://leetcode.com/problems/same-tree/) (E)
  - [ ] [543. Diameter of Binary Tree](https://leetcode.com/problems/diameter-of-binary-tree/) (E) (return one thing, track another: key trick)
  - [ ] [110. Balanced Binary Tree](https://leetcode.com/problems/balanced-binary-tree/) (E)
  - [ ] [112. Path Sum](https://leetcode.com/problems/path-sum/) (E)
  - [ ] [236. Lowest Common Ancestor of a Binary Tree](https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/) (M) **Databricks, Meta**
- Stretch: [113. Path Sum II](https://leetcode.com/problems/path-sum-ii/) (M), [572. Subtree of Another Tree](https://leetcode.com/problems/subtree-of-another-tree/) (E)
- [ ] Talk-aloud rep: 543 again, out loud, recorded.

### Day 7 (Wed Dec 9): Trees II: BFS + BST + FULL MOCK OA #1
Learn: [§9 Tree BFS](PATTERNS.md#9-tree-bfs-level-order), [§10 BST](PATTERNS.md#10-bst)
- Core
  - [ ] [102. Binary Tree Level Order Traversal](https://leetcode.com/problems/binary-tree-level-order-traversal/) (M)
  - [ ] [199. Binary Tree Right Side View](https://leetcode.com/problems/binary-tree-right-side-view/) (M)
  - [ ] [98. Validate Binary Search Tree](https://leetcode.com/problems/validate-binary-search-tree/) (M)
  - [ ] [230. Kth Smallest Element in a BST](https://leetcode.com/problems/kth-smallest-element-in-a-bst/) (M)
  - [ ] [235. LCA of a BST](https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/) (M)
- [ ] **FULL MOCK OA #1 (70 min, CodeSignal format):** LeetCode → Contest → pick any *Weekly Contest* from 2025 →
  "Virtual Contest". Do it with a **70-minute** timer (not 90): that's the CodeSignal GCA format used by **Uber,
  Databricks, Pinterest, Meta, Instacart, DoorDash**. Follow the OA playbook. Afterwards, log every problem (R if unsolved).
- Talk-aloud rep: 98, out loud.

### Day 8 (Thu Dec 10): Heaps / Top-K + Intervals
Learn: [§11 Heap](PATTERNS.md#11-heap--top-k) (**type `Heap` from memory before starting. Time yourself. Target < 5 min**), [§12 Intervals](PATTERNS.md#12-intervals), [§23 Line sweep](PATTERNS.md#23-line-sweep--difference-array)
- Core
  - [ ] [1046. Last Stone Weight](https://leetcode.com/problems/last-stone-weight/) (E) (use YOUR heap, not LeetCode's)
  - [ ] [215. Kth Largest Element in an Array](https://leetcode.com/problems/kth-largest-element-in-an-array/) (M)
  - [ ] [973. K Closest Points to Origin](https://leetcode.com/problems/k-closest-points-to-origin/) (M) **DoorDash** ("K nearest restaurants", reported 2026), **Amazon**
  - [ ] [692. Top K Frequent Words](https://leetcode.com/problems/top-k-frequent-words/) (M) **Amazon** (tie-break comparator)
  - [ ] [56. Merge Intervals](https://leetcode.com/problems/merge-intervals/) (M) **Amazon, Google, Uber, Meta**
  - [ ] [57. Insert Interval](https://leetcode.com/problems/insert-interval/) (M)
  - [ ] Meeting Rooms II: free version at [neetcode.io/problems/meeting-schedule-ii](https://neetcode.io/problems/meeting-schedule-ii) (LC 253 is premium) (M) (the "how many at once" sweep)
- Stretch: [435. Non-overlapping Intervals](https://leetcode.com/problems/non-overlapping-intervals/) (M), [621. Task Scheduler](https://leetcode.com/problems/task-scheduler/) (M), [295. Find Median from Data Stream](https://leetcode.com/problems/find-median-from-data-stream/) (H) **Lyft** (one Glassdoor report of a sliding-window median), [1094. Car Pooling](https://leetcode.com/problems/car-pooling/) (M) **Lyft** (#8 on Lyft's list, §23 sweep)
- Talk-aloud rep: 973, out loud.

### Day 9 (Fri Dec 11): Graphs I: grids, BFS, DFS
Learn: [§13 Graph BFS/DFS](PATTERNS.md#13-graphs-bfs--dfs-grids-and-adjacency-lists) (visited set, head-pointer queue, `DIRS`)
- Core
  - [ ] [200. Number of Islands](https://leetcode.com/problems/number-of-islands/) (M) **Amazon, Google, Uber** (do DFS *and* BFS)
  - [ ] [695. Max Area of Island](https://leetcode.com/problems/max-area-of-island/) (M)
  - [ ] [994. Rotting Oranges](https://leetcode.com/problems/rotting-oranges/) (M) **Amazon** (multi-source BFS)
  - [ ] [133. Clone Graph](https://leetcode.com/problems/clone-graph/) (M)
  - [ ] [1091. Shortest Path in Binary Matrix](https://leetcode.com/problems/shortest-path-in-binary-matrix/) (M) **Uber** (BFS = shortest path when edges are equal)
  - [ ] [827. Making A Large Island](https://leetcode.com/problems/making-a-large-island/) (H) **Uber, DoorDash, Meta** (it's 695 plus one more pass: label islands, then try each 0. Reported in 2026 OAs.)
- Stretch: [130. Surrounded Regions](https://leetcode.com/problems/surrounded-regions/) (M), [79. Word Search](https://leetcode.com/problems/word-search/) (M), [417. Pacific Atlantic Water Flow](https://leetcode.com/problems/pacific-atlantic-water-flow/) (M)
- Talk-aloud rep: 994, out loud.

### Day 10 (Sat Dec 12): Graphs II: topo sort, union-find, Dijkstra, trie + MOCK #2
Learn: [§14 Topological sort](PATTERNS.md#14-topological-sort), [§15 Union-find](PATTERNS.md#15-union-find), [§16 Dijkstra](PATTERNS.md#16-dijkstra), [§21 Trie](PATTERNS.md#21-trie-prefix-tree)
- Core
  - [ ] [207. Course Schedule](https://leetcode.com/problems/course-schedule/) (M) **Google** (topological sort)
  - [ ] [210. Course Schedule II](https://leetcode.com/problems/course-schedule-ii/) (M)
  - [ ] [547. Number of Provinces](https://leetcode.com/problems/number-of-provinces/) (M) (union-find from memory)
  - [ ] [743. Network Delay Time](https://leetcode.com/problems/network-delay-time/) (M) **NVIDIA, Uber, Lyft, DoorDash** (Dijkstra with YOUR heap)
  - [ ] [208. Implement Trie (Prefix Tree)](https://leetcode.com/problems/implement-trie-prefix-tree/) (M) **Lyft** (the base of autocomplete questions like Amazon's 1268. The plan had zero tries before.)
- Stretch: [684. Redundant Connection](https://leetcode.com/problems/redundant-connection/) (M), [787. Cheapest Flights Within K Stops](https://leetcode.com/problems/cheapest-flights-within-k-stops/) (M), [127. Word Ladder](https://leetcode.com/problems/word-ladder/) (H)
- [ ] **MOCK #2 (70 min):** another virtual Weekly Contest, 70-minute cap. Compare score with Mock #1.

---

## Phase 3: Practical rounds, DP, and company targeting (Days 11-14)

### Day 11 (Sun Dec 13): Design / OOP / simulation ("build it, then extend it")
**Why:** **Shopify** (Craft round, CoderPad), **Stripe** (practical multi-part, "parse then extend"), **Wealthsimple**
(OOP modelling), **Faire** (in-memory file system, text justification), **Microsoft** (LRU, O(1) setAll dictionary),
**DoorDash** (Dasher payout calculator, HackerRank 2025). These rounds reward clean, extensible code over clever tricks.
Learn: [§17 Design / OOP](PATTERNS.md#17-design--oop-build-then-extend), [§18 Matrix simulation](PATTERNS.md#18-matrix-simulation)
- Core
  - [ ] [146. LRU Cache](https://leetcode.com/problems/lru-cache/) (M) **Microsoft**, top-asked design question everywhere. Do it with JS `Map` (insertion order), then explain the doubly-linked-list version out loud.
  - [ ] [380. Insert Delete GetRandom O(1)](https://leetcode.com/problems/insert-delete-getrandom-o1/) (M)
  - [ ] [981. Time Based Key-Value Store](https://leetcode.com/problems/time-based-key-value-store/) (M)
  - [ ] **SetAll dictionary** (**Microsoft**, reported): design a map with `set(k,v)`, `get(k)`, `setAll(v)`, all O(1). Write it in `solutions/setall.js` with your own tests. (Hint: timestamps.)
  - [ ] [54. Spiral Matrix](https://leetcode.com/problems/spiral-matrix/) (M) (matrix simulation, **Databricks**)
  - [ ] [48. Rotate Image](https://leetcode.com/problems/rotate-image/) (M)
  - [ ] **Practical P1: Dasher payout** ([practicals/p1-dasher-payout](practicals/p1-dasher-payout/README.md)), Levels 1-2, 45 min.
- Stretch: [289. Game of Life](https://leetcode.com/problems/game-of-life/) (M), [68. Text Justification](https://leetcode.com/problems/text-justification/) (H) **Faire**, P1 Levels 3-4

### Day 12 (Mon Dec 14): 1-D DP + Backtracking (the light version)
**Why only light:** DP shows up mostly at **Google** and **Pinterest**, and rarely at intern level elsewhere. We learn
the 4 core shapes and stop. Backtracking appears less in intern OAs, but Subsets/Permutations are the templates.
Learn: [§19 DP](PATTERNS.md#19-dynamic-programming-1-d-first), [§20 Backtracking](PATTERNS.md#20-backtracking)
- Core
  - [ ] [70. Climbing Stairs](https://leetcode.com/problems/climbing-stairs/) (E) (write recursion → memo → table. All three.)
  - [ ] [198. House Robber](https://leetcode.com/problems/house-robber/) (M)
  - [ ] [322. Coin Change](https://leetcode.com/problems/coin-change/) (M)
  - [ ] [139. Word Break](https://leetcode.com/problems/word-break/) (M) **Amazon**
  - [ ] [53. Maximum Subarray](https://leetcode.com/problems/maximum-subarray/) (M) **Amazon, Google, Microsoft** (Kadane: "extend or restart". Reported in a 2026 Amazon OA.)
  - [ ] [78. Subsets](https://leetcode.com/problems/subsets/) (M)
  - [ ] [17. Letter Combinations of a Phone Number](https://leetcode.com/problems/letter-combinations-of-a-phone-number/) (M) **Google, Microsoft, Lyft, Pinterest** (same backtracking template as 78)
- Stretch: [300. Longest Increasing Subsequence](https://leetcode.com/problems/longest-increasing-subsequence/) (M), [46. Permutations](https://leetcode.com/problems/permutations/) (M), [62. Unique Paths](https://leetcode.com/problems/unique-paths/) (M)
- [ ] **Practical P2: In-memory database** ([practicals/p2-inmemory-db](practicals/p2-inmemory-db/README.md)): **one 90-minute sitting, all 4 levels.**
  That's the real format of CodeSignal's multi-level "industry" assessment (1 problem, 4 levels, 90 min). Levels 1-3 clean plus a partial Level 4 is a strong score.

### Day 13 (Tue Dec 15): Company pack + MOCK #3 (live-interview style)
Open [COMPANY_INTEL.md](COMPANY_INTEL.md). Pick the **company pack** for the company whose OA or interview is next.
If nothing is scheduled yet, do the **Amazon** pack (the most likely OA in your pipeline) + half of the **Practical** pack.
- [ ] Company pack: 5-6 problems (listed in COMPANY_INTEL.md). For **Instacart / Intuit**, the pack is the 90-minute
    [P3 banking system](practicals/p3-banking-system/README.md) / P2, because both now use CodeSignal's multi-level format.
- [ ] **MOCK #3 (45 min, live style):** a friend, a peer-mock site, or yourself recorded on video. One unseen medium from
  the company pack. Run the full [45-minute live script](INTERVIEW_PLAYBOOK.md#the-45-minute-live-round-script):
  clarify → brute force → optimise → code → test by hand → complexity. Watch the recording back. Note 3 fixes.
- [ ] Re-solve every problem currently **R** in `node tools/review.js`.

### Day 14 (Wed Dec 16): Consolidate. Do NOT learn new things.
- [ ] Review queue (all of it). Then re-solve every problem still not **G**, oldest first.
- [ ] Type from memory, timed: `Heap` (< 5 min), BFS on a grid (< 3 min), binary search (< 1 min), union-find (< 3 min).
- [ ] **FINAL MOCK (70 min):** virtual Weekly Contest. Target: Q1 + Q2 + one of Q3/Q4 = a passing OA score for most companies.
- [ ] Re-read [INTERVIEW_PLAYBOOK.md](INTERVIEW_PLAYBOOK.md) + your insight column in `tracker.csv` (your personal cheat sheet).
- [ ] Sleep 8 hours. Fatigue costs more on interview day than one more problem would gain.

---

## After Day 14: maintenance mode (until the last interview)
- Daily: review queue + 2 new problems from the relevant company pack + 1 talk-aloud rep. ~2 hours.
- Every 3 days: one 70-minute virtual contest, OR the 90-minute [P3 banking system](practicals/p3-banking-system/README.md)
  if a multi-level CodeSignal test is likely (Instacart, Intuit).
- Each new invite: run the [OA protocol](INTERVIEW_PLAYBOOK.md#an-oa-invite-just-landed) and switch packs.
- **One AI-assisted drill (45 min), once.** 2026 reports show AI-assisted rounds at Amazon (intern OA: fix bugs in a small repo
  with an AI assistant), DoorDash, Stripe, Instacart and Shopify. Clone any small Node/Express repo, plant 3 bugs (or have
  someone do it), and fix them *with* an assistant while narrating what you check. See
  [the playbook](INTERVIEW_PLAYBOOK.md#ai-allowed-rounds-shopify-ai-optional--ai-required-meta-pilot). Days 0-14 stay AI-free.

## What we are deliberately NOT studying (and why)
Segment trees, Fenwick trees, KMP / string hashing, bitmask DP, interval DP, max-flow, advanced geometry, heavy bit
manipulation, tries beyond insert / search / startsWith. **These are rare in the reported intern processes of the target companies.**
If one shows up as Q4 on a CodeSignal OA, you can still pass by fully solving Q1-Q3, so don't trade core reps for them.
