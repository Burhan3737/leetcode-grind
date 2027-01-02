# Patterns: recognize → template → own it

Interview problems are 25 patterns wearing costumes. Your job is not to memorize 500 problems. It is to read a
problem and say **"this is a sliding window"** within 2 minutes. Each section has:

- **Triggers**: words or constraints in the problem that point to the pattern
- **Worked example**: one real problem, traced step by step in a table, so you can *see* the pattern move.
  Trace it yourself on paper first, then check against the table. (Every table was produced by running the code.)
- **Same pattern, different costume**: other problem statements that are secretly the same pattern. Cover the arrow and
  name the pattern yourself. Each problem number links to its worked solution
- **Solved problems for this pattern** (end of each section): the practice problems for the pattern, plus the costume
  problems, solved the same way as the worked example. They're collapsed, so try the problem first and open it after
- **Template**: JavaScript and Python skeletons. Practise the one for **your** interview language (the app's language
  switch hides the other). Type it from memory on the day you learn it, then again the next morning
- **Traps**: the bugs that cost people OAs

> Constraint → complexity cheat (read the constraints FIRST, they tell you the intended solution):
>
> | n up to | You need | Usually means |
> |---|---|---|
> | 10 | O(n!) | try every order: permutations, backtracking |
> | 20 | O(2ⁿ) | try every subset: backtracking, bitmask |
> | 300 | O(n³) | triple loop: fine in JS, even at 500. In plain Python only with partial inner loops, such as `i < k < j` |
> | 1,000-5,000 | O(n²) | double loop / 2-D DP is fine |
> | 10⁴ | O(n²) | 10⁸ steps: fine in JS, risky in plain Python |
> | 10⁵-10⁶ | O(n log n) or O(n) | sort, heap, binary search, hashing, two pointers, sliding window |
> | 10⁹+ | O(log n) | usually a value (a speed, a capacity), not an array length: binary search on the answer, math |

## Pattern picker: what the problem says → what to try
Read the problem, find the closest line, then jump to the section. If two lines match, the constraints table above decides.

**Not sure which line is closest?** Ask these in order and stop at the first yes. They give a first guess; the table below decides.

1. Must you write your own class that keeps data between calls (a cache, store, bank, counter or feed)? [§17](#17-design--oop-build-then-extend). One classic structure (stack, map, median, range sum, trie) is not this: read on.
2. Is it a linked list or a tree?
   - list: [§7](#7-linked-list) (merging k of them: [§11](#11-heap--top-k))
   - tree: [§8](#8-tree-dfs-recursion); by level or by distance from a node [§9](#9-tree-bfs-level-order); search tree [§10](#10-bst)
3. Must you list every arrangement, subset or combination of a tiny input, or search a grid for a word? [§20](#20-backtracking). Prefix lookups, or many words searched letter by letter: [§21](#21-trie-prefix-tree)
4. Must you move around, turn or update a grid, or follow links between things?
   - rotate, spiral, follow given moves, or rewrite cells by a rule (not by spreading or regions): [§18](#18-matrix-simulation)
   - only right or down, or always uphill: DP, [§19](#19-dynamic-programming-1-d-first) or [§25](#25-dynamic-programming-2-d-grids-and-strings)
   - prerequisites [§14](#14-topological-sort); pairs to group, or one link too many [§15](#15-union-find); cheapest route with unequal costs [§16](#16-dijkstra)
   - otherwise (reach, spread, fewest steps): [§13](#13-graphs-bfs--dfs-grids-and-adjacency-lists)
5. Do you keep needing one particular item?
   - the latest unfinished one (a stack: brackets, nesting, collisions, a calculator), the next bigger or smaller item in the list, or the max of each window: [§5](#5-stack--monotonic-stack)
   - the best of what is left or waiting (k largest, closest or most frequent, running median, next task): [§11](#11-heap--top-k)
6. Is it about stretches?
   - start and end times (meetings, bookings, trips): overlaps [§12](#12-intervals), how many at once [§23](#23-line-sweep--difference-array)
   - a palindrome: [§2](#2-two-pointers)
   - splitting the whole list into several runs is not this question: read on
   - one run of neighbours (its length, sum or count), sums over ranges, or all except each item: largest sum or product with negatives [§19](#19-dynamic-programming-1-d-first); else [§3](#3-sliding-window) if its length is fixed, a longer run only helps or only hurts, or you count runs with exactly k distinct; else (an exact sum, negatives, many range queries, all except each item) [§4](#4-prefix-sum--hashmap)
7. Is it sorted (or is O(log n) asked), done in place, or a number to hunt for?
   - both ends, reversing, rewriting in place, merging sorted data, or a triple or sorted pair with a given sum: [§2](#2-two-pointers)
   - find a value or boundary in sorted data, or O(log n) is asked: [§6](#6-binary-search)
   - the smallest or largest number that works (a speed, capacity or limit), easy to check for one guess but hard to work out directly: [§6](#6-binary-search)
8. Is it about looking things up (seen before, how often, what matches)? [§1](#1-hashing--frequency-map). About the bits, or all numbers but one come in pairs: [§24](#24-bit-tricks-xor-and-n--n---1)
9. A count, minimum, maximum or "can it be done?" over many choices? [§22](#22-greedy-sort-then-take-the-best-option-each-step) only if you can say why the local choice is safe, else [§19](#19-dynamic-programming-1-d-first), or [§25](#25-dynamic-programming-2-d-grids-and-strings) for two strings

| The problem says… | Try | Example |
|---|---|---|
| "find a pair / duplicate / anagram", "seen before", "count occurrences" | [§1 Hashing](#1-hashing--frequency-map) | Two Sum |
| sorted array, "pair that sums to", palindrome, "in place" | [§2 Two pointers](#2-two-pointers) | Two Sum II |
| "longest / shortest substring or subarray such that…" (no negatives) | [§3 Sliding window](#3-sliding-window) | Longest Substring Without Repeating |
| "number of subarrays that sum to k" (negatives allowed), "range sum" | [§4 Prefix sum](#4-prefix-sum--hashmap) | Subarray Sum Equals K |
| "next greater / warmer", brackets, "evaluate expression" | [§5 Stack](#5-stack--monotonic-stack) | Daily Temperatures |
| "max / min of every window of size k" | [§5 Monotonic deque](#5-stack--monotonic-stack) | Sliding Window Maximum |
| sorted input, "minimum speed / capacity / time such that…", n up to 10⁹ | [§6 Binary search](#6-binary-search) | Koko Eating Bananas |
| "minimise the maximum", "maximise the minimum" (split, ship, place) | [§6 Binary search](#6-binary-search) | Split Array Largest Sum |
| linked list, "cycle", "middle", "kth from the end", "reverse" | [§7 Linked list](#7-linked-list) | Reverse Linked List |
| tree: depth, path, balanced, "lowest common ancestor" | [§8 Tree DFS](#8-tree-dfs-recursion) | Diameter of Binary Tree |
| tree: "level by level", "right side view", "minimum depth" | [§9 Tree BFS](#9-tree-bfs-level-order) | Level Order Traversal |
| "binary search tree", "kth smallest", "validate" | [§10 BST](#10-bst) | Validate BST |
| "k largest / closest / most frequent", "merge k sorted", "running median" | [§11 Heap](#11-heap--top-k) | Kth Largest Element |
| meetings, bookings, "merge overlapping" | [§12 Intervals](#12-intervals) | Merge Intervals |
| "how many at the same time", "minimum rooms", "capacity at every point" | [§23 Line sweep](#23-line-sweep--difference-array) | Meeting Rooms II, Car Pooling |
| grid of cells, "islands", "shortest path" with equal steps, "spread / rot" | [§13 Graph BFS/DFS](#13-graphs-bfs--dfs-grids-and-adjacency-lists) | Shortest Path in a Grid |
| "prerequisites", "order of tasks with dependencies" | [§14 Topological sort](#14-topological-sort) | Course Schedule II |
| "connected components", edges arrive one by one, "redundant edge" | [§15 Union-find](#15-union-find) | Redundant Connection |
| shortest path with different non-negative weights | [§16 Dijkstra](#16-dijkstra) | Network Delay Time |
| "design / implement a class", multi-part "now also support…" | [§17 Design](#17-design--oop-build-then-extend) | LRU Cache |
| rotate, spiral, game of life, robot moving on a board | [§18 Matrix simulation](#18-matrix-simulation) | Rotate Image |
| "number of ways", "minimum cost to reach", choices where greedy fails | [§19 DP](#19-dynamic-programming-1-d-first) | Coin Change |
| "two strings": common subsequence, edit distance; grid paths that only go right or down | [§25 2-D DP](#25-dynamic-programming-2-d-grids-and-strings) | Longest Common Subsequence |
| "all subsets / permutations / combinations", n ≤ 20 | [§20 Backtracking](#20-backtracking) | Subsets |
| "prefix", "autocomplete", "starts with", dictionary of words | [§21 Trie](#21-trie-prefix-tree) | Implement Trie |
| "maximise / minimise" with a story: tasks, servers, trucks; sort then pick | [§22 Greedy](#22-greedy-sort-then-take-the-best-option-each-step) | Reorganize String |
| "appears twice except one", "power of two", "count bits", O(1) memory | [§24 Bit tricks](#24-bit-tricks-xor-and-n--n---1) | Single Number |

## 1. Hashing / frequency map
**Triggers:** "find a pair/duplicate", "anagram", "count occurrences", "seen before", "group by", any time brute force is a nested loop looking something up.

**Worked example: [1. Two Sum](https://leetcode.com/problems/two-sum/)**. `nums = [3, 8, 4, 6, 1]`, `target = 10`.

Brute force tries every pair: O(n²). **Key idea:** for each number, the partner you need is `target - x`. Ask a hashmap "have I seen it?" in O(1), *then* store the current number.

| i | x | need = 10 - x | seen (before) | action |
|---|---|---|---|---|
| 0 | 3 | 7 | `{}` | not seen, store 3 → 0 |
| 1 | 8 | 2 | `{3: 0}` | not seen, store 8 → 1 |
| 2 | 4 | 6 | `{3: 0, 8: 1}` | not seen, store 4 → 2 |
| 3 | 6 | 4 | `{3: 0, 8: 1, 4: 2}` | **4 seen at index 2 → return [2, 3]** |

Answer `[2, 3]` after one pass: O(n) time, O(n) space.

**Same pattern, different costume** (say the pattern before reading further):
- "Return true if any value appears at least twice" → a set of seen values ([217](#lc-217)).
- "Are these two strings anagrams?" → compare frequency maps ([242](#lc-242)).
- "Group the words that are anagrams of each other" → map from sorted-word key to list ([49](#lc-49)).
- "Longest run of consecutive numbers, O(n)" → a set, and start counting only at numbers with no `x - 1` ([128](#lc-128)).

**Template:**
```js
// value -> index (Two Sum shape): check BEFORE inserting
const seen = new Map();
for (let i = 0; i < nums.length; i++) {
  const need = target - nums[i];
  if (seen.has(need)) return [seen.get(need), i];
  seen.set(nums[i], i);
}

// frequency count
const count = new Map();
for (const x of arr) {
  if (count.has(x)) {
    count.set(x, count.get(x) + 1);
  } else {
    count.set(x, 1);
  }
}

// group by a computed key (Group Anagrams)
const groups = new Map();
for (const s of strs) {
  const key = s.split('').sort().join('');     // or a 26-count array joined by '#'
  if (!groups.has(key)) {
    groups.set(key, []);
  }
  groups.get(key).push(s);
}
const res = [];
for (const key of groups.keys()) {
  res.push(groups.get(key));
}
return res;
```
```python
# value -> index (Two Sum shape): check BEFORE inserting
seen = {}
for i in range(len(nums)):
    need = target - nums[i]
    if need in seen:
        return [seen[need], i]
    seen[nums[i]] = i

# frequency count: .get(x, 0) gives 0 for a missing key (d[x] would raise KeyError)
count = {}
for x in arr:
    count[x] = count.get(x, 0) + 1

# group by a computed key (Group Anagrams)
groups = {}
for s in strs:
    key = "".join(sorted(s))                # or tuple of 26 counts
    if key not in groups:
        groups[key] = []
    groups[key].append(s)
res = []
for key in groups:
    res.append(groups[key])
return res
```
**Traps:** using a plain object `{}` with keys like `"__proto__"` or numbers (they become strings). Prefer `Map`/`Set`. `if (map.get(k))` is false when the value is `0`. Use `map.has(k)`. **Python:** `d[k]` raises `KeyError` for a missing key; use `d.get(k, 0)`, or check `if k in d` first.

<!-- solved:begin -->
### Solved problems for this pattern
Try each one before opening it. Inside: the input, the key idea, a step-by-step trace from running the code, and the solution.

<details id="lc-1">
<summary><b>1. Two Sum</b> (Easy)</summary>

**[1. Two Sum](https://leetcode.com/problems/two-sum/)** (Easy). This is the worked example at the top of this section, so the step-by-step trace is up there. Full solution:

```js
function twoSum(nums, target) {
  const seen = new Map();                      // value -> index
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];             // the partner that would complete the pair
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);                      // store AFTER checking, so a number can't pair with itself
  }
}
```
```python
def twoSum(nums, target):
    seen = {}                                  # value -> index
    for i in range(len(nums)):
        need = target - nums[i]                # the partner that would complete the pair
        if need in seen:
            return [seen[need], i]
        seen[nums[i]] = i                      # store AFTER checking, so a number can't pair with itself
```

</details>

<details id="lc-217">
<summary><b>217. Contains Duplicate</b> (Easy)</summary>

**[217. Contains Duplicate](https://leetcode.com/problems/contains-duplicate/)** (Easy). `nums = [5, 1, 8, 1, 3]`.

Comparing every pair is O(n²). **Key idea:** keep a set of values seen so far. The first value that is already in the set is a duplicate, so you can stop right there.

| i | x | seen (before) | action |
|---|---|---|---|
| 0 | 5 | `{}` | new, add 5 |
| 1 | 1 | `{5}` | new, add 1 |
| 2 | 8 | `{1, 5}` | new, add 8 |
| 3 | 1 | `{1, 5, 8}` | **1 already seen → return true** |

Answer `true`, found at the first repeat without reading the rest. O(n) time, O(n) space (sorting first would be O(n log n) time, O(1) extra).

**Solution:**

```js
function containsDuplicate(nums) {
  const seen = new Set();
  for (const x of nums) {
    if (seen.has(x)) return true;
    seen.add(x);
  }
  return false;
}
```
```python
def containsDuplicate(nums):
    seen = set()
    for x in nums:
        if x in seen:
            return True
        seen.add(x)
    return False
```

</details>

<details id="lc-242">
<summary><b>242. Valid Anagram</b> (Easy)</summary>

**[242. Valid Anagram](https://leetcode.com/problems/valid-anagram/)** (Easy). `s = "aacc"`, `t = "ccac"`.

Sorting both strings and comparing works in O(n log n). **Key idea:** count the letters of `s`, then subtract the letters of `t`. If the lengths match and no count ever goes below 0, every count ends at 0.

| step | char | count | note |
|---|---|---|---|
| count `s` | - | `{"a": 2, "c": 2}` | every letter of `s` is +1 |
| `t` char | `"c"` | `{"a": 2, "c": 1}` | still ≥ 0 |
| `t` char | `"c"` | `{"a": 2, "c": 0}` | still ≥ 0 |
| `t` char | `"a"` | `{"a": 1, "c": 0}` | still ≥ 0 |
| `t` char | `"c"` | `{"a": 1, "c": -1}` | **`c` went below 0 → false** |

Answer `false`: `t` uses three `c`s but `s` only has two. O(n) time, O(1) space (at most 26 letters).

**Solution:**

```js
function isAnagram(s, t) {
  if (s.length !== t.length) return false;
  const count = new Map();                     // letter -> (count in s) - (count in t)
  for (const c of s) {
    count.set(c, (count.get(c) || 0) + 1);     // missing letter counts as 0
  }
  for (const c of t) {
    count.set(c, (count.get(c) || 0) - 1);
    if (count.get(c) < 0) return false;        // t has more of c than s
  }
  return true;
}
```
```python
def isAnagram(s, t):
    if len(s) != len(t):
        return False
    count = {}                                 # letter -> (count in s) - (count in t)
    for c in s:
        count[c] = count.get(c, 0) + 1         # missing letter counts as 0
    for c in t:
        count[c] = count.get(c, 0) - 1
        if count[c] < 0:                       # t has more of c than s
            return False
    return True
```

</details>

<details id="lc-49">
<summary><b>49. Group Anagrams</b> (Medium)</summary>

**[49. Group Anagrams](https://leetcode.com/problems/group-anagrams/)** (Medium). `strs = ["eat", "tea", "tan", "ate", "nat", "bat"]`.

Comparing every pair of words is O(n²). **Key idea:** anagrams have the same letters, so sorting a word's letters gives a key that every anagram shares. Group words in a hashmap by that key.

| word | key = sorted letters | that group now |
|---|---|---|
| `"eat"` | `"aet"` | `["eat"]` |
| `"tea"` | `"aet"` | `["eat", "tea"]` |
| `"tan"` | `"ant"` | `["tan"]` |
| `"ate"` | `"aet"` | `["eat", "tea", "ate"]` |
| `"nat"` | `"ant"` | `["tan", "nat"]` |
| `"bat"` | `"abt"` | `["bat"]` |

Answer `[["eat", "tea", "ate"], ["tan", "nat"], ["bat"]]` (any order). O(n · k log k) for n words of length k.

**Solution:**

```js
function groupAnagrams(strs) {
  const groups = new Map();
  for (const s of strs) {
    const key = s.split('').sort().join('');
    if (!groups.has(key)) {
      groups.set(key, []);
    }
    groups.get(key).push(s);
  }
  const res = [];
  for (const key of groups.keys()) {
    res.push(groups.get(key));
  }
  return res;
}
```
```python
def groupAnagrams(strs):
    groups = {}
    for s in strs:
        key = "".join(sorted(s))
        if key not in groups:
            groups[key] = []
        groups[key].append(s)
    res = []
    for key in groups:
        res.append(groups[key])
    return res
```

</details>

<details id="lc-347">
<summary><b>347. Top K Frequent Elements</b> (Medium)</summary>

**[347. Top K Frequent Elements](https://leetcode.com/problems/top-k-frequent-elements/)** (Medium). `nums = [5, 7, 5, 9, 7, 5]`, `k = 2`.

Counting and then sorting by count is O(n log n); a heap of size k is O(n log k). **Key idea:** a count is between 1 and n, so put each number in bucket `count`, then walk the buckets from n down until you have k numbers. That is O(n).

| step | contents | result so far |
|---|---|---|
| count | `{5: 3, 7: 2, 9: 1}` | - |
| fill buckets (non-empty shown) | `{1: [9], 2: [7], 3: [5]}` | - |
| read bucket 6 | `[]` | `[]` |
| read bucket 5 | `[]` | `[]` |
| read bucket 4 | `[]` | `[]` |
| read bucket 3 | `[5]` | `[5]` |
| read bucket 2 | `[7]` | `[5, 7]` **k reached, stop** |

Answer `[5, 7]`. O(n) time and space: a count can't exceed n, so the bucket index replaces sorting.

**Solution:**

```js
function topKFrequent(nums, k) {
  const count = new Map();                     // num -> how many times it appears
  for (const num of nums) {
    if (count.has(num)) {
      count.set(num, count.get(num) + 1);
    } else {
      count.set(num, 1);
    }
  }
  const buckets = [];                          // buckets[freq] = numbers seen exactly freq times
  for (let freq = 0; freq <= nums.length; freq++) {
    buckets.push([]);
  }
  for (const num of count.keys()) {
    buckets[count.get(num)].push(num);
  }
  const result = [];
  for (let freq = nums.length; freq >= 1; freq--) {   // most frequent first
    for (const num of buckets[freq]) {
      result.push(num);
      if (result.length === k) return result;
    }
  }
  return result;
}
```
```python
def topKFrequent(nums, k):
    count = {}                                 # num -> how many times it appears
    for num in nums:
        count[num] = count.get(num, 0) + 1
    buckets = []                               # buckets[freq] = numbers seen exactly freq times
    for freq in range(len(nums) + 1):
        buckets.append([])
    for num in count:
        buckets[count[num]].append(num)
    result = []
    for freq in range(len(nums), 0, -1):              # most frequent first
        for num in buckets[freq]:
            result.append(num)
            if len(result) == k:
                return result
    return result
```

</details>

<details id="lc-128">
<summary><b>128. Longest Consecutive Sequence</b> (Medium)</summary>

**[128. Longest Consecutive Sequence](https://leetcode.com/problems/longest-consecutive-sequence/)** (Medium). `nums = [100, 4, 200, 1, 3, 2]`.

Sorting first costs O(n log n), and the problem asks for O(n). **Key idea:** put everything in a set. Only a number with no `num - 1` in the set starts a run, so count up from those numbers only. Each number is then counted once in total.

| num | num - 1 in set? | action | run | best |
|---|---|---|---|---|
| 1 | no | start: count up to 4 | `[1, 2, 3, 4]` | 4 |
| 2 | yes | skip: not the start of a run | - | 4 |
| 3 | yes | skip: not the start of a run | - | 4 |
| 100 | no | start: count up to 100 | `[100]` | 4 |
| 4 | yes | skip: not the start of a run | - | 4 |
| 200 | no | start: count up to 200 | `[200]` | 4 |

Answer `4`. O(n): the inner count-up only runs from run starts, so each number is stepped over at most once in total. (Python visits the set in its own order; the order doesn't matter.)

**Solution:**

```js
function longestConsecutive(nums) {
  const numSet = new Set(nums);
  let best = 0;
  for (const num of numSet) {
    if (numSet.has(num - 1)) continue;         // not the start of a run
    let length = 1;
    while (numSet.has(num + length)) {         // count up from the start
      length++;
    }
    best = Math.max(best, length);
  }
  return best;
}
```
```python
def longestConsecutive(nums):
    numSet = set(nums)
    best = 0
    for num in numSet:
        if num - 1 in numSet:                  # not the start of a run
            continue
        length = 1
        while num + length in numSet:          # count up from the start
            length += 1
        best = max(best, length)
    return best
```

</details>

<details id="lc-383">
<summary><b>383. Ransom Note</b> (Easy)</summary>

**[383. Ransom Note](https://leetcode.com/problems/ransom-note/)** (Easy). `ransomNote = "aab"`, `magazine = "baca"`.

Searching the magazine for each letter and crossing it out is O(m · n). **Key idea:** count the magazine's letters once, then spend one count per letter of the note. A count that is already 0 means the note can't be built.

| step | char | count left | note |
|---|---|---|---|
| count `magazine` | - | `{"b": 1, "a": 2, "c": 1}` | letters available |
| need | `"a"` | `{"b": 1, "a": 1, "c": 1}` | use one `a` |
| need | `"a"` | `{"b": 1, "a": 0, "c": 1}` | use one `a` |
| need | `"b"` | `{"b": 0, "a": 0, "c": 1}` | use one `b` |

Answer `true`. O(m + n) time, O(1) space (26 letters). Count the supply, then spend it.

**Solution:**

```js
function canConstruct(ransomNote, magazine) {
  const count = new Map();
  for (const c of magazine) {
    if (count.has(c)) {
      count.set(c, count.get(c) + 1);
    } else {
      count.set(c, 1);
    }
  }
  for (const c of ransomNote) {
    if (!count.get(c)) return false;     // missing (undefined) or used up (0)
    count.set(c, count.get(c) - 1);
  }
  return true;
}
```
```python
def canConstruct(ransomNote, magazine):
    count = {}
    for c in magazine:
        count[c] = count.get(c, 0) + 1
    for c in ransomNote:
        if count.get(c, 0) == 0:               # missing or used up
            return False
        count[c] -= 1
    return True
```

</details>

<details id="lc-205">
<summary><b>205. Isomorphic Strings</b> (Easy)</summary>

**[205. Isomorphic Strings](https://leetcode.com/problems/isomorphic-strings/)** (Easy). `s = "badc"`, `t = "baba"`.

The mapping must be one-to-one in both directions. **Key idea:** keep two maps, `s → t` and `t → s`, and check both at every position. The trap is checking only one direction: then `"badc"` and `"baba"` wrongly pass.

| i | pair | s → t | t → s | action |
|---|---|---|---|---|
| 0 | `b` → `b` | `{"b": "b"}` | `{"b": "b"}` | consistent, record both ways |
| 1 | `a` → `a` | `{"b": "b", "a": "a"}` | `{"b": "b", "a": "a"}` | consistent, record both ways |
| 2 | `d` → `b` | `{"b": "b", "a": "a"}` | `{"b": "b", "a": "a"}` | **`b` in `t` already comes from `b` in `s` → false** |

Answer `false`. With only the `s → t` map, `d → b` would look fine; the reverse map catches two letters of `s` landing on the same letter of `t`. O(n) time, O(1) space (bounded alphabet).

**Solution:**

```js
function isIsomorphic(s, t) {
  const sToT = new Map();
  const tToS = new Map();
  for (let i = 0; i < s.length; i++) {
    const sChar = s[i];
    const tChar = t[i];
    if (sToT.has(sChar) && sToT.get(sChar) !== tChar) return false;  // sChar already maps to a different letter
    if (tToS.has(tChar) && tToS.get(tChar) !== sChar) return false;  // tChar already taken by a different letter
    sToT.set(sChar, tChar);
    tToS.set(tChar, sChar);
  }
  return true;
}
```
```python
def isIsomorphic(s, t):
    sToT = {}
    tToS = {}
    for i in range(len(s)):
        sChar = s[i]
        tChar = t[i]
        if sChar in sToT and sToT[sChar] != tChar:   # sChar already maps to a different letter
            return False
        if tChar in tToS and tToS[tChar] != sChar:   # tChar already taken by a different letter
            return False
        sToT[sChar] = tChar
        tToS[tChar] = sChar
    return True
```

</details>

<details id="lc-36">
<summary><b>36. Valid Sudoku</b> (Medium)</summary>

**[36. Valid Sudoku](https://leetcode.com/problems/valid-sudoku/)** (Medium). The top three rows below; rows 3 to 8 are empty (`.`).

```
5 . . | . 3 . | . . .
. 3 . | . . . | 5 . .
. . 5 | . . . | . . .
```

Checking each row, column and box separately is 27 scans, which is fine but clumsy. **Key idea:** one pass with a set per row, per column and per box. The box of cell `(r, c)` is `(r // 3) * 3 + c // 3`. Only filled cells matter; any repeat means invalid.

| cell (r, c) | digit | box = (r // 3) * 3 + c // 3 | check |
|---|---|---|---|
| (0, 0) | `"5"` | 0 | new in row 0, column 0, box 0: record |
| (0, 4) | `"3"` | 1 | new in row 0, column 4, box 1: record |
| (1, 1) | `"3"` | 0 | new in row 1, column 1, box 0: record |
| (1, 6) | `"5"` | 2 | new in row 1, column 6, box 2: record |
| (2, 2) | `"5"` | 0 | **`5` already in this box → false** |

Answer `false`. No row or column repeats, but `(0, 0)` and `(2, 2)` share box 0. One pass over 81 cells with 27 sets: O(1) for a fixed 9 × 9 board.

**Solution:**

```js
function isValidSudoku(board) {
  const rows = [];
  const cols = [];
  const boxes = [];
  for (let i = 0; i < 9; i++) {
    rows.push(new Set());
    cols.push(new Set());
    boxes.push(new Set());
  }
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const digit = board[r][c];
      if (digit === '.') continue;
      const box = Math.floor(r / 3) * 3 + Math.floor(c / 3);   // box number 0..8
      if (rows[r].has(digit) || cols[c].has(digit) || boxes[box].has(digit)) return false;
      rows[r].add(digit);
      cols[c].add(digit);
      boxes[box].add(digit);
    }
  }
  return true;
}
```
```python
def isValidSudoku(board):
    rows = []
    cols = []
    boxes = []
    for _ in range(9):
        rows.append(set())
        cols.append(set())
        boxes.append(set())
    for r in range(9):
        for c in range(9):
            digit = board[r][c]
            if digit == ".":
                continue
            box = (r // 3) * 3 + c // 3               # box number 0..8
            if digit in rows[r] or digit in cols[c] or digit in boxes[box]:
                return False
            rows[r].add(digit)
            cols[c].add(digit)
            boxes[box].add(digit)
    return True
```

</details>

<details id="lc-41">
<summary><b>41. First Missing Positive</b> (Hard)</summary>

**[41. First Missing Positive](https://leetcode.com/problems/first-missing-positive/)** (Hard). `nums = [3, 4, -1, 1]`.

A set of the values is O(n) time but O(n) space, and sorting is O(n log n); the problem wants O(n) time and O(1) space. **Key idea:** the answer is in `1..n + 1`, so use the array itself as the set. Swap each value `v` in `1..n` to index `v - 1` (its home), then the first index whose value isn't `i + 1` gives the answer.

| i | value | action | nums |
|---|---|---|---|
| 0 | 3 | swap to index 2 (its home) | `[-1, 4, 3, 1]` |
| 1 | 4 | swap to index 3 (its home) | `[-1, 1, 3, 4]` |
| 1 | 1 | swap to index 0 (its home) | `[1, -1, 3, 4]` |
| 2 | 3 | already home: move on | `[1, -1, 3, 4]` |
| 3 | 4 | already home: move on | `[1, -1, 3, 4]` |
| scan | - | first index with `nums[i] != i + 1` is 1 | `[1, -1, 3, 4]` |

Answer `2`. Each swap puts one value in its final home, so there are at most n swaps: O(n) time, O(1) extra space. The answer is always in `1..n + 1`, which is why values outside that range are ignored.

**Solution:**

```js
function firstMissingPositive(nums) {
  const n = nums.length;

  // value v in 1..n belongs at index v - 1 (its "home"); false if out of range or home already has v
  const canGoHome = (i) => {
    const value = nums[i];
    return value >= 1 && value <= n && nums[value - 1] !== value;
  };

  // pass 1: use the array itself as the set: swap every value in 1..n to its home
  for (let i = 0; i < n; i++) {
    while (canGoHome(i)) {
      const home = nums[i] - 1;
      const temp = nums[i];
      nums[i] = nums[home];
      nums[home] = temp;
    }
  }

  // pass 2: the first index not holding i + 1 is the missing number
  for (let i = 0; i < n; i++) {
    if (nums[i] !== i + 1) return i + 1;
  }
  return n + 1;
}
```
```python
def firstMissingPositive(nums):
    n = len(nums)

    # value v in 1..n belongs at index v - 1 (its "home"); false if out of range or home already has v
    def canGoHome(i):
        value = nums[i]
        return 1 <= value <= n and nums[value - 1] != value

    # pass 1: use the array itself as the set: swap every value in 1..n to its home
    for i in range(n):
        while canGoHome(i):
            home = nums[i] - 1
            temp = nums[i]
            nums[i] = nums[home]
            nums[home] = temp

    # pass 2: the first index not holding i + 1 is the missing number
    for i in range(n):
        if nums[i] != i + 1:
            return i + 1
    return n + 1
```

</details>

<details id="lc-706">
<summary><b>706. Design HashMap</b> (Easy)</summary>

**[706. Design HashMap](https://leetcode.com/problems/design-hashmap/)** (Easy).

**Key idea:** Use a fixed array of prime-sized buckets (e.g., 1009) with separate chaining. Each bucket holds `[key, value]` pairs. Hash with `key % size`; update in place if found, else push.

**Complexity:** Average O(1) time per operation, O(n + B) space.

```js
class MyHashMap {
  constructor() {
    this.size = 1009;
    this.buckets = Array.from({ length: this.size }, () => []);
  }
  _hash(key) { return key % this.size; }
  put(key, value) {
    const b = this.buckets[this._hash(key)];
    for (const pair of b) {
      if (pair[0] === key) { pair[1] = value; return; }
    }
    b.push([key, value]);
  }
  get(key) {
    for (const [k, v] of this.buckets[this._hash(key)]) {
      if (k === key) return v;
    }
    return -1;
  }
  remove(key) {
    const b = this.buckets[this._hash(key)];
    const i = b.findIndex(([k]) => k === key);
    if (i !== -1) b.splice(i, 1);
  }
}
```
```python
class MyHashMap:
    def __init__(self):
        self.size = 1009
        self.buckets = [[] for _ in range(self.size)]

    def _hash(self, key: int) -> int:
        return key % self.size

    def put(self, key: int, value: int) -> None:
        b = self.buckets[self._hash(key)]
        for pair in b:
            if pair[0] == key:
                pair[1] = value
                return
        b.append([key, value])

    def get(self, key: int) -> int:
        for k, v in self.buckets[self._hash(key)]:
            if k == key:
                return v
        return -1

    def remove(self, key: int) -> None:
        b = self.buckets[self._hash(key)]
        for i, (k, _) in enumerate(b):
            if k == key:
                b.pop(i)
                return
```
</details>

<!-- solved:end -->

## 2. Two pointers
**Triggers:** sorted array, "pair/triplet that sums to", palindrome, "in-place", compare from both ends, "remove duplicates".

**Worked example: [167. Two Sum II (sorted input)](https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/)**. `numbers = [1, 3, 4, 6, 8, 11]`, `target = 10`.

**Key idea:** the array is sorted, so each comparison tells you which pointer to move. Every step throws away one candidate for good: O(n) with no extra memory.

| step | l (value) | r (value) | sum | decision |
|---|---|---|---|---|
| 1 | 0 (1) | 5 (11) | 12 | too big → r-- (only a smaller right value can help) |
| 2 | 0 (1) | 4 (8) | 9 | too small → l++ (only a bigger left value can help) |
| 3 | 1 (3) | 4 (8) | 11 | too big → r-- (only a smaller right value can help) |
| 4 | 1 (3) | 3 (6) | 9 | too small → l++ (only a bigger left value can help) |
| 5 | 2 (4) | 3 (6) | 10 | **match** |

Answer `[3, 4]` (1-indexed).

**Same pattern, different costume** (say the pattern before reading further):
- "Is this string a palindrome, ignoring punctuation?" → pointers from both ends, skip non-alphanumerics ([125](#lc-125)).
- "Find all triplets that sum to 0" → sort, fix one number, two-pointer the rest ([15](#lc-15)).
- "Two lines that hold the most water" → start wide, always move the shorter side ([11](#lc-11)).
- "Remove duplicates from a sorted array in place" → slow writer + fast reader pointer ([26](#lc-26)).
- "Move all the zeros to the end in place" → the same writer and reader, swapping ([283](#lc-283)).
- "Count the substrings that are palindromes" → expand from every center ([647](#lc-647)).

**True on every pass** (top of the loop, until the first hit): every pair that adds up to `target` has both its indexes in `[l, r]`.

**Template:**
```js
let l = 0;
let r = arr.length - 1;
while (l < r) {
  const sum = arr[l] + arr[r];
  if (sum === target) {
    // record the pair
    l++;
    r--;
  } else if (sum < target) {
    l++;
  } else {
    r--;
  }
}
// 3Sum: sort, fix i, two-pointer the rest, skip duplicates:
// if (i > 0 && nums[i] === nums[i - 1]) continue;
// after a hit: while (l < r && nums[l] === nums[l - 1]) { l++; }
```
```python
l = 0
r = len(arr) - 1
while l < r:
    s = arr[l] + arr[r]
    if s == target:
        # record the pair
        l += 1
        r -= 1
    elif s < target:
        l += 1
    else:
        r -= 1
# 3Sum: nums.sort(), fix i, two-pointer the rest, skip duplicates:
# if i > 0 and nums[i] == nums[i - 1]: continue
```
**Traps:** forgetting to sort first (JS: `.sort()` without a comparator sorts numbers as strings! Python: `arr.sort()` returns `None`, so never write `x = arr.sort()`).

<!-- solved:begin -->
### Solved problems for this pattern
Try each one before opening it. Inside: the input, the key idea, a step-by-step trace from running the code, and the solution.

<details id="lc-125">
<summary><b>125. Valid Palindrome</b> (Easy)</summary>

**[125. Valid Palindrome](https://leetcode.com/problems/valid-palindrome/)** (Easy). `s = "No 'x' in Nixon"`.

Building a cleaned, lowercased copy and comparing it to its reverse works but uses O(n) extra space. **Key idea:** walk two pointers in from both ends, skip anything that isn't a letter or digit, and compare the rest ignoring case.

| left | right | s[left] | s[right] | action |
|---|---|---|---|---|
| 0 | 14 | `"N"` | `"n"` | same (ignoring case) → left++, right-- |
| 1 | 13 | `"o"` | `"o"` | same (ignoring case) → left++, right-- |
| 2 | 12 | `" "` | `"x"` | left isn't a letter or digit → left++ |
| 3 | 12 | `"'"` | `"x"` | left isn't a letter or digit → left++ |
| 4 | 12 | `"x"` | `"x"` | same (ignoring case) → left++, right-- |
| 5 | 11 | `"'"` | `"i"` | left isn't a letter or digit → left++ |
| 6 | 11 | `" "` | `"i"` | left isn't a letter or digit → left++ |
| 7 | 11 | `"i"` | `"i"` | same (ignoring case) → left++, right-- |
| 8 | 10 | `"n"` | `"N"` | same (ignoring case) → left++, right-- |

Answer `true`. O(n) time, O(1) space: no cleaned copy of the string is built.

**Solution:**

```js
function isAlnum(ch) {
  return /[a-z0-9]/i.test(ch);                 // letter or digit, any case
}

function isPalindrome(s) {
  let left = 0;
  let right = s.length - 1;
  while (left < right) {
    if (!isAlnum(s[left])) {
      left++;                                  // skip junk on the left
    } else if (!isAlnum(s[right])) {
      right--;                                 // skip junk on the right
    } else if (s[left].toLowerCase() !== s[right].toLowerCase()) {
      return false;
    } else {
      left++;                                  // pair matches: move both inward
      right--;
    }
  }
  return true;
}
```
```python
def isPalindrome(s):
    left = 0
    right = len(s) - 1
    while left < right:
        if not s[left].isalnum():
            left += 1                          # skip junk on the left
        elif not s[right].isalnum():
            right -= 1                         # skip junk on the right
        elif s[left].lower() != s[right].lower():
            return False
        else:
            left += 1                          # pair matches: move both inward
            right -= 1
    return True
```

</details>

<details id="lc-167">
<summary><b>167. Two Sum II</b> (Medium)</summary>

**[167. Two Sum II](https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/)** (Medium). This is the worked example at the top of this section, so the step-by-step trace is up there. Full solution:

```js
function twoSum(numbers, target) {
  let l = 0;
  let r = numbers.length - 1;
  while (l < r) {
    const total = numbers[l] + numbers[r];
    if (total === target) return [l + 1, r + 1];   // 1-indexed
    if (total < target) {
      l++;                                         // need a bigger sum
    } else {
      r--;                                         // need a smaller sum
    }
  }
}
```
```python
def twoSum(numbers, target):
    l = 0
    r = len(numbers) - 1
    while l < r:
        total = numbers[l] + numbers[r]
        if total == target:
            return [l + 1, r + 1]                  # 1-indexed
        if total < target:
            l += 1                                 # need a bigger sum
        else:
            r -= 1                                 # need a smaller sum
```

</details>

<details id="lc-15">
<summary><b>15. 3Sum</b> (Medium)</summary>

**[15. 3Sum](https://leetcode.com/problems/3sum/)** (Medium). `nums = [-1, 0, 1, 2, -1, -4]`.

Trying every triplet is O(n³), and deduplicating the results afterwards is messy. **Key idea:** sort, fix the smallest number `nums[i]`, then run Two Sum II on the part to its right. Skip a value equal to the previous one (for `i`, and for `l` after a hit) so each triplet is found once.

| i (value) | l (value) | r (value) | sum | action |
|---|---|---|---|---|
| 0 (-4) | 1 (-1) | 5 (2) | -3 | too small → l++ |
| 0 (-4) | 2 (-1) | 5 (2) | -3 | too small → l++ |
| 0 (-4) | 3 (0) | 5 (2) | -2 | too small → l++ |
| 0 (-4) | 4 (1) | 5 (2) | -1 | too small → l++ |
| 1 (-1) | 2 (-1) | 5 (2) | 0 | **hit `[-1, -1, 2]`** → l++, r-- |
| 1 (-1) | 3 (0) | 4 (1) | 0 | **hit `[-1, 0, 1]`** → l++, r-- |
| 2 (-1) | - | - | - | same value as the last i: skip (avoids duplicate triplets) |
| 3 (0) | 4 (1) | 5 (2) | 3 | too big → r-- |

Sorted: `[-4, -1, -1, 0, 1, 2]`. Answer `[[-1, -1, 2], [-1, 0, 1]]`. O(n²) time (n fixes of i, each a linear two-pointer pass), O(1) extra besides the output and the sort.

**Solution:**

```js
function threeSum(nums) {
  nums.sort((a, b) => a - b);                  // numeric sort, not the default string sort
  const triplets = [];
  for (let i = 0; i < nums.length - 2; i++) {
    if (i > 0 && nums[i] === nums[i - 1]) continue;  // same first number as before: skip
    let l = i + 1;                             // now Two Sum II on the part right of i
    let r = nums.length - 1;
    while (l < r) {
      const total = nums[i] + nums[l] + nums[r];
      if (total < 0) {
        l++;                                   // need a bigger sum
      } else if (total > 0) {
        r--;                                   // need a smaller sum
      } else {
        triplets.push([nums[i], nums[l], nums[r]]);
        l++;
        r--;
        while (l < r && nums[l] === nums[l - 1]) {   // skip repeated second numbers
          l++;
        }
      }
    }
  }
  return triplets;
}
```
```python
def threeSum(nums):
    nums.sort()
    triplets = []
    for i in range(len(nums) - 2):
        if i > 0 and nums[i] == nums[i - 1]:   # same first number as before: skip
            continue
        l = i + 1                              # now Two Sum II on the part right of i
        r = len(nums) - 1
        while l < r:
            total = nums[i] + nums[l] + nums[r]
            if total < 0:
                l += 1                         # need a bigger sum
            elif total > 0:
                r -= 1                         # need a smaller sum
            else:
                triplets.append([nums[i], nums[l], nums[r]])
                l += 1
                r -= 1
                while l < r and nums[l] == nums[l - 1]:   # skip repeated second numbers
                    l += 1
    return triplets
```

</details>

<details id="lc-11">
<summary><b>11. Container With Most Water</b> (Medium)</summary>

**[11. Container With Most Water](https://leetcode.com/problems/container-with-most-water/)** (Medium). `height = [1, 8, 6, 2, 5, 4, 8, 3, 7]`.

Trying every pair of lines is O(n²). **Key idea:** start with the widest pair. The area is capped by the shorter line, so moving the taller one can only lose width without gaining height. Always move the shorter side inward.

| l (height) | r (height) | area = min × width | best | move |
|---|---|---|---|---|
| 0 (1) | 8 (7) | 1 × 8 = 8 | 8 | l++ (left is shorter) |
| 1 (8) | 8 (7) | 7 × 7 = 49 | 49 | r-- (right is shorter or equal) |
| 1 (8) | 7 (3) | 3 × 6 = 18 | 49 | r-- (right is shorter or equal) |
| 1 (8) | 6 (8) | 8 × 5 = 40 | 49 | r-- (right is shorter or equal) |
| 1 (8) | 5 (4) | 4 × 4 = 16 | 49 | r-- (right is shorter or equal) |
| 1 (8) | 4 (5) | 5 × 3 = 15 | 49 | r-- (right is shorter or equal) |
| 1 (8) | 3 (2) | 2 × 2 = 4 | 49 | r-- (right is shorter or equal) |
| 1 (8) | 2 (6) | 6 × 1 = 6 | 49 | r-- (right is shorter or equal) |

Answer `49`. O(n) time, O(1) space. Moving the taller side can never help: the width shrinks and the shorter side still caps the height.

**Solution:**

```js
function maxArea(height) {
  let l = 0;
  let r = height.length - 1;
  let best = 0;
  while (l < r) {
    best = Math.max(best, Math.min(height[l], height[r]) * (r - l));
    if (height[l] < height[r]) {               // the shorter side limits the area: move it
      l++;
    } else {
      r--;
    }
  }
  return best;
}
```
```python
def maxArea(height):
    l = 0
    r = len(height) - 1
    best = 0
    while l < r:
        best = max(best, min(height[l], height[r]) * (r - l))
        if height[l] < height[r]:              # the shorter side limits the area: move it
            l += 1
        else:
            r -= 1
    return best
```

</details>

<details id="lc-443">
<summary><b>443. String Compression</b> (Medium)</summary>

**[443. String Compression](https://leetcode.com/problems/string-compression/)** (Medium). `chars = ["a", "a", "b", "c", "c", "c"]`.

Building a new string is easy but the problem wants O(1) extra space, written back into `chars`. **Key idea:** a read pointer swallows each group of equal characters and counts it; that group becomes one `piece` (the character, plus the count only if it is above 1), and a write pointer copies the piece back into `chars` one symbol at a time.

| group | read range | count | piece | write | chars[:write] |
|---|---|---|---|---|---|
| `"a"` | 0..1 | 2 | `"a2"` | 2 | `["a", "2"]` |
| `"b"` | 2..2 | 1 | `"b"` (count 1 is not written) | 3 | `["a", "2", "b"]` |
| `"c"` | 3..5 | 3 | `"c3"` | 5 | `["a", "2", "b", "c", "3"]` |

Answer `5`, with `chars` starting `["a", "2", "b", "c", "3"]`. O(n) time, O(1) space: the writer never passes the reader, because a group of length `k ≥ 2` takes at most `k` slots once compressed.

**Solution:**

```js
function compress(chars) {
  let write = 0;
  let read = 0;
  while (read < chars.length) {
    const ch = chars[read];
    let count = 0;
    while (read < chars.length && chars[read] === ch) {  // swallow the whole group
      read++;
      count++;
    }
    const piece = count > 1 ? ch + count : ch;  // "c" + 12 → "c12"; a count of 1 is not written
    for (const symbol of piece) {
      chars[write] = symbol;
      write++;
    }
  }
  return write;
}
```
```python
def compress(chars):
    write = 0
    read = 0
    while read < len(chars):
        ch = chars[read]
        count = 0
        while read < len(chars) and chars[read] == ch:   # swallow the whole group
            read += 1
            count += 1
        piece = ch + str(count) if count > 1 else ch     # "c" + "12" → "c12"; a count of 1 is not written
        for symbol in piece:
            chars[write] = symbol
            write += 1
    return write
```

</details>

<details id="lc-26">
<summary><b>26. Remove Duplicates from Sorted Array</b> (Easy)</summary>

**[26. Remove Duplicates from Sorted Array](https://leetcode.com/problems/remove-duplicates-from-sorted-array/)** (Easy). `nums = [1, 1, 2, 3, 3, 3, 4]`.

Copying unique values to a new array uses O(n) space, and the problem wants it in place. **Key idea:** the array is sorted, so duplicates sit together. A slow pointer `k` marks where the next new value goes; a fast pointer `i` reads ahead and copies a value only when it differs from the last one kept.

| i | nums[i] | action | k | nums[:k] |
|---|---|---|---|---|
| 1 | 1 | same as last kept: skip | 1 | `[1]` |
| 2 | 2 | new value: write at k, k++ | 2 | `[1, 2]` |
| 3 | 3 | new value: write at k, k++ | 3 | `[1, 2, 3]` |
| 4 | 3 | same as last kept: skip | 3 | `[1, 2, 3]` |
| 5 | 3 | same as last kept: skip | 3 | `[1, 2, 3]` |
| 6 | 4 | new value: write at k, k++ | 4 | `[1, 2, 3, 4]` |

Answer `4`, with `nums` starting `[1, 2, 3, 4]`. O(n) time, O(1) space: `k` is the slow writer, `i` the fast reader.

**Solution:**

```js
function removeDuplicates(nums) {
  let k = 1;                                   // nums[0..k-1] holds the unique values so far
  for (let i = 1; i < nums.length; i++) {
    if (nums[i] !== nums[k - 1]) {
      nums[k] = nums[i];
      k++;
    }
  }
  return k;
}
```
```python
def removeDuplicates(nums):
    k = 1                                      # nums[:k] holds the unique values so far
    for i in range(1, len(nums)):
        if nums[i] != nums[k - 1]:
            nums[k] = nums[i]
            k += 1
    return k
```

</details>

<details id="lc-680">
<summary><b>680. Valid Palindrome II</b> (Easy)</summary>

**[680. Valid Palindrome II](https://leetcode.com/problems/valid-palindrome-ii/)** (Easy). `s = "abccbda"`.

Deleting each character in turn and checking the rest is O(n²). **Key idea:** walk two pointers in from the ends. At the first mismatch the deletion must be one of those two characters, so check whether `s[l + 1..r]` or `s[l..r - 1]` is a palindrome. The trap is trying only one side.

| l | r | compare / substring | result |
|---|---|---|---|
| 0 | 6 | `a` vs `a` | match → l++, r-- |
| 1 | 5 | `b` vs `d` | mismatch: one deletion allowed, try both |
| 2 | 5 | `"ccbd"` | drop `s[1]`: palindrome? **false** |
| 1 | 4 | `"bccb"` | drop `s[5]`: palindrome? **true** |

Answer `true`. Dropping the left `b` fails, dropping the right `d` works, so you must try both. O(n) time, O(1) space: each side check is one more linear pass.

**Solution:**

```js
function validPalindrome(s) {
  function isPalindrome(l, r) {
    while (l < r) {
      if (s[l] !== s[r]) return false;
      l++;
      r--;
    }
    return true;
  }

  let l = 0;
  let r = s.length - 1;
  while (l < r) {
    if (s[l] !== s[r]) return isPalindrome(l + 1, r) || isPalindrome(l, r - 1);  // drop the left char, or the right one
    l++;
    r--;
  }
  return true;
}
```
```python
def validPalindrome(s):
    def isPalindrome(l, r):
        while l < r:
            if s[l] != s[r]:
                return False
            l += 1
            r -= 1
        return True

    l = 0
    r = len(s) - 1
    while l < r:
        if s[l] != s[r]:
            return isPalindrome(l + 1, r) or isPalindrome(l, r - 1)   # drop the left char, or the right one
        l += 1
        r -= 1
    return True
```

</details>

<details id="lc-5">
<summary><b>5. Longest Palindromic Substring</b> (Medium)</summary>

**[5. Longest Palindromic Substring](https://leetcode.com/problems/longest-palindromic-substring/)** (Medium). `s = "cabbad"`.

Checking every substring is O(n³). **Key idea:** every palindrome mirrors around a center, and there are only `2n - 1` centers: each character (odd length) and each gap between two characters (even length). Expand outward from each center while the ends match, and keep the longest.

| center | kind | longest palindrome there | best |
|---|---|---|---|
| `c` at 0 | odd | `"c"` | `"c"` (new best) |
| between 0 and 1 | even | `""` | `"c"` |
| `a` at 1 | odd | `"a"` | `"c"` |
| between 1 and 2 | even | `""` | `"c"` |
| `b` at 2 | odd | `"b"` | `"c"` |
| between 2 and 3 | even | `"abba"` | `"abba"` (new best) |
| `b` at 3 | odd | `"b"` | `"abba"` |
| between 3 and 4 | even | `""` | `"abba"` |
| `a` at 4 | odd | `"a"` | `"abba"` |
| between 4 and 5 | even | `""` | `"abba"` |
| `d` at 5 | odd | `"d"` | `"abba"` |
| between 5 and 6 | even | `""` | `"abba"` |

Answer `"abba"`. 2n - 1 centers, each expanded in O(n): O(n²) time, O(1) space. Even-length palindromes like this one have a gap as their center, which is why both kinds are tried.

**Solution:**

```js
function longestPalindrome(s) {
  function expand(l, r) {
    while (l >= 0 && r < s.length && s[l] === s[r]) {
      l--;
      r++;
    }
    return s.slice(l + 1, r);                  // the loop stopped one step past the palindrome
  }

  let best = '';
  for (let i = 0; i < s.length; i++) {
    const odd = expand(i, i);                  // odd center
    if (odd.length > best.length) {
      best = odd;
    }
    const even = expand(i, i + 1);             // even center
    if (even.length > best.length) {
      best = even;
    }
  }
  return best;
}
```
```python
def longestPalindrome(s):
    def expand(l, r):
        while l >= 0 and r < len(s) and s[l] == s[r]:
            l -= 1
            r += 1
        return s[l + 1:r]                      # the loop stopped one step past the palindrome

    best = ""
    for i in range(len(s)):
        odd = expand(i, i)                     # odd center
        if len(odd) > len(best):
            best = odd
        even = expand(i, i + 1)                # even center
        if len(even) > len(best):
            best = even
    return best
```

</details>

<details id="lc-977">
<summary><b>977. Squares of a Sorted Array</b> (Easy)</summary>

**[977. Squares of a Sorted Array](https://leetcode.com/problems/squares-of-a-sorted-array/)** (Easy).

**Key idea:** Because negatives square to positives, the largest squares sit at the two outer ends. Compare `|nums[l]|` and `|nums[r]|` and fill the result array from right to left.

**Complexity:** O(n) time, O(n) output space.

```js
function sortedSquares(nums) {
  const res = new Array(nums.length);
  let l = 0, r = nums.length - 1, pos = nums.length - 1;
  while (l <= r) {
    if (Math.abs(nums[l]) > Math.abs(nums[r])) {
      res[pos--] = nums[l] * nums[l];
      l++;
    } else {
      res[pos--] = nums[r] * nums[r];
      r--;
    }
  }
  return res;
}
```
```python
def sortedSquares(nums: list[int]) -> list[int]:
    res = [0] * len(nums)
    l, r, pos = 0, len(nums) - 1, len(nums) - 1
    while l <= r:
        if abs(nums[l]) > abs(nums[r]):
            res[pos] = nums[l] * nums[l]
            l += 1
        else:
            res[pos] = nums[r] * nums[r]
            r -= 1
        pos -= 1
    return res
```
</details>

<details id="lc-151">
<summary><b>151. Reverse Words in a String</b> (Medium)</summary>

**[151. Reverse Words in a String](https://leetcode.com/problems/reverse-words-in-a-string/)** (Medium).

**Key idea:** Scan backwards (or split on whitespace, filter empty tokens, and reverse). Scanning with two pointers from the right avoids regex overhead and cleanly collapses multiple spaces.

**Complexity:** O(n) time, O(n) space.

```js
function reverseWords(s) {
  const words = [];
  let i = s.length - 1;
  while (i >= 0) {
    while (i >= 0 && s[i] === ' ') i--;
    if (i < 0) break;
    let j = i;
    while (j >= 0 && s[j] !== ' ') j--;
    words.push(s.slice(j + 1, i + 1));
    i = j - 1;
  }
  return words.join(' ');
}
```
```python
def reverseWords(s: str) -> str:
    return " ".join(reversed(s.split()))
```
</details>


<details id="lc-88">
<summary><b>88. Merge Sorted Array</b> (Easy)</summary>

**[88. Merge Sorted Array](https://leetcode.com/problems/merge-sorted-array/)** (Easy).

**Key idea:** Fill `nums1` from the back (`k = m + n - 1`) using pointers `i = m - 1` and `j = n - 1` so we never overwrite unread elements of `nums1`.

**Complexity:** O(m + n) time, O(1) extra space.

```js
function merge(nums1, m, nums2, n) {
  let i = m - 1, j = n - 1, k = m + n - 1;
  while (j >= 0) {
    if (i >= 0 && nums1[i] > nums2[j]) nums1[k--] = nums1[i--];
    else nums1[k--] = nums2[j--];
  }
}
```
```python
def merge(nums1: list[int], m: int, nums2: list[int], n: int) -> None:
    i, j, k = m - 1, n - 1, m + n - 1
    while j >= 0:
        if i >= 0 and nums1[i] > nums2[j]:
            nums1[k] = nums1[i]
            i -= 1
        else:
            nums1[k] = nums2[j]
            j -= 1
        k -= 1
```
</details>

<details id="lc-31">
<summary><b>31. Next Permutation</b> (Medium)</summary>

**[31. Next Permutation](https://leetcode.com/problems/next-permutation/)** (Medium).

**Key idea:** Scan right-to-left to find the first dip `nums[i] < nums[i + 1]`. If found, swap `nums[i]` with the rightmost element `nums[j] > nums[i]`. Finally, reverse the suffix `i + 1 .. n - 1`.

**Complexity:** O(n) time, O(1) extra space.

```js
function nextPermutation(nums) {
  let i = nums.length - 2;
  while (i >= 0 && nums[i] >= nums[i + 1]) i--;
  if (i >= 0) {
    let j = nums.length - 1;
    while (nums[j] <= nums[i]) j--;
    [nums[i], nums[j]] = [nums[j], nums[i]];
  }
  for (let l = i + 1, r = nums.length - 1; l < r; l++, r--) {
    [nums[l], nums[r]] = [nums[r], nums[l]];
  }
}
```
```python
def nextPermutation(nums: list[int]) -> None:
    i = len(nums) - 2
    while i >= 0 and nums[i] >= nums[i + 1]:
        i -= 1
    if i >= 0:
        j = len(nums) - 1
        while nums[j] <= nums[i]:
            j -= 1
        nums[i], nums[j] = nums[j], nums[i]
    nums[i + 1:] = reversed(nums[i + 1:])
```
</details>

<details id="lc-75">
<summary><b>75. Sort Colors</b> (Medium)</summary>

**[75. Sort Colors](https://leetcode.com/problems/sort-colors/)** (Medium).

**Key idea:** Dutch National Flag 3-way partition: maintain `low` (next 0 slot), `mid` (current), and `high` (next 2 slot). Swap 0s to `low++`, 2s to `high--` (do NOT advance `mid` on 2 because the swapped element is unchecked), and advance `mid++` on 1.

**Complexity:** O(n) single-pass time, O(1) space.

```js
function sortColors(nums) {
  let low = 0, mid = 0, high = nums.length - 1;
  while (mid <= high) {
    if (nums[mid] === 0) { [nums[low], nums[mid]] = [nums[mid], nums[low]]; low++; mid++; }
    else if (nums[mid] === 2) { [nums[mid], nums[high]] = [nums[high], nums[mid]]; high--; }
    else mid++;
  }
}
```
```python
def sortColors(nums: list[int]) -> None:
    low = mid = 0
    high = len(nums) - 1
    while mid <= high:
        if nums[mid] == 0:
            nums[low], nums[mid] = nums[mid], nums[low]
            low += 1
            mid += 1
        elif nums[mid] == 2:
            nums[mid], nums[high] = nums[high], nums[mid]
            high -= 1
        else:
            mid += 1
```
</details>

<details id="lc-283">
<summary><b>283. Move Zeroes</b> (Easy)</summary>

**[283. Move Zeroes](https://leetcode.com/problems/move-zeroes/)** (Easy). `nums = [0, 4, 0, 5, 2]`.

Move every zero to the end of the array. The other numbers keep their order, and you change the array you were given instead of returning a new one.

Building a second array is easy but uses O(n) extra space. **Key idea:** `write` is the next place for a non-zero number. `read` visits every position, and each non-zero it finds is swapped into `write`. Everything between `write` and `read` is a zero, so the swap pushes a zero back and never breaks the order.

| read | value | write (before) | action | array after |
|---|---|---|---|---|
| 0 | 0 | 0 | zero: skip | `[0, 4, 0, 5, 2]` |
| 1 | 4 | 0 | swap, write → 1 | `[4, 0, 0, 5, 2]` |
| 2 | 0 | 1 | zero: skip | `[4, 0, 0, 5, 2]` |
| 3 | 5 | 1 | swap, write → 2 | `[4, 5, 0, 0, 2]` |
| 4 | 2 | 2 | swap, write → 3 | `[4, 5, 2, 0, 0]` |

Answer `[4, 5, 2, 0, 0]`. O(n) time, O(1) space. It is the writer and reader pair of [26](#lc-26).

**Solution:**

```js
function moveZeroes(nums) {
  let write = 0;                               // next place for a non-zero
  for (let read = 0; read < nums.length; read++) {
    if (nums[read] !== 0) {
      [nums[write], nums[read]] = [nums[read], nums[write]];   // the zero (if any) moves back
      write++;
    }
  }
}
```
```python
def moveZeroes(nums):
    write = 0                                  # next place for a non-zero
    for read in range(len(nums)):
        if nums[read] != 0:
            nums[write], nums[read] = nums[read], nums[write]   # the zero (if any) moves back
            write += 1
```

</details>

<details id="lc-647">
<summary><b>647. Palindromic Substrings</b> (Medium)</summary>

**[647. Palindromic Substrings](https://leetcode.com/problems/palindromic-substrings/)** (Medium). `s = "abba"`.

Count the substrings of `s` that read the same backwards. The same text at two different places counts twice.

Checking every substring is O(n³). **Key idea:** the same centers as [5](#lc-5): each character, and each gap between two characters. Expand from a center while the two ends match. Every successful step is one more palindrome, so count the steps instead of keeping the longest.

| center | kind | palindromes found there | total |
|---|---|---|---|
| `a` at 0 | odd | `"a"` | 1 |
| between 0 and 1 | even | none | 1 |
| `b` at 1 | odd | `"b"` | 2 |
| between 1 and 2 | even | `"bb"`, `"abba"` | 4 |
| `b` at 2 | odd | `"b"` | 5 |
| between 2 and 3 | even | none | 5 |
| `a` at 3 | odd | `"a"` | 6 |

Answer `6`. 2n - 1 centers, each expanded in O(n): O(n²) time, O(1) space.

**Solution:**

```js
function countSubstrings(s) {
  let total = 0;
  for (let center = 0; center < 2 * s.length - 1; center++) {
    let l = Math.floor(center / 2);
    let r = l + (center % 2);                  // even center number: one letter. odd: the gap after it
    while (l >= 0 && r < s.length && s[l] === s[r]) {
      total++;                                 // s[l..r] is a palindrome
      l--;
      r++;
    }
  }
  return total;
}
```
```python
def countSubstrings(s):
    total = 0
    for center in range(2 * len(s) - 1):
        l = center // 2
        r = l + center % 2                     # even center number: one letter. odd: the gap after it
        while l >= 0 and r < len(s) and s[l] == s[r]:
            total += 1                         # s[l..r] is a palindrome
            l -= 1
            r += 1
    return total
```

</details>

<!-- solved:end -->

## 3. Sliding window
**Triggers:** "longest/shortest **substring/subarray** such that…", "at most k", "contains all of", consecutive elements.

**Worked example: [3. Longest Substring Without Repeating Characters](https://leetcode.com/problems/longest-substring-without-repeating-characters/)**. `s = "abcabcbb"`.

Brute force checks every substring: O(n²) or worse. **Key idea:** keep a window `[left, right]` that is always valid. Grow it on the right; when the new character makes it invalid (a repeat), shrink from the left until it's valid again. Each character enters and leaves once: O(n).

| right | char added | shrink from left | window after | best |
|---|---|---|---|---|
| 0 | a | - | `a` | 1 |
| 1 | b | - | `ab` | 2 |
| 2 | c | - | `abc` | 3 |
| 3 | a | drop a | `bca` | 3 |
| 4 | b | drop b | `cab` | 3 |
| 5 | c | drop c | `abc` | 3 |
| 6 | b | drop a, b | `cb` | 3 |
| 7 | b | drop c, b | `b` | 3 |

Answer `3` (`"abc"`).

**Same pattern, different costume** (say the pattern before reading further):
- "Longest substring with at most k distinct characters" → same window, invalid when the map has > k keys.
- "Longest substring you can make one letter by replacing ≤ k letters" → invalid when `window - maxCount > k` ([424](#lc-424)).
- "Does s2 contain a permutation of s1?" → FIXED window of size `len(s1)`, compare counts ([567](#lc-567)).
- "Every index where an anagram of p starts" → the same window, record each match ([438](#lc-438)).
- "Shortest subarray with sum ≥ target (all positive)" → shrink while valid, record the minimum ([209](#lc-209)).

**True on every pass** (longest window with an exact validity check, after the shrink loop): `[left, right]` is the longest valid window that ends at `right`. 424 is the exception: its `maxCount` may be out of date, so the window can be invalid. Only `best` is right there.

**Template:**
```js
// VARIABLE window: grow right always, shrink left while the window is invalid
let left = 0;
let best = 0;
const win = new Map();
for (let right = 0; right < s.length; right++) {
  const ch = s[right];
  if (win.has(ch)) {                                     // 1. add right
    win.set(ch, win.get(ch) + 1);
  } else {
    win.set(ch, 1);
  }
  while (/* window invalid */ win.get(ch) > 1) {         // 2. shrink until valid
    win.set(s[left], win.get(s[left]) - 1);
    left++;
  }
  best = Math.max(best, right - left + 1);               // 3. record answer
}

// FIXED window of size k: add right, remove right-k once i >= k
for (let i = 0; i < arr.length; i++) {
  sum += arr[i];
  if (i >= k) {
    sum -= arr[i - k];
  }
  if (i >= k - 1) {
    best = Math.max(best, sum);
  }
}
```
```python
# VARIABLE window: grow right always, shrink left while the window is invalid
left = 0
best = 0
win = {}
for right in range(len(s)):
    ch = s[right]
    win[ch] = win.get(ch, 0) + 1             # 1. add right
    while win[ch] > 1:                       # 2. shrink until valid
        win[s[left]] -= 1
        left += 1
    best = max(best, right - left + 1)       # 3. record answer

# FIXED window of size k
total = 0
for i in range(len(arr)):
    total += arr[i]
    if i >= k:
        total -= arr[i - k]
    if i >= k - 1:
        best = max(best, total)
```

**Shortest window:** the same two pointers, but record inside the shrink loop. It needs numbers ≥ 0 (a longer window never
has a smaller sum) and `target > 0`.

<!-- code: window-shortest -->
```js
// shortest run with sum >= target
let left = 0;
let total = 0;
let best = Infinity;
for (let right = 0; right < nums.length; right++) {
  total += nums[right];                                  // 1. add right
  while (total >= target) {                              // 2. while valid...
    best = Math.min(best, right - left + 1);             //    record INSIDE the loop
    total -= nums[left];                                 //    then try a shorter one
    left++;
  }
}
if (best === Infinity) {
  return 0;                                              // no valid window
}
return best;
```
```python
left = 0
total = 0
best = inf                                   # from math import inf
for right in range(len(nums)):
    total += nums[right]                     # 1. add right
    while total >= target:                   # 2. while valid...
        best = min(best, right - left + 1)   #    record INSIDE the loop
        total -= nums[left]                  #    then try a shorter one
        left += 1
if best == inf:
    return 0                                 # no valid window
return best
```

**Exactly k** does not fit one window: a valid window can stop being valid whether you grow it or shrink it. "At most k"
does fit, so **exactly(k) = atMost(k) − atMost(k − 1)**. This is for **counting** windows only (it gives wrong answers for
"longest with exactly k"), and "at most k" must stay true as the window shrinks (not so for sums with negative numbers).

<!-- code: window-exactly-k -->
```js
// subarrays with exactly k distinct values
function atMost(limit) {
  if (limit < 0) {
    return 0;                                // k = 0 asks for atMost(-1)
  }
  let left = 0;
  let count = 0;
  const win = new Map();
  for (let right = 0; right < nums.length; right++) {
    win.set(nums[right], (win.get(nums[right]) || 0) + 1);
    while (win.size > limit) {
      win.set(nums[left], win.get(nums[left]) - 1);
      if (win.get(nums[left]) === 0) {
        win.delete(nums[left]);
      }
      left++;
    }
    count += right - left + 1;               // windows ending at right: start anywhere in left..right
  }
  return count;
}
return atMost(k) - atMost(k - 1);
```
```python
def at_most(limit):
    if limit < 0:
        return 0                             # k = 0 asks for at_most(-1)
    left = 0
    count = 0
    win = {}
    for right in range(len(nums)):
        win[nums[right]] = win.get(nums[right], 0) + 1
        while len(win) > limit:
            win[nums[left]] -= 1
            if win[nums[left]] == 0:
                del win[nums[left]]
            left += 1
        count += right - left + 1            # windows ending at right: start anywhere in left..right
    return count
return at_most(k) - at_most(k - 1)
```

**Traps:** a longest window needs "shrinking keeps it valid"; a shortest window needs "growing keeps it valid". With **negative numbers** a sum condition usually has neither. Use prefix sums (§4) instead.

<!-- solved:begin -->
### Solved problems for this pattern
Try each one before opening it. Inside: the input, the key idea, a step-by-step trace from running the code, and the solution.

<details id="lc-3">
<summary><b>3. Longest Substring Without Repeating Characters</b> (Medium)</summary>

**[3. Longest Substring Without Repeating Characters](https://leetcode.com/problems/longest-substring-without-repeating-characters/)** (Medium). This is the worked example at the top of this section, so the step-by-step trace is up there. Full solution (a Set is enough here: "valid" just means no character appears twice, so no counts are needed):

```js
function lengthOfLongestSubstring(s) {
  const seen = new Set();                      // characters currently in the window
  let left = 0;
  let best = 0;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    while (seen.has(ch)) {                     // repeat: shrink from the left until ch is gone
      seen.delete(s[left]);
      left++;
    }
    seen.add(ch);
    best = Math.max(best, right - left + 1);
  }
  return best;
}
```
```python
def lengthOfLongestSubstring(s):
    seen = set()                               # characters currently in the window
    left = 0
    best = 0
    for right in range(len(s)):
        ch = s[right]
        while ch in seen:                      # repeat: shrink from the left until ch is gone
            seen.remove(s[left])
            left += 1
        seen.add(ch)
        best = max(best, right - left + 1)
    return best
```

</details>

<details id="lc-424">
<summary><b>424. Longest Repeating Character Replacement</b> (Medium)</summary>

**[424. Longest Repeating Character Replacement](https://leetcode.com/problems/longest-repeating-character-replacement/)** (Medium). `s = "AABABBA"`, `k = 1`.

Trying every substring and counting its letters is O(n²) or worse. **Key idea:** a window can be made one letter if `window length - maxCount ≤ k`, where `maxCount` is the count of its most common letter (the rest are the letters you replace). Grow on the right and shrink from the left while that fails.

| right | char | maxCount | shrink | window after | best |
|---|---|---|---|---|---|
| 0 | A | 1 | - | `"A"` | 1 |
| 1 | A | 2 | - | `"AA"` | 2 |
| 2 | B | 2 | - | `"AAB"` | 3 |
| 3 | A | 3 | - | `"AABA"` | 4 |
| 4 | B | 3 | drop A | `"ABAB"` | 4 |
| 5 | B | 3 | drop A | `"BABB"` | 4 |
| 6 | A | 3 | drop B | `"ABBA"` | 4 |

Answer `4`. O(n) time, O(26) space. `maxCount` is never lowered when the window shrinks: a stale value can only stop the window from growing, so it never produces a wrong answer.

**Solution:**

```js
function characterReplacement(s, k) {
  const count = new Map();
  let left = 0;
  let maxCount = 0;                             // most copies of one letter seen in a window
  let best = 0;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    if (count.has(ch)) {
      count.set(ch, count.get(ch) + 1);
    } else {
      count.set(ch, 1);
    }
    maxCount = Math.max(maxCount, count.get(ch));
    while ((right - left + 1) - maxCount > k) {   // more than k letters to replace: shrink
      count.set(s[left], count.get(s[left]) - 1);
      left++;
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}
```
```python
def characterReplacement(s, k):
    count = {}
    left = 0
    maxCount = 0                                # most copies of one letter seen in a window
    best = 0
    for right in range(len(s)):
        ch = s[right]
        count[ch] = count.get(ch, 0) + 1
        maxCount = max(maxCount, count[ch])
        while (right - left + 1) - maxCount > k:  # more than k letters to replace: shrink
            count[s[left]] -= 1
            left += 1
        best = max(best, right - left + 1)
    return best
```

</details>

<details id="lc-567">
<summary><b>567. Permutation in String</b> (Medium)</summary>

**[567. Permutation in String](https://leetcode.com/problems/permutation-in-string/)** (Medium). `s1 = "ab"`, `s2 = "eidbaooo"`.

Generating every permutation of `s1` is O(m!). **Key idea:** a permutation of `s1` is any substring with the same letter counts. Slide a FIXED window of length `len(s1)` over `s2` with a letter → count map: one letter enters on the right, one leaves on the left (delete it when its count hits 0), then compare the map with `s1`'s counts.

| right | char in | char out | window | window counts | matches s1? |
|---|---|---|---|---|---|
| 0 | e | - | `"e"` | {e:1} | no |
| 1 | i | - | `"ei"` | {e:1, i:1} | no |
| 2 | d | e | `"id"` | {i:1, d:1} | no |
| 3 | b | i | `"db"` | {d:1, b:1} | no |
| 4 | a | d | `"ba"` | {b:1, a:1} | **yes** |

Answer `True`: the window `"ba"` is a permutation of `"ab"`. O(26 · n) time, O(26) space. The window never changes size, so each step is one add and one remove. No special cases for short windows: a window smaller than `s1` can never match.

**Solution:**

```js
function checkInclusion(s1, s2) {
  const need = new Map();
  for (const ch of s1) {
    need.set(ch, (need.get(ch) || 0) + 1);
  }
  const window = new Map();
  for (let right = 0; right < s2.length; right++) {
    const ch = s2[right];
    window.set(ch, (window.get(ch) || 0) + 1);       // letter enters on the right
    const left = right - s1.length;                  // index of the letter that just left
    if (left >= 0) {
      const out = s2[left];
      window.set(out, window.get(out) - 1);
      if (window.get(out) === 0) window.delete(out); // drop zeros so the maps compare cleanly
    }
    if (sameCounts(window, need)) return true;
  }
  return false;
}

function sameCounts(a, b) {
  if (a.size !== b.size) return false;
  for (const [ch, count] of a) {
    if (b.get(ch) !== count) return false;
  }
  return true;
}
```
```python
from collections import Counter

def checkInclusion(s1, s2):
    need = Counter(s1)
    window = Counter()
    for right in range(len(s2)):
        window[s2[right]] += 1                      # letter enters on the right
        left = right - len(s1)                      # index of the letter that just left
        if left >= 0:
            out = s2[left]
            window[out] -= 1
            if window[out] == 0:
                del window[out]                     # drop zeros so == compares cleanly
        if window == need:
            return True
    return False
```

</details>

<details id="lc-209">
<summary><b>209. Minimum Size Subarray Sum</b> (Medium)</summary>

**[209. Minimum Size Subarray Sum](https://leetcode.com/problems/minimum-size-subarray-sum/)** (Medium). `target = 7`, `nums = [2, 3, 1, 2, 4, 3]`.

Checking every subarray is O(n²). **Key idea:** all numbers are positive, so adding grows the sum and dropping from the left shrinks it. Grow on the right; while the sum is at least `target`, record the length and shrink to look for a shorter one.

| right | x | sum | shrink while sum ≥ 7 | sum after | best |
|---|---|---|---|---|---|
| 0 | 2 | 2 | - | 2 | - |
| 1 | 3 | 5 | - | 5 | - |
| 2 | 1 | 6 | - | 6 | - |
| 3 | 2 | 8 | len 4, drop 2 | 6 | 4 |
| 4 | 4 | 10 | len 4, drop 3; len 3, drop 1 | 6 | 3 |
| 5 | 3 | 9 | len 3, drop 2; len 2, drop 4 | 3 | 2 |

Answer `2` (`[4, 3]`). O(n) time, O(1) space. Shrinking is safe only because every number is positive.

**Solution:**

```js
function minSubArrayLen(target, nums) {
  let left = 0;
  let total = 0;
  let best = Infinity;
  for (let right = 0; right < nums.length; right++) {
    total += nums[right];
    while (total >= target) {                  // valid: record, then try shorter
      best = Math.min(best, right - left + 1);
      total -= nums[left];
      left++;
    }
  }
  if (best === Infinity) return 0;
  return best;
}
```
```python
from math import inf

def minSubArrayLen(target, nums):
    left = 0
    total = 0
    best = inf
    for right in range(len(nums)):
        total += nums[right]
        while total >= target:                 # valid: record, then try shorter
            best = min(best, right - left + 1)
            total -= nums[left]
            left += 1
    if best == inf:
        return 0
    return best
```

</details>

<details id="lc-1004">
<summary><b>1004. Max Consecutive Ones III</b> (Medium)</summary>

**[1004. Max Consecutive Ones III](https://leetcode.com/problems/max-consecutive-ones-iii/)** (Medium). `nums = [1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0]`, `k = 2`.

Trying every set of `k` zeros to flip is exponential, and every subarray is O(n²). **Key idea:** rephrase it as "longest window with at most `k` zeros". Count zeros in the window and shrink from the left when there are more than `k`.

| right | x | shrink | zeros in window | window | best |
|---|---|---|---|---|---|
| 0 | 1 | - | 0 | [0..0] | 1 |
| 1 | 1 | - | 0 | [0..1] | 2 |
| 2 | 1 | - | 0 | [0..2] | 3 |
| 3 | 0 | - | 1 | [0..3] | 4 |
| 4 | 0 | - | 2 | [0..4] | 5 |
| 5 | 0 | left 0 → 4 | 2 | [4..5] | 5 |
| 6 | 1 | - | 2 | [4..6] | 5 |
| 7 | 1 | - | 2 | [4..7] | 5 |
| 8 | 1 | - | 2 | [4..8] | 5 |
| 9 | 1 | - | 2 | [4..9] | 6 |
| 10 | 0 | left 4 → 5 | 2 | [5..10] | 6 |

Answer `6`. O(n) time, O(1) space. Flipping isn't simulated: the window just holds at most `k` zeros.

**Solution:**

```js
function longestOnes(nums, k) {
  let left = 0;
  let zeros = 0;
  let best = 0;
  for (let right = 0; right < nums.length; right++) {
    if (nums[right] === 0) {
      zeros++;
    }
    while (zeros > k) {                        // too many zeros: shrink
      if (nums[left] === 0) {
        zeros--;
      }
      left++;
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}
```
```python
def longestOnes(nums, k):
    left = 0
    zeros = 0
    best = 0
    for right in range(len(nums)):
        if nums[right] == 0:
            zeros += 1
        while zeros > k:                       # too many zeros: shrink
            if nums[left] == 0:
                zeros -= 1
            left += 1
        best = max(best, right - left + 1)
    return best
```

</details>

<details id="lc-76">
<summary><b>76. Minimum Window Substring</b> (Hard)</summary>

**[76. Minimum Window Substring](https://leetcode.com/problems/minimum-window-substring/)** (Hard). `s = "ADOBECODEBANC"`, `t = "ABC"`.

Checking every substring against `t` is O(n² · alphabet). **Key idea:** grow the window until it contains all of `t`, then shrink from the left while it still does, recording each valid window. A single counter `missing` (letters of `t` not yet covered) tells you validity in O(1).

| right | char | valid windows while shrinking | missing after | best |
|---|---|---|---|---|
| 0 | A | - | 2 | - |
| 1 | D | - | 2 | - |
| 2 | O | - | 2 | - |
| 3 | B | - | 1 | - |
| 4 | E | - | 1 | - |
| 5 | C | `ADOBEC` drop A | 1 | `"ADOBEC"` |
| 6 | O | - | 1 | `"ADOBEC"` |
| 7 | D | - | 1 | `"ADOBEC"` |
| 8 | E | - | 1 | `"ADOBEC"` |
| 9 | B | - | 1 | `"ADOBEC"` |
| 10 | A | `DOBECODEBA` drop D; `OBECODEBA` drop O; `BECODEBA` drop B; `ECODEBA` drop E; `CODEBA` drop C | 1 | `"ADOBEC"` |
| 11 | N | - | 1 | `"ADOBEC"` |
| 12 | C | `ODEBANC` drop O; `DEBANC` drop D; `EBANC` drop E; `BANC` drop B | 1 | `"BANC"` |

Answer `"BANC"`. O(|s| + |t|) time, O(alphabet) space. `missing` counts how many characters of `t` the window still lacks, so checking validity is O(1) instead of comparing two maps.

**Solution:**

```js
function minWindow(s, t) {
  const need = new Map();                      // char -> how many more the window needs (below 0 = extras)
  for (const ch of t) {
    if (need.has(ch)) {
      need.set(ch, need.get(ch) + 1);
    } else {
      need.set(ch, 1);
    }
  }
  let missing = t.length;                      // chars of t the window still lacks
  let left = 0;
  let bestStart = 0;
  let bestLen = Infinity;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];                       // 1. add right
    if (!need.has(ch)) {
      need.set(ch, 0);                         // chars not in t need 0
    }
    if (need.get(ch) > 0) {
      missing--;                               // it covers a char we needed
    }
    need.set(ch, need.get(ch) - 1);
    while (missing === 0) {                    // 2. window covers t: record, then shrink
      if (right - left + 1 < bestLen) {
        bestStart = left;
        bestLen = right - left + 1;
      }
      const out = s[left];
      need.set(out, need.get(out) + 1);
      if (need.get(out) > 0) {
        missing++;                             // dropped a char we needed
      }
      left++;
    }
  }
  if (bestLen === Infinity) {
    return "";
  }
  return s.slice(bestStart, bestStart + bestLen);
}
```
```python
from collections import Counter
from math import inf

def minWindow(s, t):
    need = Counter(t)                          # char -> how many more the window needs (below 0 = extras)
    missing = len(t)                           # chars of t the window still lacks
    left = 0
    bestStart = 0
    bestLen = inf
    for right in range(len(s)):
        ch = s[right]                          # 1. add right
        if need[ch] > 0:                       # Counter gives 0 for chars not in t
            missing -= 1                       # it covers a char we needed
        need[ch] -= 1
        while missing == 0:                    # 2. window covers t: record, then shrink
            if right - left + 1 < bestLen:
                bestStart = left
                bestLen = right - left + 1
            out = s[left]
            need[out] += 1
            if need[out] > 0:
                missing += 1                   # dropped a char we needed
            left += 1
    if bestLen == inf:
        return ""
    return s[bestStart:bestStart + bestLen]
```

</details>

<details id="lc-3413">
<summary><b>3413. Maximum Coins From K Consecutive Bags</b> (Medium)</summary>

**[3413. Maximum Coins From K Consecutive Bags](https://leetcode.com/problems/maximum-coins-from-k-consecutive-bags/)** (Medium).

**Key idea:** Sort intervals by start. The optimal k-length window either starts at some interval's left edge `l` (left-aligned) OR ends at some interval's right edge `r` (right-aligned). Run a sliding window over sorted intervals for both cases.

**Complexity:** O(n log n) time for sorting + O(n) two-pointer sweep, O(1) extra space.

```js
function maximumCoins(coins, k) {
  coins.sort((a, b) => a[0] - b[0]);
  const n = coins.length;
  let ans = 0, cur = 0, j = 0;
  // Case 1: window starts at coins[i][0]
  for (let i = 0; i < n; i++) {
    const end = coins[i][0] + k - 1;
    while (j < n && coins[j][1] <= end) {
      cur += (coins[j][1] - coins[j][0] + 1) * coins[j][2];
      j++;
    }
    let partial = 0;
    if (j < n && coins[j][0] <= end) {
      partial = (end - coins[j][0] + 1) * coins[j][2];
    }
    ans = Math.max(ans, cur + partial);
    if (j > i) cur -= (coins[i][1] - coins[i][0] + 1) * coins[i][2];
    else j = i + 1;
  }
  // Case 2: window ends at coins[i][1]
  cur = 0; j = 0;
  for (let i = 0; i < n; i++) {
    cur += (coins[i][1] - coins[i][0] + 1) * coins[i][2];
    const start = coins[i][1] - k + 1;
    while (coins[j][1] < start) {
      cur -= (coins[j][1] - coins[j][0] + 1) * coins[j][2];
      j++;
    }
    const excess = Math.max(0, start - coins[j][0]) * coins[j][2];
    ans = Math.max(ans, cur - excess);
  }
  return ans;
}
```
```python
def maximumCoins(coins: list[list[int]], k: int) -> int:
    coins.sort()
    n = len(coins)
    ans = cur = j = 0
    for i in range(n):
        end = coins[i][0] + k - 1
        while j < n and coins[j][1] <= end:
            cur += (coins[j][1] - coins[j][0] + 1) * coins[j][2]
            j += 1
        partial = (end - coins[j][0] + 1) * coins[j][2] if j < n and coins[j][0] <= end else 0
        ans = max(ans, cur + partial)
        if j > i:
            cur -= (coins[i][1] - coins[i][0] + 1) * coins[i][2]
        else:
            j = i + 1
    cur = j = 0
    for i in range(n):
        cur += (coins[i][1] - coins[i][0] + 1) * coins[i][2]
        start = coins[i][1] - k + 1
        while coins[j][1] < start:
            cur -= (coins[j][1] - coins[j][0] + 1) * coins[j][2]
            j += 1
        excess = max(0, start - coins[j][0]) * coins[j][2]
        ans = max(ans, cur - excess)
    return ans
```
</details>

<details id="lc-438">
<summary><b>438. Find All Anagrams in a String</b> (Medium)</summary>

**[438. Find All Anagrams in a String](https://leetcode.com/problems/find-all-anagrams-in-a-string/)** (Medium). `s = "abcbac"`, `p = "abc"`.

Return every index of `s` where a substring made of exactly the letters of `p` starts (any order of the letters, each used as often as in `p`). Both strings hold lowercase English letters.

Sorting every substring costs O(n · m log m). **Key idea:** the fixed window of [567](#lc-567), but keep going after a match and save where the window starts. With only 26 letters, two arrays of counts are enough, and comparing them is 26 steps.

| right | char in | char out | window | window counts | matches p? | result |
|---|---|---|---|---|---|---|
| 0 | a | - | `"a"` | {a:1} | no | `[]` |
| 1 | b | - | `"ab"` | {a:1, b:1} | no | `[]` |
| 2 | c | - | `"abc"` | {a:1, b:1, c:1} | **yes** | `[0]` |
| 3 | b | a | `"bcb"` | {b:2, c:1} | no | `[0]` |
| 4 | a | b | `"cba"` | {a:1, b:1, c:1} | **yes** | `[0, 2]` |
| 5 | c | c | `"bac"` | {a:1, b:1, c:1} | **yes** | `[0, 2, 3]` |

Answer `[0, 2, 3]`. O(26 · n + m) time, O(1) extra space besides the result. If `p` is longer than `s`, the counts can never match and the result is empty.

**Solution:**

```js
function findAnagrams(s, p) {
  const letter = (ch) => ch.charCodeAt(0) - 97;        // 'a' -> 0 ... 'z' -> 25
  const need = new Array(26).fill(0);
  const have = new Array(26).fill(0);                  // counts of the letters in the window
  for (const ch of p) need[letter(ch)]++;
  const starts = [];
  for (let right = 0; right < s.length; right++) {
    have[letter(s[right])]++;                          // letter enters on the right
    const left = right - p.length;                     // index of the letter that just left
    if (left >= 0) have[letter(s[left])]--;
    if (need.every((count, i) => count === have[i])) starts.push(left + 1);
  }
  return starts;
}
```
```python
def findAnagrams(s, p):
    need = [0] * 26
    have = [0] * 26                            # counts of the letters in the window
    for ch in p:
        need[ord(ch) - ord('a')] += 1
    starts = []
    for right in range(len(s)):
        have[ord(s[right]) - ord('a')] += 1    # letter enters on the right
        left = right - len(p)                  # index of the letter that just left
        if left >= 0:
            have[ord(s[left]) - ord('a')] -= 1
        if have == need:
            starts.append(left + 1)
    return starts
```

</details>

<!-- solved:end -->

## 4. Prefix sum + hashmap
**Triggers:** "number of subarrays that sum to k", "range sum", "subarray divisible by k", negatives allowed.

**Worked example: [560. Subarray Sum Equals K](https://leetcode.com/problems/subarray-sum-equals-k/)**. `nums = [1, 2, 1, 2, 1]`, `k = 3`.

**Key idea:** `sum(i+1..j) = prefix[j] - prefix[i]`. So a subarray ending here sums to k exactly when some *earlier* prefix equals `prefix - k`. Count earlier prefixes in a hashmap. Start it with `{0: 1}` for the empty prefix.

| i | x | prefix | look for prefix - k | times seen | count | prefix counts after |
|---|---|---|---|---|---|---|
| 0 | 1 | 1 | -2 | 0 | 0 | `{0: 1, -2: 0, 1: 1}` |
| 1 | 2 | 3 | 0 | 1 | 1 | `{0: 1, -2: 0, 1: 1, 3: 1}` |
| 2 | 1 | 4 | 1 | 1 | 2 | `{0: 1, -2: 0, 1: 1, 3: 1, 4: 1}` |
| 3 | 2 | 6 | 3 | 1 | 3 | `{0: 1, -2: 0, 1: 1, 3: 1, 4: 1, 6: 1}` |
| 4 | 1 | 7 | 4 | 1 | 4 | `{0: 1, -2: 0, 1: 1, 3: 1, 4: 1, 6: 1, 7: 1}` |

Answer `4`: `[1,2]`, `[2,1]`, `[1,2]`, `[2,1]`. Works with negative numbers, which a sliding window can't handle.

**Same pattern, different costume** (say the pattern before reading further):
- "Product of the array except self, no division" → prefix products from the left × suffix products from the right ([238](#lc-238)).
- "Number of subarrays with sum divisible by k" → count prefixes by `prefix % k` ([974](#lc-974)).
- "Answer many range-sum queries fast" → precompute `prefix[]` once, each query is `prefix[r+1] - prefix[l]` ([303](#lc-303)).
- "Longest subarray with equal 0s and 1s" → treat 0 as -1, store each prefix's FIRST index ([525](#lc-525)).

**Template:**
```js
// count subarrays summing to k
const seen = new Map();             // prefix sum -> how many times seen
seen.set(0, 1);                     // empty prefix: critical
let prefix = 0;
let count = 0;
for (const x of nums) {
  prefix += x;
  if (seen.has(prefix - k)) {
    count += seen.get(prefix - k);
  }
  if (seen.has(prefix)) {
    seen.set(prefix, seen.get(prefix) + 1);
  } else {
    seen.set(prefix, 1);
  }
}
```
```python
seen = {}                                    # prefix sum -> how many times seen
seen[0] = 1                                  # empty prefix: critical
prefix = 0
count = 0
for x in nums:
    prefix += x
    count += seen.get(prefix - k, 0)
    seen[prefix] = seen.get(prefix, 0) + 1
```
**Traps:** forgetting the `0 → 1` seed (misses subarrays that start at index 0).

<!-- solved:begin -->
### Solved problems for this pattern
Try each one before opening it. Inside: the input, the key idea, a step-by-step trace from running the code, and the solution.

<details id="lc-238">
<summary><b>238. Product of Array Except Self</b> (Medium)</summary>

**[238. Product of Array Except Self](https://leetcode.com/problems/product-of-array-except-self/)** (Medium). `nums = [1, 2, 3, 4]`.

Multiplying everything else for each index is O(n²), and dividing the total breaks on `0` (and is banned). **Key idea:** the answer at `i` is (product of everything left of `i`) × (product of everything right of `i`). One pass left to right writes the left products, one pass right to left multiplies in the right products.

| pass | i | res[i] gets | res after |
|---|---|---|---|
| left → right | 0 | product of left side = 1 | `[1, 1, 1, 1]` |
| left → right | 1 | product of left side = 1 | `[1, 1, 1, 1]` |
| left → right | 2 | product of left side = 2 | `[1, 1, 2, 1]` |
| left → right | 3 | product of left side = 6 | `[1, 1, 2, 6]` |
| right → left | 3 | × product of right side = 1 | `[1, 1, 2, 6]` |
| right → left | 2 | × product of right side = 4 | `[1, 1, 8, 6]` |
| right → left | 1 | × product of right side = 12 | `[1, 12, 8, 6]` |
| right → left | 0 | × product of right side = 24 | `[24, 12, 8, 6]` |

Answer `[24, 12, 8, 6]`. O(n) time, O(1) extra space (the output array doesn't count). No division, so a `0` in the input needs no special case.

**Solution:**

```js
function productExceptSelf(nums) {
  const n = nums.length;
  const res = new Array(n).fill(1);
  let left = 1;
  for (let i = 0; i < n; i++) {                // res[i] = product of nums[0..i-1]
    res[i] = left;
    left *= nums[i];
  }
  let right = 1;
  for (let i = n - 1; i >= 0; i--) {           // times product of nums[i+1..]
    res[i] *= right;
    right *= nums[i];
  }
  return res;
}
```
```python
def productExceptSelf(nums):
    n = len(nums)
    res = [1] * n
    left = 1
    for i in range(n):                         # res[i] = product of nums[:i]
        res[i] = left
        left *= nums[i]
    right = 1
    for i in range(n - 1, -1, -1):             # times product of nums[i+1:]
        res[i] *= right
        right *= nums[i]
    return res
```

</details>

<details id="lc-560">
<summary><b>560. Subarray Sum Equals K</b> (Medium)</summary>

**[560. Subarray Sum Equals K](https://leetcode.com/problems/subarray-sum-equals-k/)** (Medium). This is the worked example at the top of this section, so the step-by-step trace is up there. Full solution:

```js
function subarraySum(nums, k) {
  const seen = new Map([[0, 1]]);              // prefix sum -> times seen; 0 = empty prefix
  let prefix = 0;
  let count = 0;
  for (const x of nums) {
    prefix += x;
    count += seen.get(prefix - k) || 0;        // earlier prefixes that leave exactly k
    seen.set(prefix, (seen.get(prefix) || 0) + 1);
  }
  return count;
}
```
```python
def subarraySum(nums, k):
    seen = {0: 1}                              # prefix sum -> times seen; 0 = empty prefix
    prefix = 0
    count = 0
    for x in nums:
        prefix += x
        count += seen.get(prefix - k, 0)       # earlier prefixes that leave exactly k
        seen[prefix] = seen.get(prefix, 0) + 1
    return count
```

</details>

<details id="lc-42">
<summary><b>42. Trapping Rain Water</b> (Hard)</summary>

**[42. Trapping Rain Water](https://leetcode.com/problems/trapping-rain-water/)** (Hard). `height = [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]`.

For each bar, scanning left and right for the tallest walls is O(n²). **Key idea:** water above bar `i` is `min(tallest on the left, tallest on the right) - height[i]`. Precompute a prefix max from the left and a suffix max from the right, then one pass adds it up.

| i | height | left max (incl. i) | right max (incl. i) | water = min - height | total |
|---|---|---|---|---|---|
| 0 | 0 | 0 | 3 | 0 | 0 |
| 1 | 1 | 1 | 3 | 0 | 0 |
| 2 | 0 | 1 | 3 | 1 | 1 |
| 3 | 2 | 2 | 3 | 0 | 1 |
| 4 | 1 | 2 | 3 | 1 | 2 |
| 5 | 0 | 2 | 3 | 2 | 4 |
| 6 | 1 | 2 | 3 | 1 | 5 |
| 7 | 3 | 3 | 3 | 0 | 5 |
| 8 | 2 | 3 | 2 | 0 | 5 |
| 9 | 1 | 3 | 2 | 1 | 6 |
| 10 | 2 | 3 | 2 | 0 | 6 |
| 11 | 1 | 3 | 1 | 0 | 6 |

Answer `6`. O(n) time, O(n) space. Each bar holds water up to the shorter of the tallest walls on its two sides. (Two pointers do it in O(1) space by moving the side with the smaller max.)

**Solution:**

```js
function trap(height) {
  const n = height.length;
  const leftMax = new Array(n).fill(0);        // tallest bar in height[0..i]
  const rightMax = new Array(n).fill(0);       // tallest bar in height[i..n-1]
  let tallest = 0;
  for (let i = 0; i < n; i++) {
    tallest = Math.max(tallest, height[i]);
    leftMax[i] = tallest;
  }
  tallest = 0;
  for (let i = n - 1; i >= 0; i--) {
    tallest = Math.max(tallest, height[i]);
    rightMax[i] = tallest;
  }
  let total = 0;
  for (let i = 0; i < n; i++) {
    total += Math.min(leftMax[i], rightMax[i]) - height[i];   // water above bar i
  }
  return total;
}
```
```python
def trap(height):
    n = len(height)
    leftMax = [0] * n                          # tallest bar in height[0..i]
    rightMax = [0] * n                         # tallest bar in height[i..n-1]
    tallest = 0
    for i in range(n):
        tallest = max(tallest, height[i])
        leftMax[i] = tallest
    tallest = 0
    for i in range(n - 1, -1, -1):
        tallest = max(tallest, height[i])
        rightMax[i] = tallest
    total = 0
    for i in range(n):
        total += min(leftMax[i], rightMax[i]) - height[i]   # water above bar i
    return total
```

</details>

<details id="lc-974">
<summary><b>974. Subarray Sums Divisible by K</b> (Medium, extra practice)</summary>

**[974. Subarray Sums Divisible by K](https://leetcode.com/problems/subarray-sums-divisible-by-k/)** (Medium, extra practice). `nums = [4, 5, 0, -2, -3, 1]`, `k = 5`.

Summing every subarray is O(n²). **Key idea:** `sum(i+1..j)` is divisible by `k` exactly when `prefix[i]` and `prefix[j]` leave the same remainder mod `k`. Keep only the running remainder, and count prefixes by remainder in `seen` (an array of size `k`, index = remainder); each new prefix pairs with every earlier one that has its remainder. Seed `seen[0] = 1` for the empty prefix.

| i | x | remainder | same remainder seen before | count | seen after (index = remainder) |
|---|---|---|---|---|---|
| 0 | 4 | 4 | 0 | 0 | `[1, 0, 0, 0, 1]` |
| 1 | 5 | 4 | 1 | 1 | `[1, 0, 0, 0, 2]` |
| 2 | 0 | 4 | 2 | 3 | `[1, 0, 0, 0, 3]` |
| 3 | -2 | 2 | 0 | 3 | `[1, 0, 1, 0, 3]` |
| 4 | -3 | 4 | 3 | 6 | `[1, 0, 1, 0, 4]` |
| 5 | 1 | 0 | 1 | 7 | `[2, 0, 1, 0, 4]` |

Answer `7`. O(n) time, O(k) space. Two prefixes with the same remainder bound a subarray whose sum is divisible by `k`. In JS, `-2 % 5` is `-2`, so when the remainder comes out negative, add `k` (Python's `%` already does this).

**Solution:**

```js
function subarraysDivByK(nums, k) {
  const seen = new Array(k).fill(0);           // seen[r] = prefixes so far with remainder r
  seen[0] = 1;                                 // empty prefix
  let remainder = 0;
  let count = 0;
  for (const x of nums) {
    remainder = (remainder + x) % k;
    if (remainder < 0) remainder += k;         // JS: -2 % 5 is -2, make it 3
    count += seen[remainder];                  // pair with every earlier prefix with the same remainder
    seen[remainder]++;
  }
  return count;
}
```
```python
def subarraysDivByK(nums, k):
    seen = [0] * k                             # seen[r] = prefixes so far with remainder r
    seen[0] = 1                                # empty prefix
    remainder = 0
    count = 0
    for x in nums:
        remainder = (remainder + x) % k        # Python's % is never negative
        count += seen[remainder]               # pair with every earlier prefix with the same remainder
        seen[remainder] += 1
    return count
```

</details>

<details id="lc-303">
<summary><b>303. Range Sum Query - Immutable</b> (Easy, extra practice)</summary>

**[303. Range Sum Query - Immutable](https://leetcode.com/problems/range-sum-query-immutable/)** (Easy, extra practice). `nums = [-2, 0, 3, -5, 2, -1]`. Calls: `sumRange(0, 2)`, `sumRange(2, 5)`, `sumRange(0, 5)`.

Summing the range on every call is O(n) per query. **Key idea:** build `prefix` once, where `prefix[i]` is the sum of the first `i` numbers. Then `sumRange(l, r) = prefix[r + 1] - prefix[l]`, O(1) per query.

| step | computation | prefix / result |
|---|---|---|
| build: add -2 | prefix[1] = 0 + (-2) | `[0, -2]` |
| build: add 0 | prefix[2] = -2 + 0 | `[0, -2, -2]` |
| build: add 3 | prefix[3] = -2 + 3 | `[0, -2, -2, 1]` |
| build: add -5 | prefix[4] = 1 + (-5) | `[0, -2, -2, 1, -4]` |
| build: add 2 | prefix[5] = -4 + 2 | `[0, -2, -2, 1, -4, -2]` |
| build: add -1 | prefix[6] = -2 + (-1) | `[0, -2, -2, 1, -4, -2, -3]` |
| `sumRange(0, 2)` | prefix[3] - prefix[0] = 1 - 0 | 1 |
| `sumRange(2, 5)` | prefix[6] - prefix[2] = -3 - (-2) | -1 |
| `sumRange(0, 5)` | prefix[6] - prefix[0] = -3 - 0 | -3 |

Build is O(n) once; every query is O(1). `prefix[i]` is the sum of the first `i` numbers, and the leading `0` means a range starting at index 0 needs no special case.

**Solution:**

```js
class NumArray {
  constructor(nums) {
    this.prefix = [0];                         // prefix[i] = sum of nums[0..i-1]
    for (const x of nums) {
      this.prefix.push(this.prefix[this.prefix.length - 1] + x);
    }
  }

  sumRange(left, right) {
    return this.prefix[right + 1] - this.prefix[left];
  }
}
```
```python
class NumArray:
    def __init__(self, nums):
        self.prefix = [0]                      # prefix[i] = sum of nums[:i]
        for x in nums:
            self.prefix.append(self.prefix[-1] + x)

    def sumRange(self, left, right):
        return self.prefix[right + 1] - self.prefix[left]
```

</details>

<details id="lc-525">
<summary><b>525. Contiguous Array</b> (Medium, extra practice)</summary>

**[525. Contiguous Array](https://leetcode.com/problems/contiguous-array/)** (Medium, extra practice). `nums = [0, 1, 1, 0, 1, 1, 1, 0]`.

Counting 0s and 1s in every subarray is O(n²). **Key idea:** treat `0` as `-1` and keep a running balance. A subarray has equal 0s and 1s exactly when the balance is the same at both of its ends. Store the FIRST index of each balance (seed `0 → -1`); a repeat gives a candidate length.

| i | x | balance | first index of balance | length | best |
|---|---|---|---|---|---|
| 0 | 0 | -1 | new: store 0 | - | 0 |
| 1 | 1 | 0 | seen at -1 | 1 - (-1) = 2 | 2 |
| 2 | 1 | 1 | new: store 2 | - | 2 |
| 3 | 0 | 0 | seen at -1 | 3 - (-1) = 4 | 4 |
| 4 | 1 | 1 | seen at 2 | 4 - 2 = 2 | 4 |
| 5 | 1 | 2 | new: store 5 | - | 4 |
| 6 | 1 | 3 | new: store 6 | - | 4 |
| 7 | 0 | 2 | seen at 5 | 7 - 5 = 2 | 4 |

Answer `4`. O(n) time, O(n) space. Count `0` as `-1`, so equal counts means the same balance twice. Store only the FIRST index of each balance, because the earliest one gives the longest subarray.

**Solution:**

```js
function findMaxLength(nums) {
  const firstIndex = new Map();                // balance -> first index it appeared
  firstIndex.set(0, -1);                       // empty prefix: balance 0 "before" index 0
  let balance = 0;
  let best = 0;
  for (let i = 0; i < nums.length; i++) {
    balance += nums[i] === 1 ? 1 : -1;         // count 0 as -1
    if (firstIndex.has(balance)) {             // same balance twice: equal 0s and 1s between
      best = Math.max(best, i - firstIndex.get(balance));
    } else {
      firstIndex.set(balance, i);              // keep only the FIRST index
    }
  }
  return best;
}
```
```python
def findMaxLength(nums):
    firstIndex = {}                            # balance -> first index it appeared
    firstIndex[0] = -1                         # empty prefix: balance 0 "before" index 0
    balance = 0
    best = 0
    for i in range(len(nums)):
        balance += 1 if nums[i] == 1 else -1   # count 0 as -1
        if balance in firstIndex:              # same balance twice: equal 0s and 1s between
            best = max(best, i - firstIndex[balance])
        else:
            firstIndex[balance] = i            # keep only the FIRST index
    return best
```

</details>

<details id="lc-528">
<summary><b>528. Random Pick with Weight</b> (Medium)</summary>

**[528. Random Pick with Weight](https://leetcode.com/problems/random-pick-with-weight/)** (Medium).

**Key idea:** Build a prefix-sum array `pref` where each index owns a sub-range of width `w[i]`. Pick a uniform random target in `[1, total]` and binary-search for the first `pref[mid] >= target`.

**Complexity:** O(n) constructor, O(log n) `pickIndex`, O(n) space.

```js
class Solution {
  constructor(w) {
    this.pref = [];
    let sum = 0;
    for (const x of w) { sum += x; this.pref.push(sum); }
    this.total = sum;
  }
  pickIndex() {
    const target = Math.floor(Math.random() * this.total) + 1;
    let l = 0, r = this.pref.length - 1;
    while (l < r) {
      const m = (l + r) >> 1;
      if (this.pref[m] < target) l = m + 1;
      else r = m;
    }
    return l;
  }
}
```
```python
import random, bisect

class Solution:
    def __init__(self, w: list[int]):
        self.pref = []
        total = 0
        for x in w:
            total += x
            self.pref.append(total)
        self.total = total

    def pickIndex(self) -> int:
        target = random.randint(1, self.total)
        return bisect.bisect_left(self.pref, target)
```
</details>

<!-- solved:end -->

## 5. Stack / monotonic stack
**Triggers:** matching brackets, "undo", nested structure, **"next greater/smaller element"**, "how many days until warmer", evaluate expressions.

**Worked example: [739. Daily Temperatures](https://leetcode.com/problems/daily-temperatures/)**. `temps = [73, 74, 75, 71, 69, 72, 76, 73]`.

Brute force scans forward from every day: O(n²). **Key idea:** keep a stack of days still *waiting* for a warmer day. Their temperatures never go up from bottom to top. A warmer day pops (answers) every cooler day on top.

| day | temp | pops (answered now) | stack after (temps) |
|---|---|---|---|
| 0 | 73 | - | [73] |
| 1 | 74 | day 0 (73) waits 1 | [74] |
| 2 | 75 | day 1 (74) waits 1 | [75] |
| 3 | 71 | - | [75, 71] |
| 4 | 69 | - | [75, 71, 69] |
| 5 | 72 | day 4 (69) waits 1; day 3 (71) waits 2 | [75, 72] |
| 6 | 76 | day 5 (72) waits 1; day 2 (75) waits 4 | [76] |
| 7 | 73 | - | [76, 73] |

Answer `[1, 1, 4, 2, 1, 1, 0, 0]`. Days left on the stack never get a warmer day, so they stay 0.

**Same pattern, different costume** (say the pattern before reading further):
- "Is this bracket string valid?" → push openers, pop on the matching closer ([20](#lc-20)).
- "Next greater element for each number" → the same monotonic stack as above ([496](#lc-496)).
- "Stack with getMin() in O(1)" → a second stack holding the minimum so far ([155](#lc-155)).
- "Evaluate this expression / decode `3[a2[c]]`" → stack of partial results ([150](#lc-150), [394](#lc-394)).

**True on every pass** (top of the loop): `st` holds exactly the days before `i` that have no warmer day yet, and their temperatures never rise from bottom to top.

**Template:**
```js
// next greater element (store INDICES)
const res = new Array(n).fill(0);
const st = [];                       // st holds INDICES
for (let i = 0; i < n; i++) {
  while (st.length > 0 && temps[i] > temps[st[st.length - 1]]) {
    const j = st.pop();
    res[j] = i - j;
  }
  st.push(i);
}
```
```python
res = [0] * len(temps)
st = []                                      # st holds INDICES
for i in range(len(temps)):
    while len(st) > 0 and temps[i] > temps[st[-1]]:
        j = st.pop()
        res[j] = i - j
    st.append(i)
```
**Traps:** `st[st.length - 1]` for peek. Check `st.length > 0` before popping. Python: `st[-1]`, and check `len(st) > 0` before `st.pop()`.

**Monotonic deque** (the stack's sliding-window cousin): "max/min of every window of size k" (239), "longest window
where max - min ≤ limit" (1438, Uber 2026). Keep indices whose values are decreasing; drop from the front when they
leave the window. JS has no deque, so use an array plus a `head` index (the BFS trick).
```js
const dq = [];                       // indices, values decreasing
let head = 0;                        // dq[head] is the front
const res = [];
for (let i = 0; i < nums.length; i++) {
  while (dq.length > head && nums[dq[dq.length - 1]] <= nums[i]) {
    dq.pop();                        // drop smaller from the back
  }
  dq.push(i);
  if (dq[head] <= i - k) {
    head++;                          // front left the window
  }
  if (i >= k - 1) {
    res.push(nums[dq[head]]);        // front = window max
  }
}
```
```python
from collections import deque
dq = deque()                                 # indices, values decreasing
res = []
for i in range(len(nums)):
    while len(dq) > 0 and nums[dq[-1]] <= nums[i]:
        dq.pop()                             # drop smaller from the back
    dq.append(i)
    if dq[0] <= i - k:
        dq.popleft()                         # front left the window
    if i >= k - 1:
        res.append(nums[dq[0]])              # front = window max
```

**Deque example** ([239. Sliding Window Maximum](https://leetcode.com/problems/sliding-window-maximum/), `nums = [1, 3, -1, -3, 5, 3, 6, 7]`, `k = 3`): a new value removes every smaller value from the back, because they can never be a maximum again. The front is always the window's maximum.

| i | x | deque after (values) | window max |
|---|---|---|---|
| 0 | 1 | [1] | - |
| 1 | 3 | [3] | - |
| 2 | -1 | [3, -1] | 3 |
| 3 | -3 | [3, -1, -3] | 3 |
| 4 | 5 | [5] | 5 |
| 5 | 3 | [5, 3] | 5 |
| 6 | 6 | [6] | 6 |
| 7 | 7 | [7] | 7 |

Answer `[3, 3, 5, 5, 6, 7]`.

<!-- solved:begin -->
### Solved problems for this pattern
Try each one before opening it. Inside: the input, the key idea, a step-by-step trace from running the code, and the solution.

<details id="lc-20">
<summary><b>20. Valid Parentheses</b> (Easy)</summary>

**[20. Valid Parentheses](https://leetcode.com/problems/valid-parentheses/)** (Easy). `s = "{[]()}"`.

Repeatedly deleting `()`, `[]`, `{}` pairs until nothing changes is O(n²). **Key idea:** a closer must match the most recent unmatched opener, and "most recent" is a stack. Push openers; on a closer, pop and compare. Valid only if every pop matched and the stack ends empty.

| i | char | action | stack after |
|---|---|---|---|
| 0 | { | opener: push | `"{"` |
| 1 | [ | opener: push | `"{["` |
| 2 | ] | pop `[`, matches | `"{"` |
| 3 | ( | opener: push | `"{("` |
| 4 | ) | pop `(`, matches | `"{"` |
| 5 | } | pop `{`, matches | `""` |

Answer `True`: every closer matched the most recent opener and the stack ended empty. O(n) time, O(n) space. For `"([)]"` the `)` pops `[` and fails at once; for `"(("` the loop finishes but the stack isn't empty.

**Solution:**

```js
function isValid(s) {
  const pairs = { ")": "(", "]": "[", "}": "{" };   // closer -> its opener
  const stack = [];
  for (const ch of s) {
    if (ch in pairs) {                               // closer: must match the latest opener
      if (stack.length === 0 || stack.pop() !== pairs[ch]) return false;
    } else {
      stack.push(ch);                                // opener: wait for its closer
    }
  }
  return stack.length === 0;                         // leftover openers are unmatched
}
```
```python
def isValid(s):
    pairs = {")": "(", "]": "[", "}": "{"}            # closer -> its opener
    stack = []
    for ch in s:
        if ch in pairs:                               # closer: must match the latest opener
            if len(stack) == 0 or stack.pop() != pairs[ch]:
                return False
        else:
            stack.append(ch)                          # opener: wait for its closer
    return len(stack) == 0                            # leftover openers are unmatched
```

</details>

<details id="lc-155">
<summary><b>155. Min Stack</b> (Medium)</summary>

**[155. Min Stack](https://leetcode.com/problems/min-stack/)** (Medium). Calls: `push(-2)`, `push(0)`, `push(-3)`, `getMin()`, `pop()`, `top()`, `getMin()`.

Scanning the stack for the minimum is O(n). **Key idea:** keep a second stack where each entry is the minimum *at that height*. Push and pop both stacks together, so the current minimum is always on top. `mins` starts with `inf` (the min of an empty stack), so every push is just `min(val, getMin())` with no empty-stack check.

| call | returns | stack | mins (`inf`, then min so far at each depth) |
|---|---|---|---|
| push(-2) | - | `[-2]` | `[inf, -2]` |
| push(0) | - | `[-2, 0]` | `[inf, -2, -2]` |
| push(-3) | - | `[-2, 0, -3]` | `[inf, -2, -2, -3]` |
| getMin() | -3 | `[-2, 0, -3]` | `[inf, -2, -2, -3]` |
| pop() | - | `[-2, 0]` | `[inf, -2, -2]` |
| top() | 0 | `[-2, 0]` | `[inf, -2, -2]` |
| getMin() | -2 | `[-2, 0]` | `[inf, -2, -2]` |

Every operation is O(1): the minimum for any stack height is stored next to it.

**Solution:**

```js
class MinStack {
  constructor() {
    this.stack = [];
    this.mins = [Infinity];                    // sentinel: the min of an empty stack
  }

  push(val) {
    this.stack.push(val);
    this.mins.push(Math.min(val, this.getMin())); // min so far at this height
  }

  pop() {
    this.stack.pop();
    this.mins.pop();                           // both stacks shrink together
  }

  top() {
    return this.stack[this.stack.length - 1];
  }

  getMin() {
    return this.mins[this.mins.length - 1];
  }
}
```
```python
class MinStack:
    def __init__(self):
        self.stack = []
        self.mins = [float("inf")]             # sentinel: the min of an empty stack

    def push(self, val):
        self.stack.append(val)
        self.mins.append(min(val, self.getMin()))  # min so far at this height

    def pop(self):
        self.stack.pop()
        self.mins.pop()                        # both stacks shrink together

    def top(self):
        return self.stack[-1]

    def getMin(self):
        return self.mins[-1]
```

</details>

<details id="lc-739">
<summary><b>739. Daily Temperatures</b> (Medium)</summary>

**[739. Daily Temperatures](https://leetcode.com/problems/daily-temperatures/)** (Medium). This is the worked example at the top of this section, so the step-by-step trace is up there. Full solution:

```js
function dailyTemperatures(temperatures) {
  const answer = new Array(temperatures.length).fill(0);
  const waiting = [];                          // indices of days still waiting for a warmer day
  for (let today = 0; today < temperatures.length; today++) {
    // today is warmer than the top waiting day -> that day's wait is over
    while (waiting.length > 0 && temperatures[today] > temperatures[waiting[waiting.length - 1]]) {
      const colderDay = waiting.pop();
      answer[colderDay] = today - colderDay;
    }
    waiting.push(today);
  }
  return answer;
}
```
```python
def dailyTemperatures(temperatures):
    answer = [0] * len(temperatures)
    waiting = []                               # indices of days still waiting for a warmer day
    for today in range(len(temperatures)):
        # today is warmer than the top waiting day -> that day's wait is over
        while len(waiting) > 0 and temperatures[today] > temperatures[waiting[-1]]:
            colderDay = waiting.pop()
            answer[colderDay] = today - colderDay
        waiting.append(today)
    return answer
```

</details>

<details id="lc-735">
<summary><b>735. Asteroid Collision</b> (Medium)</summary>

**[735. Asteroid Collision](https://leetcode.com/problems/asteroid-collision/)** (Medium). `asteroids = [5, 10, -5, 7, -7, -12]` (sign is direction: positive moves right, negative moves left).

Simulating the whole row again after every crash is O(n²). **Key idea:** survivors so far sit on a stack. A new left-mover can only hit right-movers on top of the stack, so it keeps popping smaller ones until it dies, ties, or reaches something it can't hit.

| asteroid | collisions | stack after |
|---|---|---|
| 5 | no collision: push | `[5]` |
| 10 | no collision: push | `[5, 10]` |
| -5 | -5 explodes on 10 | `[5, 10]` |
| 7 | no collision: push | `[5, 10, 7]` |
| -7 | 7 and -7 both explode | `[5, 10]` |
| -12 | 10 explodes; 5 explodes | `[-12]` |

Answer `[-12]`. O(n) time (each asteroid is pushed and popped at most once), O(n) space. Only a left-moving asteroid meeting a right-moving one on top of the stack collides. Each crash is two rules: if the top is not bigger, the top explodes; if the top is not smaller, the new asteroid explodes (a tie triggers both).

**Solution:**

```js
function asteroidCollision(asteroids) {
  const stack = [];                            // survivors so far
  for (const asteroid of asteroids) {
    let alive = true;
    while (alive && asteroid < 0 && stack.length > 0 && stack[stack.length - 1] > 0) {   // head-on: top moves right, asteroid moves left
      const top = stack[stack.length - 1];
      const size = -asteroid;
      if (top <= size) {
        stack.pop();                           // top is not bigger: top explodes
      }
      if (top >= size) {
        alive = false;                         // top is not smaller: asteroid explodes
      }
    }
    if (alive) {
      stack.push(asteroid);
    }
  }
  return stack;
}
```
```python
def asteroidCollision(asteroids):
    stack = []                                 # survivors so far
    for asteroid in asteroids:
        alive = True
        while alive and asteroid < 0 and len(stack) > 0 and stack[-1] > 0:   # head-on: top moves right, asteroid moves left
            top = stack[-1]
            size = -asteroid
            if top <= size:
                stack.pop()                    # top is not bigger: top explodes
            if top >= size:
                alive = False                  # top is not smaller: asteroid explodes
        if alive:
            stack.append(asteroid)
    return stack
```

</details>

<details id="lc-239">
<summary><b>239. Sliding Window Maximum</b> (Hard)</summary>

**[239. Sliding Window Maximum](https://leetcode.com/problems/sliding-window-maximum/)** (Hard). This is the worked example at the top of this section, so the step-by-step trace is up there. Full solution:

```js
function maxSlidingWindow(nums, k) {
  const dq = [];                               // indices, values decreasing
  const res = [];
  let head = 0;                                // dq[head] is the front
  for (let i = 0; i < nums.length; i++) {
    while (dq.length > head && nums[dq[dq.length - 1]] <= nums[i]) {   // smaller values can never be a max again
      dq.pop();
    }
    dq.push(i);
    if (dq[head] <= i - k) {                   // front left the window
      head++;
    }
    if (i >= k - 1) {
      res.push(nums[dq[head]]);
    }
  }
  return res;
}
```
```python
from collections import deque

def maxSlidingWindow(nums, k):
    dq = deque()                               # indices, values decreasing
    res = []
    for i in range(len(nums)):
        while len(dq) > 0 and nums[dq[-1]] <= nums[i]:   # smaller values can never be a max again
            dq.pop()
        dq.append(i)
        if dq[0] <= i - k:                     # front left the window
            dq.popleft()
        if i >= k - 1:
            res.append(nums[dq[0]])
    return res
```

</details>

<details id="lc-150">
<summary><b>150. Evaluate Reverse Polish Notation</b> (Medium, extra practice)</summary>

**[150. Evaluate Reverse Polish Notation](https://leetcode.com/problems/evaluate-reverse-polish-notation/)** (Medium, extra practice). `tokens = ["10", "6", "9", "3", "+", "-11", "*", "/", "*", "17", "+", "5", "+"]`.

There's no slow way worth discussing: the lesson is the stack and the division rule. **Key idea:** numbers go on a stack; an operator pops the top two (`b` first, then `a`), computes `a op b` with a small operator table (no if-chain), and pushes the result. Division must truncate toward zero, which Python's `//` does not do for negatives.

| token | action | stack after |
|---|---|---|
| `10` | push | `[10]` |
| `6` | push | `[10, 6]` |
| `9` | push | `[10, 6, 9]` |
| `3` | push | `[10, 6, 9, 3]` |
| `+` | 9 + 3 = 12 | `[10, 6, 12]` |
| `-11` | push | `[10, 6, 12, -11]` |
| `*` | 12 * -11 = -132 | `[10, 6, -132]` |
| `/` | 6 / -132 = 0 (truncated; floor would give -1) | `[10, 0]` |
| `*` | 10 * 0 = 0 | `[0]` |
| `17` | push | `[0, 17]` |
| `+` | 0 + 17 = 17 | `[17]` |
| `5` | push | `[17, 5]` |
| `+` | 17 + 5 = 22 | `[22]` |

Answer `22`. O(n) time, O(n) space. Pop `b` first, then `a`, so `a / b` keeps the right order. Division truncates toward zero: Python's `//` floors, so use `int(a / b)` (JS: `Math.trunc`).

**Solution:**

```js
const OPS = {
  "+": (a, b) => a + b,
  "-": (a, b) => a - b,
  "*": (a, b) => a * b,
  "/": (a, b) => Math.trunc(a / b),        // truncate toward zero
};

function evalRPN(tokens) {
  const stack = [];
  for (const token of tokens) {
    if (token in OPS) {
      const b = stack.pop();                // b is on top, so pop it first
      const a = stack.pop();
      stack.push(OPS[token](a, b));
    } else {
      stack.push(Number(token));
    }
  }
  return stack[0];
}
```
```python
OPS = {
    "+": lambda a, b: a + b,
    "-": lambda a, b: a - b,
    "*": lambda a, b: a * b,
    "/": lambda a, b: int(a / b),           # truncate toward zero, not floor
}

def evalRPN(tokens):
    stack = []
    for token in tokens:
        if token in OPS:
            b = stack.pop()                 # b is on top, so pop it first
            a = stack.pop()
            stack.append(OPS[token](a, b))
        else:
            stack.append(int(token))
    return stack[0]
```

</details>

<details id="lc-394">
<summary><b>394. Decode String</b> (Medium, extra practice)</summary>

**[394. Decode String](https://leetcode.com/problems/decode-string/)** (Medium, extra practice). `s = "3[a2[c]]"`.

Expanding the innermost bracket and rescanning the string repeats work for every nesting level. **Key idea:** read left to right with a stack. On `[`, save the string built so far and the repeat count, then start fresh. On `]`, pop them and set `current = before + current × times`.

| char | action | count | current | stack of (string before, count) |
|---|---|---|---|---|
| `3` | digit: build count | 3 | `""` | `[]` |
| `[` | save (`""`, 3), start fresh | 0 | `""` | `[("", 3)]` |
| `a` | letter: append | 0 | `"a"` | `[("", 3)]` |
| `2` | digit: build count | 2 | `"a"` | `[("", 3)]` |
| `[` | save (`"a"`, 2), start fresh | 0 | `""` | `[("", 3), ("a", 2)]` |
| `c` | letter: append | 0 | `"c"` | `[("", 3), ("a", 2)]` |
| `]` | pop (`"a"`, 2): `"a"` + `"c"` × 2 | 0 | `"acc"` | `[("", 3)]` |
| `]` | pop (`""`, 3): `""` + `"acc"` × 3 | 0 | `"accaccacc"` | `[]` |

Answer `"accaccacc"`. O(output length) time and space. Each `[` saves the outer string and its count; each `]` repeats the inner string and glues it back onto the outer one.

**Solution:**

```js
function decodeString(s) {
  const stack = [];                            // stack of [stringBefore, count]
  let current = "";
  let count = 0;
  for (const ch of s) {
    if (ch >= "0" && ch <= "9") {
      count = count * 10 + Number(ch);         // counts can have several digits
    } else if (ch === "[") {
      stack.push([current, count]);            // save the outer string and its count
      current = "";
      count = 0;
    } else if (ch === "]") {
      const [before, times] = stack.pop();
      current = before + current.repeat(times); // repeat inside, glue onto outside
    } else {
      current += ch;
    }
  }
  return current;
}
```
```python
def decodeString(s):
    stack = []                                 # stack of (stringBefore, count)
    current = ""
    count = 0
    for ch in s:
        if ch.isdigit():
            count = count * 10 + int(ch)       # counts can have several digits
        elif ch == "[":
            stack.append((current, count))     # save the outer string and its count
            current = ""
            count = 0
        elif ch == "]":
            before, times = stack.pop()
            current = before + current * times  # repeat inside, glue onto outside
        else:
            current += ch
    return current
```

</details>

<details id="lc-496">
<summary><b>496. Next Greater Element I</b> (Easy, extra practice)</summary>

**[496. Next Greater Element I](https://leetcode.com/problems/next-greater-element-i/)** (Easy, extra practice). `nums1 = [4, 1, 2]`, `nums2 = [1, 3, 4, 2]`.

For each `nums1` value, finding it in `nums2` and scanning right is O(n · m). **Key idea:** one monotonic-stack pass over `nums2` finds the next greater element of every value (a bigger value pops and answers the smaller ones waiting on the stack). Store answers in a map, then look up `nums1`.

| x in nums2 | answered now | stack after | next greater map |
|---|---|---|---|
| 1 | - | `[1]` | `{}` |
| 3 | 1 → 3 | `[3]` | `{1: 3}` |
| 4 | 3 → 4 | `[4]` | `{1: 3, 3: 4}` |
| 2 | - | `[4, 2]` | `{1: 3, 3: 4}` |

Answer `[-1, 3, -1]`: look up each `nums1` value in the map, `-1` if it was never answered. O(n + m) time, O(n) space.

**Solution:**

```js
function nextGreaterElement(nums1, nums2) {
  const nextGreater = new Map();               // value -> first bigger value to its right
  const stack = [];                            // values still waiting, decreasing
  for (const x of nums2) {
    while (stack.length > 0 && x > stack[stack.length - 1]) {
      nextGreater.set(stack.pop(), x);         // x answers every smaller value it pops
    }
    stack.push(x);
  }
  return nums1.map((x) => (nextGreater.has(x) ? nextGreater.get(x) : -1));  // -1 = never answered
}
```
```python
def nextGreaterElement(nums1, nums2):
    nextGreater = {}                           # value -> first bigger value to its right
    stack = []                                 # values still waiting, decreasing
    for x in nums2:
        while len(stack) > 0 and x > stack[-1]:
            nextGreater[stack.pop()] = x       # x answers every smaller value it pops
        stack.append(x)
    return [nextGreater.get(x, -1) for x in nums1]   # -1 = never answered
```

</details>

<details id="lc-1249">
<summary><b>1249. Minimum Remove to Make Valid Parentheses</b> (Medium)</summary>

**[1249. Minimum Remove to Make Valid Parentheses](https://leetcode.com/problems/minimum-remove-to-make-valid-parentheses/)** (Medium).

**Key idea:** Push indices of `(` onto a stack. When seeing `)`, pop if stack is non-empty, otherwise mark this `)` for removal. After the pass, every index still in the stack is an unmatched `(` — mark those for removal too.

**Complexity:** O(n) time, O(n) space.

```js
function minRemoveToMakeValid(s) {
  const chars = [...s];
  const stack = [];
  for (let i = 0; i < chars.length; i++) {
    if (chars[i] === '(') stack.push(i);
    else if (chars[i] === ')') {
      if (stack.length) stack.pop();
      else chars[i] = '';
    }
  }
  for (const idx of stack) chars[idx] = '';
  return chars.join('');
}
```
```python
def minRemoveToMakeValid(s: str) -> str:
    chars = list(s)
    stack = []
    for i, ch in enumerate(chars):
        if ch == '(':
            stack.append(i)
        elif ch == ')':
            if stack:
                stack.pop()
            else:
                chars[i] = ''
    for idx in stack:
        chars[idx] = ''
    return ''.join(chars)
```
</details>

<details id="lc-1438">
<summary><b>1438. Longest Continuous Subarray With Absolute Diff Less Than or Equal to Limit</b> (Medium)</summary>

**[1438. Longest Continuous Subarray With Absolute Diff Less Than or Equal to Limit](https://leetcode.com/problems/longest-continuous-subarray-with-absolute-diff-less-than-or-equal-to-limit/)** (Medium).

**Key idea:** Maintain two monotonic deques over the sliding window: `maxD` (decreasing, front = window max) and `minD` (increasing, front = window min). Whenever `maxD[0] - minD[0] > limit`, shrink `l` and pop expired fronts.

**Complexity:** O(n) time (each index enters/leaves each deque once), O(n) space.

```js
function longestSubarray(nums, limit) {
  const maxD = [], minD = [];
  let maxH = 0, minH = 0, l = 0, best = 0;
  for (let r = 0; r < nums.length; r++) {
    while (maxD.length > maxH && nums[maxD[maxD.length - 1]] <= nums[r]) maxD.pop();
    maxD.push(r);
    while (minD.length > minH && nums[minD[minD.length - 1]] >= nums[r]) minD.pop();
    minD.push(r);
    while (nums[maxD[maxH]] - nums[minD[minH]] > limit) {
      l++;
      if (maxD[maxH] < l) maxH++;
      if (minD[minH] < l) minH++;
    }
    best = Math.max(best, r - l + 1);
  }
  return best;
}
```
```python
from collections import deque

def longestSubarray(nums: list[int], limit: int) -> int:
    max_d, min_d = deque(), deque()
    l = best = 0
    for r, x in enumerate(nums):
        while max_d and nums[max_d[-1]] <= x:
            max_d.pop()
        max_d.append(r)
        while min_d and nums[min_d[-1]] >= x:
            min_d.pop()
        min_d.append(r)
        while nums[max_d[0]] - nums[min_d[0]] > limit:
            l += 1
            if max_d[0] < l:
                max_d.popleft()
            if min_d[0] < l:
                min_d.popleft()
        best = max(best, r - l + 1)
    return best
```
</details>


<details id="lc-227">
<summary><b>227. Basic Calculator II</b> (Medium)</summary>

**[227. Basic Calculator II](https://leetcode.com/problems/basic-calculator-ii/)** (Medium).

**Key idea:** Track the previous operator `op` and current number `num`. On each new operator (or end of string): push `+num` or `-num` to the stack; for `*` and `/`, immediately pop and combine with `num` (truncating division toward zero). Sum the stack at the end.

**Complexity:** O(n) time, O(n) space (or O(1) space with `lastNum` variable).

```js
function calculate(s) {
  const stack = [];
  let num = 0, op = '+';
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch >= '0' && ch <= '9') num = num * 10 + (ch.charCodeAt(0) - 48);
    if ((ch !== ' ' && (ch < '0' || ch > '9')) || i === s.length - 1) {
      if (op === '+') stack.push(num);
      else if (op === '-') stack.push(-num);
      else if (op === '*') stack.push(stack.pop() * num);
      else if (op === '/') stack.push(Math.trunc(stack.pop() / num));
      op = ch;
      num = 0;
    }
  }
  return stack.reduce((a, b) => a + b, 0);
}
```
```python
def calculate(s: str) -> int:
    stack, num, op = [], 0, '+'
    for i, ch in enumerate(s):
        if ch.isdigit():
            num = num * 10 + int(ch)
        if (not ch.isdigit() and ch != ' ') or i == len(s) - 1:
            if op == '+':
                stack.append(num)
            elif op == '-':
                stack.append(-num)
            elif op == '*':
                stack.append(stack.pop() * num)
            elif op == '/':
                stack.append(int(stack.pop() / num))
            op = ch
            num = 0
    return sum(stack)
```
</details>

<details id="lc-84">
<summary><b>84. Largest Rectangle in Histogram</b> (Hard)</summary>

**[84. Largest Rectangle in Histogram](https://leetcode.com/problems/largest-rectangle-in-histogram/)** (Hard).

**Key idea:** Maintain a monotonic increasing stack of bar indices. When a shorter bar arrives at index `i` (append sentinel height `0` at the end), pop taller bars: each popped bar `h` extends from the new stack top + 1 to `i - 1`.

**Complexity:** O(n) time, O(n) space.

```js
function largestRectangleArea(heights) {
  const stack = [];
  let best = 0;
  for (let i = 0; i <= heights.length; i++) {
    const h = i === heights.length ? 0 : heights[i];
    while (stack.length && heights[stack[stack.length - 1]] > h) {
      const height = heights[stack.pop()];
      const width = stack.length ? i - stack[stack.length - 1] - 1 : i;
      best = Math.max(best, height * width);
    }
    stack.push(i);
  }
  return best;
}
```
```python
def largestRectangleArea(heights: list[int]) -> int:
    stack, best = [], 0
    for i in range(len(heights) + 1):
        h = 0 if i == len(heights) else heights[i]
        while stack and heights[stack[-1]] > h:
            height = heights[stack.pop()]
            width = i - stack[-1] - 1 if stack else i
            best = max(best, height * width)
        stack.append(i)
    return best
```
</details>

<!-- solved:end -->

## 6. Binary search
**Triggers:** sorted input, "find first/last position", "minimum X such that condition holds", O(log n) demanded, huge answer range (10⁹).

**Worked example: [875. Koko Eating Bananas](https://leetcode.com/problems/koko-eating-bananas/)**. `piles = [3, 6, 7, 11]`, `h = 8` hours.

**Key idea:** you aren't searching an array, you're searching the *answer*. If speed `s` works, every faster speed also works. That `no no no yes yes yes` shape means binary search finds the first `yes`. The check is `hours(s) = Σ ceil(pile / s) ≤ h`.

| lo | hi | mid (speed) | hours needed | finishes in ≤ 8? |
|---|---|---|---|---|
| 1 | 11 | 6 | 6 | yes → hi = mid |
| 1 | 6 | 3 | 10 | no → lo = mid + 1 |
| 4 | 6 | 5 | 8 | yes → hi = mid |
| 4 | 5 | 4 | 8 | yes → hi = mid |

Answer `4`. 4 checks instead of trying all 11 speeds; for speeds up to 10⁹ it's ~30 checks.

**Same pattern, different costume** (say the pattern before reading further):
- "Find target in a sorted array" → classic search ([704](#lc-704)).
- "Search a sorted array that was rotated" → one half is always sorted; decide which side holds the target ([33](#lc-33)).
- "Least ship capacity to deliver all packages within D days" → binary search the capacity ([1011](#lc-1011)).
- "Value for key at timestamp ≤ t" → binary search inside each key's sorted history ([981](#lc-981)).

**True on every pass** (top of the loop): `ok` is false for every index before `lo` and true for every index from `hi` up to `n - 1`.

**Template:**
```js
// Template: find the FIRST index where ok(i) is true (ok must go F F F T T T)
let lo = 0;
let hi = n;                               // hi = n means "not found"
while (lo < hi) {
  const mid = Math.floor((lo + hi) / 2);
  if (ok(mid)) {
    hi = mid;
  } else {
    lo = mid + 1;
  }
}
return lo;

// Binary search on the ANSWER (Koko): lo = smallest possible answer, hi = largest,
// ok(speed) = "can finish in h hours at this speed?"
```
```python
lo = 0
hi = n                                       # hi = n means "not found"
while lo < hi:
    mid = (lo + hi) // 2                     # Python ints never overflow
    if ok(mid):
        hi = mid
    else:
        lo = mid + 1
return lo
# Stdlib shortcut on a sorted list: bisect_left(arr, x) = first index with arr[i] >= x
```
**Traps:** JS: always `Math.floor((lo + hi) / 2)`. Without `Math.floor`, `mid` is a fraction like `2.5`. (You may see `(lo + hi) >> 1` in other people's code: it breaks for numbers above 2³¹.) Infinite loops come from `lo = mid` (in this template `lo` always moves to `mid + 1`). Python: no overflow, just use `//`.

<!-- solved:begin -->
### Solved problems for this pattern
Try each one before opening it. Inside: the input, the key idea, a step-by-step trace from running the code, and the solution.

<details id="lc-704">
<summary><b>704. Binary Search</b> (Easy)</summary>

**[704. Binary Search](https://leetcode.com/problems/binary-search/)** (Easy). `nums = [-1, 0, 3, 5, 9, 12]`, `target = 5`.

A linear scan is O(n) and ignores that the array is sorted. **Key idea:** compare with the middle element; since the array is sorted, one comparison rules out half of what's left.

| lo | hi | mid | nums[mid] | action |
|---|---|---|---|---|
| 0 | 5 | 2 | 3 | 3 < 5 → lo = 3 |
| 3 | 5 | 4 | 9 | 9 > 5 → hi = 3 |
| 3 | 3 | 3 | 5 | **found** |

Answer `3`. O(log n) time, O(1) space. With `lo <= hi` and `mid ± 1`, the range shrinks every step, and `lo > hi` means not found.

**Solution:**

```js
function search(nums, target) {
  let lo = 0;
  let hi = nums.length - 1;
  while (lo <= hi) {                           // [lo, hi] is still unchecked
    const mid = Math.floor((lo + hi) / 2);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) {
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return -1;
}
```
```python
def search(nums, target):
    lo = 0
    hi = len(nums) - 1
    while lo <= hi:                            # [lo, hi] is still unchecked
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1
```

</details>

<details id="lc-33">
<summary><b>33. Search in Rotated Sorted Array</b> (Medium)</summary>

**[33. Search in Rotated Sorted Array](https://leetcode.com/problems/search-in-rotated-sorted-array/)** (Medium). `nums = [4, 5, 6, 7, 0, 1, 2]`, `target = 0`.

A linear scan is O(n); finding the rotation point first and then searching works but takes two searches. **Key idea:** split at `mid` and at least one half is sorted (check `nums[lo] <= nums[mid]`). If the target lies within that sorted half's range, search there; otherwise search the other half.

| lo | hi | mid | nums[mid] | sorted half | action |
|---|---|---|---|---|---|
| 0 | 6 | 3 | 7 | left `4..7` | 0 not inside → lo = 4 |
| 4 | 6 | 5 | 1 | left `0..1` | 0 inside → hi = 4 |
| 4 | 4 | 4 | 0 | - | **found** |

Answer `4`. O(log n) time, O(1) space. Only the sorted half supports a range check, so test the target against that half and go to the other half if it isn't there. Both range checks use `<=` on both ends: `nums[mid] === target` was already ruled out, so there is no strict-vs-inclusive edge to remember.

**Solution:**

```js
function search(nums, target) {
  let lo = 0;
  let hi = nums.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (nums[mid] === target) return mid;
    if (nums[lo] <= nums[mid]) {               // left half [lo..mid] is sorted
      if (nums[lo] <= target && target <= nums[mid]) {
        hi = mid - 1;                          // target is inside it → go left
      } else {
        lo = mid + 1;
      }
    } else {                                   // right half [mid..hi] is sorted
      if (nums[mid] <= target && target <= nums[hi]) {
        lo = mid + 1;                          // target is inside it → go right
      } else {
        hi = mid - 1;
      }
    }
  }
  return -1;
}
```
```python
def search(nums, target):
    lo = 0
    hi = len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[lo] <= nums[mid]:              # left half [lo..mid] is sorted
            if nums[lo] <= target <= nums[mid]:
                hi = mid - 1                   # target is inside it → go left
            else:
                lo = mid + 1
        else:                                  # right half [mid..hi] is sorted
            if nums[mid] <= target <= nums[hi]:
                lo = mid + 1                   # target is inside it → go right
            else:
                hi = mid - 1
    return -1
```

</details>

<details id="lc-875">
<summary><b>875. Koko Eating Bananas</b> (Medium)</summary>

**[875. Koko Eating Bananas](https://leetcode.com/problems/koko-eating-bananas/)** (Medium). This is the worked example at the top of this section, so the step-by-step trace is up there. Full solution:

```js
function minEatingSpeed(piles, h) {
  function canFinish(speed) {                  // at this speed, is every pile eaten within h hours?
    let hours = 0;
    for (const pile of piles) {
      hours += Math.ceil(pile / speed);        // pile 7 at speed 3 -> 3 hours
    }
    return hours <= h;
  }

  let lo = 1;                                  // slowest possible speed
  let hi = Math.max(...piles);                 // fast enough: one pile per hour
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (canFinish(mid)) {
      hi = mid;                                // mid works: try slower
    } else {
      lo = mid + 1;                            // too slow: go faster
    }
  }
  return lo;
}
```
```python
import math

def minEatingSpeed(piles, h):
    def canFinish(speed):                      # at this speed, is every pile eaten within h hours?
        hours = 0
        for pile in piles:
            hours += math.ceil(pile / speed)   # pile 7 at speed 3 -> 3 hours
        return hours <= h

    lo = 1                                     # slowest possible speed
    hi = max(piles)                            # fast enough: one pile per hour
    while lo < hi:
        mid = (lo + hi) // 2
        if canFinish(mid):
            hi = mid                           # mid works: try slower
        else:
            lo = mid + 1                       # too slow: go faster
    return lo
```

</details>

<details id="lc-1011">
<summary><b>1011. Capacity To Ship Packages Within D Days</b> (Medium, extra practice)</summary>

**[1011. Capacity To Ship Packages Within D Days](https://leetcode.com/problems/capacity-to-ship-packages-within-d-days/)** (Medium, extra practice). `weights = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]`, `days = 5` (packages ship in the given order).

Trying every capacity from the heaviest package up to the total is O(n · sum). **Key idea:** binary search the capacity. A greedy pass (fill each day until the next package won't fit) tells you how many days a capacity needs, and a bigger capacity never needs more days.

| lo | hi | mid (capacity) | days needed | fits in ≤ 5? |
|---|---|---|---|---|
| 10 | 55 | 32 | 2 | yes → hi = 32 |
| 10 | 32 | 21 | 3 | yes → hi = 21 |
| 10 | 21 | 15 | 5 | yes → hi = 15 |
| 10 | 15 | 12 | 6 | no → lo = 13 |
| 13 | 15 | 14 | 6 | no → lo = 15 |

Answer `15`. O(n · log(sum)) time, O(1) space. `lo` starts at the heaviest package (smaller can't ship it) and `hi` at the total (one day); more capacity never needs more days.

**Solution:**

```js
function shipWithinDays(weights, days) {
  function daysNeeded(capacity) {
    let dayCount = 1;
    let load = 0;                              // weight already on today's ship
    for (const weight of weights) {
      if (load + weight > capacity) {          // doesn't fit: start the next day
        dayCount++;
        load = 0;
      }
      load += weight;
    }
    return dayCount;
  }

  let lo = 0;                                  // must carry the heaviest package
  let hi = 0;                                  // one day carries everything
  for (const weight of weights) {
    lo = Math.max(lo, weight);
    hi += weight;
  }
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (daysNeeded(mid) <= days) {
      hi = mid;                                // mid works: try smaller
    } else {
      lo = mid + 1;
    }
  }
  return lo;
}
```
```python
def shipWithinDays(weights, days):
    def daysNeeded(capacity):
        dayCount = 1
        load = 0                               # weight already on today's ship
        for weight in weights:
            if load + weight > capacity:       # doesn't fit: start the next day
                dayCount += 1
                load = 0
            load += weight
        return dayCount

    lo = 0                                     # must carry the heaviest package
    hi = 0                                     # one day carries everything
    for weight in weights:
        lo = max(lo, weight)
        hi += weight
    while lo < hi:
        mid = (lo + hi) // 2
        if daysNeeded(mid) <= days:
            hi = mid                           # mid works: try smaller
        else:
            lo = mid + 1
    return lo
```

</details>

<details id="lc-162">
<summary><b>162. Find Peak Element</b> (Medium)</summary>

**[162. Find Peak Element](https://leetcode.com/problems/find-peak-element/)** (Medium).

**Key idea:** Because `nums[-1] = nums[n] = -Infinity` and neighbors differ, if `nums[m] < nums[m + 1]`, the slope is rising so a peak MUST exist to the right (`l = m + 1`); otherwise a peak exists at or left of `m` (`r = m`).

**Complexity:** O(log n) time, O(1) space.

```js
function findPeakElement(nums) {
  let l = 0, r = nums.length - 1;
  while (l < r) {
    const m = (l + r) >> 1;
    if (nums[m] < nums[m + 1]) l = m + 1;
    else r = m;
  }
  return l;
}
```
```python
def findPeakElement(nums: list[int]) -> int:
    l, r = 0, len(nums) - 1
    while l < r:
        m = (l + r) // 2
        if nums[m] < nums[m + 1]:
            l = m + 1
        else:
            r = m
    return l
```
</details>

<details id="lc-153">
<summary><b>153. Find Minimum in Rotated Sorted Array</b> (Medium)</summary>

**[153. Find Minimum in Rotated Sorted Array](https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/)** (Medium).

**Key idea:** Compare `nums[m]` against `nums[r]`. If `nums[m] > nums[r]`, the rotation pivot (minimum) is strictly to the right (`l = m + 1`); otherwise the minimum is at `m` or to the left (`r = m`).

**Complexity:** O(log n) time, O(1) space.

```js
function findMin(nums) {
  let l = 0, r = nums.length - 1;
  while (l < r) {
    const m = (l + r) >> 1;
    if (nums[m] > nums[r]) l = m + 1;
    else r = m;
  }
  return nums[l];
}
```
```python
def findMin(nums: list[int]) -> int:
    l, r = 0, len(nums) - 1
    while l < r:
        m = (l + r) // 2
        if nums[m] > nums[r]:
            l = m + 1
        else:
            r = m
    return nums[l]
```
</details>


<details id="lc-34">
<summary><b>34. Find First and Last Position of Element in Sorted Array</b> (Medium)</summary>

**[34. Find First and Last Position of Element in Sorted Array](https://leetcode.com/problems/find-first-and-last-position-of-element-in-sorted-array/)** (Medium).

**Key idea:** Write one `lowerBound(target)` helper returning the first index `>= target`. Then `first = lowerBound(target)` and `last = lowerBound(target + 1) - 1` (checking `nums[first] === target`).

**Complexity:** O(log n) time, O(1) space.

```js
function searchRange(nums, target) {
  const lower = (t) => {
    let l = 0, r = nums.length;
    while (l < r) {
      const m = (l + r) >> 1;
      if (nums[m] < t) l = m + 1;
      else r = m;
    }
    return l;
  };
  const first = lower(target);
  if (first === nums.length || nums[first] !== target) return [-1, -1];
  return [first, lower(target + 1) - 1];
}
```
```python
import bisect

def searchRange(nums: list[int], target: int) -> list[int]:
    first = bisect.bisect_left(nums, target)
    if first == len(nums) or nums[first] != target:
        return [-1, -1]
    return [first, bisect.bisect_right(nums, target) - 1]
```
</details>

<details id="lc-410">
<summary><b>410. Split Array Largest Sum</b> (Hard)</summary>

**[410. Split Array Largest Sum](https://leetcode.com/problems/split-array-largest-sum/)** (Hard).

**Key idea:** Binary search on the answer `cap` in `[max(nums), sum(nums)]`. Greedily pack elements into subarrays without exceeding `cap`; if it takes `<= k` subarrays, try a smaller `cap`, else raise `cap`.

**Complexity:** O(n log(sum(nums))) time, O(1) space.

```js
function splitArray(nums, k) {
  let l = Math.max(...nums), r = nums.reduce((a, b) => a + b, 0);
  const canSplit = (cap) => {
    let parts = 1, cur = 0;
    for (const x of nums) {
      if (cur + x > cap) { parts++; cur = x; }
      else cur += x;
    }
    return parts <= k;
  };
  while (l < r) {
    const m = Math.floor((l + r) / 2);
    if (canSplit(m)) r = m;
    else l = m + 1;
  }
  return l;
}
```
```python
def splitArray(nums: list[int], k: int) -> int:
    l, r = max(nums), sum(nums)
    def can_split(cap: int) -> bool:
        parts, cur = 1, 0
        for x in nums:
            if cur + x > cap:
                parts += 1
                cur = x
            else:
                cur += x
        return parts <= k
    while l < r:
        m = (l + r) // 2
        if can_split(m):
            r = m
        else:
            l = m + 1
    return l
```
</details>

<!-- solved:end -->

## 7. Linked list
**Triggers:** it's a linked list. Three tricks solve 90% of them: **dummy head**, **fast/slow pointers**, **reverse in place**.

**Worked example: [206. Reverse Linked List](https://leetcode.com/problems/reverse-linked-list/)**. `1 → 2 → 3 → 4 → null`.

**Key idea:** walk once and flip each `next` arrow backwards. Save `cur.next` FIRST, or you lose the rest of the list. `prev` is the already-reversed part; `cur` is the part still to do.

| node flipped | prev (reversed part) | cur (still to do) |
|---|---|---|
| 1 | 1 → null | 2 → 3 → 4 → null |
| 2 | 2 → 1 → null | 3 → 4 → null |
| 3 | 3 → 2 → 1 → null | 4 → null |
| 4 | 4 → 3 → 2 → 1 → null | null |

Return `prev`: `4 → 3 → 2 → 1 → null`.

**Same pattern, different costume** (say the pattern before reading further):
- "Does this list have a cycle?" → slow moves 1, fast moves 2; they meet only if there's a cycle ([141](#lc-141)).
- "Remove the nth node from the end" → move fast n steps ahead, then move both ([19](#lc-19)).
- "Merge two sorted lists" → dummy head + one tail pointer ([21](#lc-21)).
- "Is the list a palindrome?" → find the middle (fast/slow), reverse the second half, compare ([234](#lc-234)).

**True on every pass** (reversal, top of the loop): `prev` heads the nodes already reversed, `cur` heads the untouched rest, and each node is in exactly one of the two.

**Template:**
```js
// reverse
let prev = null;
let cur = head;
while (cur !== null) {
  const next = cur.next;               // save it before re-linking
  cur.next = prev;
  prev = cur;
  cur = next;
}
return prev;

// fast/slow: middle of list, or cycle detection
let slow = head;
let fast = head;
while (fast !== null && fast.next !== null) {
  slow = slow.next;
  fast = fast.next.next;
  // cycle detection: if (slow === fast) there is a cycle
}

// dummy node: when the head might change (merge, remove)
const dummy = new ListNode(0, head);
```
```python
# reverse
prev = None
cur = head
while cur is not None:
    nxt = cur.next                           # save it before re-linking
    cur.next = prev
    prev = cur
    cur = nxt
return prev

# fast/slow
slow = head
fast = head
while fast is not None and fast.next is not None:
    slow = slow.next
    fast = fast.next.next

# dummy node
dummy = ListNode(0, head)
```
**Traps:** losing the `next` pointer before re-linking. Draw the boxes on paper for 30 seconds first. Always.

<!-- solved:begin -->
### Solved problems for this pattern
Try each one before opening it. Inside: the input, the key idea, a step-by-step trace from running the code, and the solution.

<details id="lc-206">
<summary><b>206. Reverse Linked List</b> (Easy)</summary>

**[206. Reverse Linked List](https://leetcode.com/problems/reverse-linked-list/)** (Easy). This is the worked example at the top of this section, so the step-by-step trace is up there. Full solution:

```js
function reverseList(head) {
  let prev = null;
  let cur = head;
  while (cur) {
    const next = cur.next;                     // save the rest before re-pointing
    cur.next = prev;
    prev = cur;
    cur = next;
  }
  return prev;
}
```
```python
def reverseList(head):
    prev = None
    cur = head
    while cur:
        nxt = cur.next                         # save the rest before re-pointing
        cur.next = prev
        prev = cur
        cur = nxt
    return prev
```

</details>

<details id="lc-21">
<summary><b>21. Merge Two Sorted Lists</b> (Easy)</summary>

**[21. Merge Two Sorted Lists](https://leetcode.com/problems/merge-two-sorted-lists/)** (Easy). `list1 = 1 → 2 → 4`, `list2 = 1 → 3 → 4`.

Copying both lists into an array and sorting costs O((n + m) log(n + m)) and extra space. **Key idea:** both lists are already sorted, so the next node is always one of the two heads. A dummy node gives the merged list a fixed start, and a `tail` pointer appends the smaller head each step.

| list1 (rest) | list2 (rest) | take | merged so far |
|---|---|---|---|
| `1 → 2 → 4` | `1 → 3 → 4` | `1` from list1 (tie: list1 first) | `1` |
| `2 → 4` | `1 → 3 → 4` | `1` from list2 | `1 → 1` |
| `2 → 4` | `3 → 4` | `2` from list1 | `1 → 1 → 2` |
| `4` | `3 → 4` | `3` from list2 | `1 → 1 → 2 → 3` |
| `4` | `4` | `4` from list1 (tie: list1 first) | `1 → 1 → 2 → 3 → 4` |
| `null` | `4` | **one list empty: attach `4`** | `1 → 1 → 2 → 3 → 4 → 4` |

Answer `1 → 1 → 2 → 3 → 4 → 4`. O(n + m) time, O(1) extra space: nodes are relinked, not copied.

**Solution:**

```js
function mergeTwoLists(list1, list2) {
  const dummy = new ListNode();
  let tail = dummy;
  while (list1 && list2) {
    if (list1.val <= list2.val) {
      tail.next = list1;                       // take the smaller head (tie: list1)
      list1 = list1.next;
    } else {
      tail.next = list2;
      list2 = list2.next;
    }
    tail = tail.next;
  }
  tail.next = list1 || list2;                  // one list ran out: attach the other's leftovers
  return dummy.next;
}
```
```python
def mergeTwoLists(list1, list2):
    dummy = ListNode()
    tail = dummy
    while list1 and list2:
        if list1.val <= list2.val:
            tail.next = list1                  # take the smaller head (tie: list1)
            list1 = list1.next
        else:
            tail.next = list2
            list2 = list2.next
        tail = tail.next
    tail.next = list1 or list2                 # one list ran out: attach the other's leftovers
    return dummy.next
```

</details>

<details id="lc-141">
<summary><b>141. Linked List Cycle</b> (Easy)</summary>

**[141. Linked List Cycle](https://leetcode.com/problems/linked-list-cycle/)** (Easy). `head = 3 → 2 → 0 → -4`, and the tail `-4` points back to node `2` (so `2 → 0 → -4` loops forever).

A set of visited nodes works but costs O(n) space. **Key idea:** run two pointers, `slow` one step and `fast` two steps. With no cycle, `fast` falls off the end. With a cycle, `fast` laps `slow` and they land on the same node.

| step | slow (1 step) | fast (2 steps) | same node? |
|---|---|---|---|
| start | 3 | 3 | no |
| 1 | 2 | 0 | no |
| 2 | 0 | 2 | no |
| 3 | -4 | -4 | **yes: cycle** |

Answer `true`. Inside a cycle, fast gains one node per step on slow, so it must land on it. O(n) time, O(1) space.

**Solution:**

```js
function hasCycle(head) {
  let slow = head;
  let fast = head;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) return true;            // same node, not just same value
  }
  return false;
}
```
```python
def hasCycle(head):
    slow = head
    fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:                       # same node, not just same value
            return True
    return False
```

</details>

<details id="lc-234">
<summary><b>234. Palindrome Linked List</b> (Easy)</summary>

**[234. Palindrome Linked List](https://leetcode.com/problems/palindrome-linked-list/)** (Easy). `head = 1 → 2 → 3 → 2 → 1`.

Copying the values into an array and checking it with two pointers is easy but O(n) space. **Key idea:** three steps you already know. (1) Find the middle with slow/fast pointers. (2) Reverse the second half in place with `reverseList` from [206](#lc-206). (3) Walk the first half and the reversed second half together, comparing values.

| phase | slow / left | fast / right | note |
|---|---|---|---|
| find middle | 1 | 1 | both start at the head |
| find middle | 2 | 3 | slow +1, fast +2 |
| find middle | 3 | 1 | slow +1, fast +2: fast can't move 2 more, so slow `3` is the middle |
| reverse 2nd half | `1 → 2 → 3` | `1 → 2 → 3` | first half (left), reversed second half (right) |
| compare | 1 | 1 | match |
| compare | 2 | 2 | match |
| compare | 3 | 3 | match |

Answer `true`. O(n) time, O(1) space (copying to an array would be O(n) space). The middle node ends both halves, so it is compared with itself.

**Solution:**

```js
function reverseList(head) {                   // exactly 206
  let prev = null;
  let cur = head;
  while (cur) {
    const next = cur.next;                     // save the rest before re-pointing
    cur.next = prev;
    prev = cur;
    cur = next;
  }
  return prev;
}

function isPalindrome(head) {
  let slow = head;
  let fast = head;
  while (fast && fast.next) {                  // 1. slow stops at the middle
    slow = slow.next;
    fast = fast.next.next;
  }
  let left = head;
  let right = reverseList(slow);               // 2. reverse the second half
  while (right) {                              // 3. compare the two halves
    if (left.val !== right.val) return false;
    left = left.next;
    right = right.next;
  }
  return true;
}
```
```python
def reverseList(head):                         # exactly 206
    prev = None
    cur = head
    while cur:
        nxt = cur.next                         # save the rest before re-pointing
        cur.next = prev
        prev = cur
        cur = nxt
    return prev

def isPalindrome(head):
    slow = head
    fast = head
    while fast and fast.next:                  # 1. slow stops at the middle
        slow = slow.next
        fast = fast.next.next
    left = head
    right = reverseList(slow)                  # 2. reverse the second half
    while right:                               # 3. compare the two halves
        if left.val != right.val:
            return False
        left = left.next
        right = right.next
    return True
```

</details>

<details id="lc-19">
<summary><b>19. Remove Nth Node From End of List</b> (Medium)</summary>

**[19. Remove Nth Node From End of List](https://leetcode.com/problems/remove-nth-node-from-end-of-list/)** (Medium). `head = 1 → 2 → 3 → 4 → 5`, `n = 2`.

Counting the length first and then walking to `length - n` takes two passes. **Key idea:** move `fast` `n` nodes ahead of `slow`, then move both until `fast` reaches the last node. `slow` is then just before the node to delete. Start both at a dummy node so deleting the head needs no special case.

| phase | slow | fast | note |
|---|---|---|---|
| start | dummy | dummy | both at dummy |
| open gap | dummy | 1 | fast moves alone (1 of 2) |
| open gap | dummy | 2 | fast moves alone (2 of 2) |
| move both | 1 | 3 | gap stays 2 |
| move both | 2 | 4 | gap stays 2 |
| move both | 3 | 5 | gap stays 2 |
| remove | 3 | 5 | **fast is at the tail, so slow.next = `4` is nth from end: skip it** |

Answer `1 → 2 → 3 → 5`. One pass, O(n) time, O(1) space. The dummy makes removing the head (n = length) the same as any other case.

**Solution:**

```js
function removeNthFromEnd(head, n) {
  const dummy = new ListNode(0, head);
  let slow = dummy;
  let fast = dummy;
  for (let i = 0; i < n; i++) {                // open a gap of n nodes
    fast = fast.next;
  }
  while (fast.next) {
    slow = slow.next;
    fast = fast.next;
  }
  slow.next = slow.next.next;                  // slow is just before the target
  return dummy.next;
}
```
```python
def removeNthFromEnd(head, n):
    dummy = ListNode(0, head)
    slow = dummy
    fast = dummy
    for _ in range(n):                         # open a gap of n nodes
        fast = fast.next
    while fast.next:
        slow = slow.next
        fast = fast.next
    slow.next = slow.next.next                 # slow is just before the target
    return dummy.next
```

</details>

<details id="lc-2">
<summary><b>2. Add Two Numbers</b> (Medium)</summary>

**[2. Add Two Numbers](https://leetcode.com/problems/add-two-numbers/)** (Medium). `l1 = 2 → 4 → 9` (the number 942), `l2 = 5 → 6 → 4` (the number 465). Digits are stored least significant first.

Converting the lists to integers overflows in most languages for long lists. **Key idea:** the digits are already in the order you add them by hand, so walk both lists together, add digit + digit + carry, write `sum % 10` and carry `sum // 10`. Keep going while either list or the carry is left.

| l1 digit | l2 digit | carry in | sum | write | carry out |
|---|---|---|---|---|---|
| 2 | 5 | 0 | 7 | 7 | 0 |
| 4 | 6 | 0 | 10 | 0 | 1 |
| 9 | 4 | 1 | 14 | 4 | 1 |
| 0 | 0 | 1 | 1 | 1 | 0 |

Answer `7 → 0 → 4 → 1` (942 + 465 = 1407, digits stored backwards). O(max(n, m)) time, O(1) extra space besides the output. The last row has no digits left, only the carry: that is why the loop runs while `carry` too.

**Solution:**

```js
function addTwoNumbers(l1, l2) {
  const dummy = new ListNode();
  let tail = dummy;
  let carry = 0;
  while (l1 || l2 || carry) {                  // a final carry still needs a node
    const digit1 = l1 ? l1.val : 0;            // a finished list counts as 0
    const digit2 = l2 ? l2.val : 0;
    const total = digit1 + digit2 + carry;
    tail.next = new ListNode(total % 10);      // write the ones digit
    tail = tail.next;
    carry = Math.floor(total / 10);            // carry the tens digit
    l1 = l1 ? l1.next : null;
    l2 = l2 ? l2.next : null;
  }
  return dummy.next;
}
```
```python
def addTwoNumbers(l1, l2):
    dummy = ListNode()
    tail = dummy
    carry = 0
    while l1 or l2 or carry:                   # a final carry still needs a node
        digit1 = l1.val if l1 else 0           # a finished list counts as 0
        digit2 = l2.val if l2 else 0
        total = digit1 + digit2 + carry
        tail.next = ListNode(total % 10)       # write the ones digit
        tail = tail.next
        carry = total // 10                    # carry the tens digit
        l1 = l1.next if l1 else None
        l2 = l2.next if l2 else None
    return dummy.next
```

</details>

<details id="lc-143">
<summary><b>143. Reorder List</b> (Medium)</summary>

**[143. Reorder List](https://leetcode.com/problems/reorder-list/)** (Medium). `head = 1 → 2 → 3 → 4 → 5`. Target order: first, last, second, second-to-last, ... so `1 → 5 → 2 → 4 → 3`.

Copying the nodes into an array and pairing `i` with `n - 1 - i` works but uses O(n) space. **Key idea:** the second half is needed backwards, so cut the list at the middle (slow/fast), reverse the second half in place, then weave the two halves together one node at a time.

| step | first (rest) | second (rest) | list from head |
|---|---|---|---|
| split after middle | `1 → 2 → 3` | `4 → 5` | `1 → 2 → 3` |
| reverse second half | `1 → 2 → 3` | `5 → 4` | `1 → 2 → 3` |
| weave `1` → `5` → `2` | `2 → 3` | `4` | `1 → 5 → 2 → 3` |
| weave `2` → `4` → `3` | `3` | `null` | `1 → 5 → 2 → 4 → 3` |

Answer `1 → 5 → 2 → 4 → 3` (modified in place). O(n) time, O(1) space: it's three list tricks in a row (middle, reverse, weave). The first two are the section templates, written as helpers so the main function reads like the idea.

**Solution:**

```js
function middleNode(head) {                    // fast/slow template
  let slow = head;
  let fast = head;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
  }
  return slow;
}

function reverseList(head) {                   // reverse template (206)
  let prev = null;
  let cur = head;
  while (cur) {
    const next = cur.next;
    cur.next = prev;
    prev = cur;
    cur = next;
  }
  return prev;
}

function reorderList(head) {
  const middle = middleNode(head);
  let second = reverseList(middle.next);       // half 2, backwards
  middle.next = null;                          // cut: half 1 ends at middle
  let first = head;
  while (second) {                             // weave: one node from each half
    const firstNext = first.next;
    const secondNext = second.next;
    first.next = second;
    second.next = firstNext;
    first = firstNext;
    second = secondNext;
  }
}
```
```python
def middleNode(head):                          # fast/slow template
    slow = head
    fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    return slow

def reverseList(head):                         # reverse template (206)
    prev = None
    cur = head
    while cur:
        nxt = cur.next
        cur.next = prev
        prev = cur
        cur = nxt
    return prev

def reorderList(head):
    middle = middleNode(head)
    second = reverseList(middle.next)          # half 2, backwards
    middle.next = None                         # cut: half 1 ends at middle
    first = head
    while second:                              # weave: one node from each half
        firstNext = first.next
        secondNext = second.next
        first.next = second
        second.next = firstNext
        first = firstNext
        second = secondNext
```

</details>

<details id="lc-138">
<summary><b>138. Copy List with Random Pointer</b> (Medium)</summary>

**[138. Copy List with Random Pointer](https://leetcode.com/problems/copy-list-with-random-pointer/)** (Medium). `head = [[7, null], [13, 0], [11, 4], [10, 2], [1, 0]]`: five nodes `7 → 13 → 11 → 10 → 1`, each pair is `[value, index its random pointer targets]`. So 13's random points to 7, 11's to 1, 10's to 11, 1's to 7. Copies are written with a prime, like `7'`.

Copying `next` pointers is easy; the problem is that a `random` pointer can target a node you haven't copied yet. **Key idea:** pass 1 creates every copy and records `old node → new node` in a hashmap. Pass 2 wires each copy with `copy[old.next]` and `copy[old.random]`. Map `null → null` so tails need no check.

| pass | old node | copy | copy.next | copy.random |
|---|---|---|---|---|
| 1: create | 7 | `7'` | - | - |
| 1: create | 13 | `13'` | - | - |
| 1: create | 11 | `11'` | - | - |
| 1: create | 10 | `10'` | - | - |
| 1: create | 1 | `1'` | - | - |
| 2: wire | 7 | `7'` | `13'` | `null` |
| 2: wire | 13 | `13'` | `11'` | `7'` |
| 2: wire | 11 | `11'` | `10'` | `1'` |
| 2: wire | 10 | `10'` | `1'` | `11'` |
| 2: wire | 1 | `1'` | `null` | `7'` |

Answer: a new list `[[7, null], [13, 0], [11, 4], [10, 2], [1, 0]]` that shares no nodes with the original. O(n) time, O(n) space for the map. Two passes because a random pointer can point forward to a node not yet copied.

**Solution:**

```js
function copyRandomList(head) {
  const copy = new Map();                      // old node -> new node
  copy.set(null, null);
  let cur = head;
  while (cur) {                                // pass 1: create every copy
    copy.set(cur, new Node(cur.val));
    cur = cur.next;
  }
  cur = head;
  while (cur) {                                // pass 2: wire next and random
    copy.get(cur).next = copy.get(cur.next);
    copy.get(cur).random = copy.get(cur.random);
    cur = cur.next;
  }
  return copy.get(head);
}
```
```python
def copyRandomList(head):
    copy = {None: None}                        # old node -> new node
    cur = head
    while cur:                                 # pass 1: create every copy
        copy[cur] = Node(cur.val)
        cur = cur.next
    cur = head
    while cur:                                 # pass 2: wire next and random
        copy[cur].next = copy[cur.next]
        copy[cur].random = copy[cur.random]
        cur = cur.next
    return copy[head]
```

</details>

<details id="lc-25">
<summary><b>25. Reverse Nodes in k-Group</b> (Hard)</summary>

**[25. Reverse Nodes in k-Group](https://leetcode.com/problems/reverse-nodes-in-k-group/)** (Hard).

**Key idea:** Use a dummy node and pointer `groupPrev`. Check if `k` nodes remain (find `kth`). Reverse the `k` nodes in-place pointing the first node to `kth.next`, reconnect `groupPrev.next = kth`, and advance `groupPrev` to the group tail.

**Complexity:** O(n) time, O(1) extra space.

```js
function reverseKGroup(head, k) {
  const dummy = new ListNode(0, head);
  let groupPrev = dummy;
  while (true) {
    let kth = groupPrev;
    for (let i = 0; i < k && kth; i++) kth = kth.next;
    if (!kth) break;
    const groupNext = kth.next;
    let prev = groupNext, cur = groupPrev.next;
    while (cur !== groupNext) {
      const tmp = cur.next;
      cur.next = prev;
      prev = cur;
      cur = tmp;
    }
    const tail = groupPrev.next;
    groupPrev.next = kth;
    groupPrev = tail;
  }
  return dummy.next;
}
```
```python
def reverseKGroup(head, k: int):
    dummy = ListNode(0, head)
    group_prev = dummy
    while True:
        kth = group_prev
        for _ in range(k):
            kth = kth.next
            if not kth:
                return dummy.next
        group_next = kth.next
        prev, cur = group_next, group_prev.next
        while cur != group_next:
            nxt = cur.next
            cur.next = prev
            prev = cur
            cur = nxt
        tail = group_prev.next
        group_prev.next = kth
        group_prev = tail
```
</details>

<!-- solved:end -->

## 8. Tree DFS (recursion)
**Triggers:** almost any tree question. Ask yourself: **"What should my child return to me so I can compute my answer?"**

**Worked example: [543. Diameter of Binary Tree](https://leetcode.com/problems/diameter-of-binary-tree/)**. Tree `[1, 2, 3, 4, 5]`: 1 has children 2 and 3; 2 has children 4 and 5.

**Key idea:** decide two things. *What do I return to my parent?* Here: my height. *What do I record globally?* Here: the longest path that bends at me, `L + R`. Children are processed first (post-order), so the table runs bottom-up:

| node | L (left height) | R (right height) | path through node L + R | best so far | returns 1 + max(L, R) |
|---|---|---|---|---|---|
| 4 | 0 | 0 | 0 | 0 | 1 |
| 5 | 0 | 0 | 0 | 0 | 1 |
| 2 | 1 | 1 | 2 | 2 | 2 |
| 3 | 0 | 0 | 0 | 2 | 1 |
| 1 | 2 | 1 | 3 | 3 | 3 |

Answer `3` (path 4 → 2 → 1 → 3, counted in edges).

**Same pattern, different costume** (say the pattern before reading further):
- "Maximum depth of a tree" → return `1 + max(left, right)`, nothing global ([104](#lc-104)).
- "Is the tree height-balanced?" → return the height, or -1 as an "already unbalanced" signal ([110](#lc-110)).
- "Lowest common ancestor of p and q" → return the node if found; the node where both sides return non-null is the answer ([236](#lc-236)).
- "Is there a root-to-leaf path with this sum?" → pass `remaining` down, check at leaves ([112](#lc-112)).

**The recursion card**, three lines to fill in before you code (a line may be "nothing"):

- **I return** (child to parent): what my parent needs from my subtree. Diameter: my height.
- **I pass down** (as arguments): what a child must know about the path above it. Path sum: the amount still needed.
- **I record** (outside the recursion): an answer the return value cannot carry. Diameter: the best `L + R`.

**Template:**
```js
function dfs(node) {
  if (node === null) return 0;         // base case: what does an empty tree return?
  const L = dfs(node.left);
  const R = dfs(node.right);
  best = Math.max(best, L + R);        // "track a global" (diameter-style)
  return 1 + Math.max(L, R);           // "return to parent" (height)
}
```
```python
best = 0
def dfs(node):
    nonlocal best                            # needed to ASSIGN an outer variable
    if node is None:                         # base case: what does an empty tree return?
        return 0
    L = dfs(node.left)
    R = dfs(node.right)
    best = max(best, L + R)                  # track a global
    return 1 + max(L, R)                     # return to parent
```
LCA (236): if node is null or p or q, return node. Recurse left/right. If both non-null, node is the LCA. Else return the non-null side.
**Traps:** mixing up "what I return" with "what I record". Write the card as comments before coding.

<!-- solved:begin -->
### Solved problems for this pattern
Try each one before opening it. Inside: the input, the key idea, a step-by-step trace from running the code, and the solution.

<details id="lc-104">
<summary><b>104. Maximum Depth of Binary Tree</b> (Easy)</summary>

**[104. Maximum Depth of Binary Tree](https://leetcode.com/problems/maximum-depth-of-binary-tree/)** (Easy). Tree `[3, 9, 20, null, null, 15, 7]`: 3 has children 9 and 20; 20 has children 15 and 7.

There's no shortcut: every node might be on the deepest path. **Key idea:** a node's depth is `1 + max(left depth, right depth)`, and an empty tree has depth 0. Each child returns its depth to the parent.

| node | left depth | right depth | returns 1 + max |
|---|---|---|---|
| 9 | 0 | 0 | 1 |
| 15 | 0 | 0 | 1 |
| 7 | 0 | 0 | 1 |
| 20 | 1 | 1 | 2 |
| 3 | 1 | 2 | 3 |

Answer `3`. Each node is visited once: O(n) time, O(h) space for the recursion (h = tree height).

**Solution:**

```js
function maxDepth(root) {
  if (!root) return 0;
  return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
}
```
```python
def maxDepth(root):
    if not root:
        return 0
    return 1 + max(maxDepth(root.left), maxDepth(root.right))
```

</details>

<details id="lc-226">
<summary><b>226. Invert Binary Tree</b> (Easy)</summary>

**[226. Invert Binary Tree](https://leetcode.com/problems/invert-binary-tree/)** (Easy). Tree `[4, 2, 7, 1, 3, 6, 9]`: 4 has children 2 and 7; 2 has children 1 and 3; 7 has children 6 and 9.

Mirroring means every node swaps its left and right child. **Key idea:** invert both subtrees recursively, then swap them. An empty tree is already inverted.

| node | new left | new right | its subtree now |
|---|---|---|---|
| 1 | null | null | `[1]` |
| 3 | null | null | `[3]` |
| 2 | 3 | 1 | `[2, 3, 1]` |
| 6 | null | null | `[6]` |
| 9 | null | null | `[9]` |
| 7 | 9 | 6 | `[7, 9, 6]` |
| 4 | 7 | 2 | `[4, 7, 2, 9, 6, 3, 1]` |

Answer `[4, 7, 2, 9, 6, 3, 1]`. O(n) time, O(h) space. Children are inverted first, then swapped, so every subtree is already mirrored when its parent swaps it.

**Solution:**

```js
function invertTree(root) {
  if (!root) return null;
  const left = invertTree(root.left);
  const right = invertTree(root.right);
  root.left = right;
  root.right = left;
  return root;
}
```
```python
def invertTree(root):
    if not root:
        return None
    left = invertTree(root.left)
    right = invertTree(root.right)
    root.left = right
    root.right = left
    return root
```

</details>

<details id="lc-100">
<summary><b>100. Same Tree</b> (Easy)</summary>

**[100. Same Tree](https://leetcode.com/problems/same-tree/)** (Easy). `p = [1, 2, 3, 4]`: 1 has children 2 and 3; 2 has a left child 4. `q = [1, 2, 3, null, 4]`: the same values, but 4 is 2's *right* child.

Comparing traversal lists alone can be fooled by shape (without null markers). **Key idea:** walk both trees together. Two nulls match; one null or different values means `false`; otherwise both left subtrees and both right subtrees must match.

| p node | q node | result |
|---|---|---|
| 1 | 1 | values match, check left then right |
| 2 | 2 | values match, check left then right |
| 4 | null | **one is null: `false`** |

Answer `false`. The `false` short-circuits the `and`, so nothing else is compared. O(n) time, O(h) space.

**Solution:**

```js
function isSameTree(p, q) {
  if (!p && !q) return true;
  if (!p || !q || p.val !== q.val) return false;
  return isSameTree(p.left, q.left) && isSameTree(p.right, q.right);
}
```
```python
def isSameTree(p, q):
    if not p and not q:
        return True
    if not p or not q or p.val != q.val:
        return False
    return isSameTree(p.left, q.left) and isSameTree(p.right, q.right)
```

</details>

<details id="lc-543">
<summary><b>543. Diameter of Binary Tree</b> (Easy)</summary>

**[543. Diameter of Binary Tree](https://leetcode.com/problems/diameter-of-binary-tree/)** (Easy). This is the worked example at the top of this section, so the step-by-step trace is up there. Full solution:

```js
function diameterOfBinaryTree(root) {
  let best = 0;
  function height(node) {
    if (!node) return 0;
    const L = height(node.left);
    const R = height(node.right);
    best = Math.max(best, L + R);              // longest path that bends at this node
    return 1 + Math.max(L, R);                 // what the parent needs: my height
  }
  height(root);
  return best;
}
```
```python
def diameterOfBinaryTree(root):
    best = 0
    def height(node):
        nonlocal best
        if not node:
            return 0
        L = height(node.left)
        R = height(node.right)
        best = max(best, L + R)                # longest path that bends at this node
        return 1 + max(L, R)                   # what the parent needs: my height
    height(root)
    return best
```

</details>

<details id="lc-110">
<summary><b>110. Balanced Binary Tree</b> (Easy)</summary>

**[110. Balanced Binary Tree](https://leetcode.com/problems/balanced-binary-tree/)** (Easy). Tree `[1, 2, 3, 4, 5, null, null, 6, 7]`: 1 has children 2 and 3; 2 has children 4 and 5; 4 has children 6 and 7. The left side is two levels deeper than the right.

Computing `height()` separately at every node repeats work: O(n²) on a long chain. **Key idea:** one post-order pass where each node returns its height, or `-1` to mean "something below me is unbalanced". A `-1` from either child is passed straight up.

| node | L height | R height | returns |
|---|---|---|---|
| 6 | 0 | 0 | 1 |
| 7 | 0 | 0 | 1 |
| 4 | 1 | 1 | 2 |
| 5 | 0 | 0 | 1 |
| 2 | 2 | 1 | 3 |
| 3 | 0 | 0 | 1 |
| 1 | 3 | 1 | `-1` (**heights differ by 2**) |

Answer `false`. One bottom-up pass: O(n) time, O(h) space. Calling a separate height() at every node would be O(n²).

**Solution:**

```js
function isBalanced(root) {
  function height(node) {                      // height, or -1 if unbalanced
    if (!node) return 0;
    const L = height(node.left);
    const R = height(node.right);
    if (L === -1 || R === -1 || Math.abs(L - R) > 1) return -1;
    return 1 + Math.max(L, R);
  }
  return height(root) !== -1;
}
```
```python
def isBalanced(root):
    def height(node):                          # height, or -1 if unbalanced
        if not node:
            return 0
        L = height(node.left)
        R = height(node.right)
        if L == -1 or R == -1 or abs(L - R) > 1:
            return -1
        return 1 + max(L, R)
    return height(root) != -1
```

</details>

<details id="lc-112">
<summary><b>112. Path Sum</b> (Easy)</summary>

**[112. Path Sum](https://leetcode.com/problems/path-sum/)** (Easy). Tree `[5, 4, 8, 11, null, 13, 4, 7, 2, null, null, null, 1]`, `targetSum = 22`. 5 has children 4 and 8; 4 has a left child 11; 11 has children 7 and 2; 8 has children 13 and 4; that 4 has a right child 1.

Listing every root-to-leaf path and summing each one repeats work. **Key idea:** pass the amount still needed down the tree, subtracting each node's value. At a leaf, check if exactly `0` is left. The trap: the check only counts at a leaf, not at any node where the sum happens to match.

| node | need on arrival | need after node | check |
|---|---|---|---|
| 5 | 22 | 17 | not a leaf: go down |
| 4 | 17 | 13 | not a leaf: go down |
| 11 | 13 | 2 | not a leaf: go down |
| 7 | 2 | -5 | leaf, not 0: no |
| 2 | 2 | 0 | **leaf, 0 left: found** |

Answer `true` (path 5 → 4 → 11 → 2). The `or` stops the search at the first hit, so 8's side is never visited. O(n) time, O(h) space.

**Solution:**

```js
function hasPathSum(root, targetSum) {
  if (!root) return false;
  const rem = targetSum - root.val;
  if (!root.left && !root.right) return rem === 0; // only a leaf ends a path
  return hasPathSum(root.left, rem) || hasPathSum(root.right, rem);
}
```
```python
def hasPathSum(root, targetSum):
    if not root:
        return False
    rem = targetSum - root.val
    if not root.left and not root.right:       # only a leaf ends a path
        return rem == 0
    return hasPathSum(root.left, rem) or hasPathSum(root.right, rem)
```

</details>

<details id="lc-236">
<summary><b>236. Lowest Common Ancestor of a Binary Tree</b> (Medium)</summary>

**[236. Lowest Common Ancestor of a Binary Tree](https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/)** (Medium). Tree `[3, 5, 1, 6, 2, 0, 8, null, null, 7, 4]`, `p = 6`, `q = 4`. 3 has children 5 and 1; 5 has children 6 and 2; 1 has children 0 and 8; 2 has children 7 and 4.

Storing the root-to-p and root-to-q paths and comparing them works but needs extra passes and space. **Key idea:** each call returns `p` or `q` if it finds one in its subtree, else `null`. The first node where *both* sides return something is the answer; otherwise pass up whichever side found something.

| node | left returns | right returns | returns |
|---|---|---|---|
| 6 | - | - | `6` (it is p, stop) |
| 7 | null | null | `null` |
| 4 | - | - | `4` (it is q, stop) |
| 2 | null | 4 | `4` |
| 5 | 6 | 4 | **`5`: p and q split here** |
| 0 | null | null | `null` |
| 8 | null | null | `null` |
| 1 | null | null | `null` |
| 3 | 5 | null | `5` |

Answer `5`. 5 is the first node where p and q come back from different sides; the root just passes it up. O(n) time, O(h) space.

**Solution:**

```js
function lowestCommonAncestor(root, p, q) {
  if (!root || root === p || root === q) return root;   // empty, or found p / q: hand it up
  const left = lowestCommonAncestor(root.left, p, q);
  const right = lowestCommonAncestor(root.right, p, q);
  if (left && right) return root;              // p and q are on different sides
  return left || right;                        // otherwise pass up whichever side found something
}
```
```python
def lowestCommonAncestor(root, p, q):
    if not root or root is p or root is q:     # empty, or found p / q: hand it up
        return root
    left = lowestCommonAncestor(root.left, p, q)
    right = lowestCommonAncestor(root.right, p, q)
    if left and right:                         # p and q are on different sides
        return root
    return left or right                       # otherwise pass up whichever side found something
```

</details>

<details id="lc-113">
<summary><b>113. Path Sum II</b> (Medium)</summary>

**[113. Path Sum II](https://leetcode.com/problems/path-sum-ii/)** (Medium). Tree `[5, 4, 8, 11, null, 13, 4, 7, 2, null, null, 5, 1]`, `targetSum = 22`. 5 has children 4 and 8; 4 has a left child 11; 11 has children 7 and 2; 8 has children 13 and 4; that 4 has children 5 and 1.

Same walk as Path Sum (112), but now every matching path must be returned. **Key idea:** keep one `path` list: append the node on the way down, `pop()` it on the way back up (backtracking). At a leaf with `0` left, save a *copy* of `path`, because the list keeps changing afterwards.

| node | path | need after node | note |
|---|---|---|---|
| 5 | `[5]` | 17 | not a leaf: go down |
| 4 | `[5, 4]` | 13 | not a leaf: go down |
| 11 | `[5, 4, 11]` | 2 | not a leaf: go down |
| 7 | `[5, 4, 11, 7]` | -5 | leaf, not 0 |
| 2 | `[5, 4, 11, 2]` | 0 | **leaf, 0 left: record a copy** |
| 8 | `[5, 8]` | 9 | not a leaf: go down |
| 13 | `[5, 8, 13]` | -4 | leaf, not 0 |
| 4 | `[5, 8, 4]` | 5 | not a leaf: go down |
| 5 | `[5, 8, 4, 5]` | 0 | **leaf, 0 left: record a copy** |
| 1 | `[5, 8, 4, 1]` | 4 | leaf, not 0 |

Answer `[[5, 4, 11, 2], [5, 8, 4, 5]]`. O(n · h) time: each recorded path is copied, and a copy is up to h long. O(h) space for `path` and the recursion. `path.pop()` on the way back up is what lets one list serve every branch.

**Solution:**

```js
function pathSum(root, targetSum) {
  const paths = [];
  const path = [];
  function dfs(node, remaining) {
    if (!node) return;
    path.push(node.val);                       // choose: walk into this node
    remaining -= node.val;
    const isLeaf = !node.left && !node.right;
    if (isLeaf && remaining === 0) paths.push(path.slice()); // copy: path keeps changing
    dfs(node.left, remaining);
    dfs(node.right, remaining);
    path.pop();                                // un-choose: walk back up (backtrack)
  }
  dfs(root, targetSum);
  return paths;
}
```
```python
def pathSum(root, targetSum):
    paths = []
    path = []
    def dfs(node, remaining):
        if not node:
            return
        path.append(node.val)                  # choose: walk into this node
        remaining -= node.val
        isLeaf = not node.left and not node.right
        if isLeaf and remaining == 0:
            paths.append(path.copy())          # copy: path keeps changing
        dfs(node.left, remaining)
        dfs(node.right, remaining)
        path.pop()                             # un-choose: walk back up (backtrack)
    dfs(root, targetSum)
    return paths
```

</details>

<details id="lc-572">
<summary><b>572. Subtree of Another Tree</b> (Easy)</summary>

**[572. Subtree of Another Tree](https://leetcode.com/problems/subtree-of-another-tree/)** (Easy). `root = [3, 4, 5, 1, 2, null, null, null, null, 0]`: 3 has children 4 and 5; 4 has children 1 and 2; 2 has a left child 0. `subRoot = [4, 1, 2]`: 4 has children 1 and 2.

**Key idea:** try every node of `root` as a starting point and run Same Tree against `subRoot`, reusing `isSameTree` from [100](#lc-100) word for word. The trap: a subtree must include *everything* below the node, so a node that matches on top but has extra children below does not count.

| root node tried | same as subRoot? | first mismatch |
|---|---|---|
| 3 | `false` | `3` vs `4` |
| 4 | `false` | `0` vs `null` |
| 1 | `false` | `1` vs `4` |
| 2 | `false` | `2` vs `4` |
| 0 | `false` | `0` vs `4` |
| 5 | `false` | `5` vs `4` |

Answer `false`. At node 4 the values match all the way down, but 2 has a child `0` that subRoot's 2 lacks: a subtree must match to the leaves. O(n · m) time, O(h) space.

**Solution:**

```js
function isSameTree(p, q) {                        // exactly problem 100
  if (!p && !q) return true;
  if (!p || !q || p.val !== q.val) return false;
  return isSameTree(p.left, q.left) && isSameTree(p.right, q.right);
}

function isSubtree(root, subRoot) {
  if (!root) return false;                         // no node left to try
  if (isSameTree(root, subRoot)) return true;      // does the tree starting HERE match?
  return isSubtree(root.left, subRoot) || isSubtree(root.right, subRoot);
}
```
```python
def isSameTree(p, q):                              # exactly problem 100
    if not p and not q:
        return True
    if not p or not q or p.val != q.val:
        return False
    return isSameTree(p.left, q.left) and isSameTree(p.right, q.right)

def isSubtree(root, subRoot):
    if not root:                                   # no node left to try
        return False
    if isSameTree(root, subRoot):                  # does the tree starting HERE match?
        return True
    return isSubtree(root.left, subRoot) or isSubtree(root.right, subRoot)
```

</details>

<details id="lc-124">
<summary><b>124. Binary Tree Maximum Path Sum</b> (Hard)</summary>

**[124. Binary Tree Maximum Path Sum](https://leetcode.com/problems/binary-tree-maximum-path-sum/)** (Hard).

**Key idea:** Post-order DFS: at each node, compute the best single-branch gain from left and right, clamping negatives to 0 (`Math.max(0, dfs(child))`). Update global `best` with `node.val + left + right`, and return `node.val + Math.max(left, right)` to the parent.

**Complexity:** O(n) time, O(h) recursion stack.

```js
function maxPathSum(root) {
  let best = -Infinity;
  function dfs(node) {
    if (!node) return 0;
    const left = Math.max(0, dfs(node.left));
    const right = Math.max(0, dfs(node.right));
    best = Math.max(best, node.val + left + right);
    return node.val + Math.max(left, right);
  }
  dfs(root);
  return best;
}
```
```python
def maxPathSum(root) -> int:
    best = float('-inf')
    def dfs(node):
        nonlocal best
        if not node:
            return 0
        left = max(0, dfs(node.left))
        right = max(0, dfs(node.right))
        best = max(best, node.val + left + right)
        return node.val + max(left, right)
    dfs(root)
    return best
```
</details>

<details id="lc-105">
<summary><b>105. Construct Binary Tree from Preorder and Inorder Traversal</b> (Medium)</summary>

**[105. Construct Binary Tree from Preorder and Inorder Traversal](https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/)** (Medium).

**Key idea:** The next element in `preorder` is always the current subtree root. Look up its index in `inorder` via a prebuilt hashmap to split left and right subtree ranges in O(1).

**Complexity:** O(n) time, O(n) space.

```js
function buildTree(preorder, inorder) {
  const idx = new Map(inorder.map((v, i) => [v, i]));
  let pre = 0;
  function build(l, r) {
    if (l > r) return null;
    const val = preorder[pre++];
    const mid = idx.get(val);
    return new TreeNode(val, build(l, mid - 1), build(mid + 1, r));
  }
  return build(0, inorder.length - 1);
}
```
```python
def buildTree(preorder: list[int], inorder: list[int]):
    idx = {v: i for i, v in enumerate(inorder)}
    pre = 0
    def build(l: int, r: int):
        nonlocal pre
        if l > r:
            return None
        val = preorder[pre]
        pre += 1
        mid = idx[val]
        return TreeNode(val, build(l, mid - 1), build(mid + 1, r))
    return build(0, len(inorder) - 1)
```
</details>

<details id="lc-297">
<summary><b>297. Serialize and Deserialize Binary Tree</b> (Hard)</summary>

**[297. Serialize and Deserialize Binary Tree](https://leetcode.com/problems/serialize-and-deserialize-binary-tree/)** (Hard).

**Key idea:** Preorder traversal with a null sentinel `"#"` uniquely encodes any binary tree. Deserialize consumes tokens from a shared cursor in the exact same preorder sequence.

**Complexity:** O(n) time, O(n) space.

```js
function serialize(root) {
  const out = [];
  function dfs(n) {
    if (!n) { out.push('#'); return; }
    out.push(String(n.val));
    dfs(n.left);
    dfs(n.right);
  }
  dfs(root);
  return out.join(',');
}
function deserialize(data) {
  const tokens = data.split(',');
  let i = 0;
  function dfs() {
    if (tokens[i] === '#') { i++; return null; }
    const node = new TreeNode(Number(tokens[i++]));
    node.left = dfs();
    node.right = dfs();
    return node;
  }
  return dfs();
}
```
```python
class Codec:
    def serialize(self, root) -> str:
        out = []
        def dfs(n):
            if not n:
                out.append('#')
                return
            out.append(str(n.val))
            dfs(n.left)
            dfs(n.right)
        dfs(root)
        return ','.join(out)

    def deserialize(self, data: str):
        it = iter(data.split(','))
        def dfs():
            val = next(it)
            if val == '#':
                return None
            return TreeNode(int(val), dfs(), dfs())
        return dfs()
```
</details>

<!-- solved:end -->

## 9. Tree BFS (level order)
**Triggers:** "level by level", "right side view", "minimum depth", "zigzag".

**Worked example: [102. Binary Tree Level Order Traversal](https://leetcode.com/problems/binary-tree-level-order-traversal/)**. Tree `[3, 9, 20, null, null, 15, 7]`: 3 has children 9 and 20; 20 has children 15 and 7.

**Key idea:** process the tree one level at a time. The current level's nodes are exactly what's in the queue when the level starts, so record them, then build the next level from their children.

| level | nodes recorded | next level (children) |
|---|---|---|
| 0 | [3] | [9, 20] |
| 1 | [9, 20] | [15, 7] |
| 2 | [15, 7] | [] |

Answer `[[3], [9, 20], [15, 7]]`.

**Same pattern, different costume** (say the pattern before reading further):
- "What do you see from the right side of the tree?" → BFS, keep the LAST node of each level ([199](#lc-199)).
- "Minimum depth" → BFS, stop at the first leaf (faster than DFS on lopsided trees).
- "Zigzag level order" → same BFS, reverse every other level ([103](#lc-103)).
- "Average of each level" → same BFS, average each level's values ([637](#lc-637)).

**Template:**
```js
if (root === null) return [];
const res = [];
let q = [root];                         // the current level
while (q.length > 0) {
  const next = [];                      // the level below
  const level = [];
  for (const node of q) {
    level.push(node.val);
    if (node.left !== null) {
      next.push(node.left);
    }
    if (node.right !== null) {
      next.push(node.right);
    }
  }
  res.push(level);
  q = next;                             // swap arrays: no shift() needed
}
```
```python
if root is None:
    return []
res = []
q = [root]                                   # the current level
while len(q) > 0:
    nxt = []                                 # the level below
    level = []
    for node in q:
        level.append(node.val)
        if node.left is not None:
            nxt.append(node.left)
        if node.right is not None:
            nxt.append(node.right)
    res.append(level)
    q = nxt
```

<!-- solved:begin -->
### Solved problems for this pattern
Try each one before opening it. Inside: the input, the key idea, a step-by-step trace from running the code, and the solution.

<details id="lc-102">
<summary><b>102. Binary Tree Level Order Traversal</b> (Medium)</summary>

**[102. Binary Tree Level Order Traversal](https://leetcode.com/problems/binary-tree-level-order-traversal/)** (Medium). This is the worked example at the top of this section, so the step-by-step trace is up there. Full solution:

```js
function levelOrder(root) {
  if (root === null) return [];
  const result = [];
  let level = [root];                            // the current level
  while (level.length > 0) {
    result.push(level.map(node => node.val));    // record this level
    const nextLevel = [];                        // the level below
    for (const node of level) {
      if (node.left) nextLevel.push(node.left);
      if (node.right) nextLevel.push(node.right);
    }
    level = nextLevel;                           // swap arrays: no shift() needed
  }
  return result;
}
```
```python
def levelOrder(root):
    if root is None:
        return []
    result = []
    level = [root]                               # the current level
    while level:
        result.append([node.val for node in level])  # record this level
        nextLevel = []                           # the level below
        for node in level:
            if node.left:
                nextLevel.append(node.left)
            if node.right:
                nextLevel.append(node.right)
        level = nextLevel                        # swap lists: no popleft() needed
    return result
```

</details>

<details id="lc-199">
<summary><b>199. Binary Tree Right Side View</b> (Medium)</summary>

**[199. Binary Tree Right Side View](https://leetcode.com/problems/binary-tree-right-side-view/)** (Medium). Tree `[1, 2, 3, 4]`: 1 has children 2 and 3; 2 has a left child 4.

The trap is walking only right children: here that gives `[1, 3]` and misses `4`. **Key idea:** you see exactly one node per level, the rightmost one. Run level-order BFS and keep the last node of each level.

| level | nodes, left to right | last one (seen) |
|---|---|---|
| 0 | `[1]` | `1` |
| 1 | `[2, 3]` | `3` |
| 2 | `[4]` | `4` |

Answer `[1, 3, 4]`. Node 4 is a *left* child but nothing on its level is to its right, so it is seen: "just follow right children" would miss it. O(n) time, O(w) space (w = widest level).

**Solution:**

```js
function rightSideView(root) {
  if (root === null) return [];
  const seen = [];
  let level = [root];                          // the current level
  while (level.length > 0) {
    seen.push(level[level.length - 1].val);    // rightmost node of this level
    const nextLevel = [];
    for (const node of level) {
      if (node.left !== null) nextLevel.push(node.left);
      if (node.right !== null) nextLevel.push(node.right);
    }
    level = nextLevel;
  }
  return seen;
}
```
```python
def rightSideView(root):
    if root is None:
        return []
    seen = []
    level = [root]                             # the current level
    while len(level) > 0:
        seen.append(level[-1].val)             # rightmost node of this level
        nextLevel = []
        for node in level:
            if node.left is not None: nextLevel.append(node.left)
            if node.right is not None: nextLevel.append(node.right)
        level = nextLevel
    return seen
```

</details>

<details id="lc-103">
<summary><b>103. Binary Tree Zigzag Level Order Traversal</b> (Medium, extra practice)</summary>

**[103. Binary Tree Zigzag Level Order Traversal](https://leetcode.com/problems/binary-tree-zigzag-level-order-traversal/)** (Medium, extra practice). Tree `[1, 2, 3, 4, 5, 6, 7]`: 1 has children 2 and 3; 2 has children 4 and 5; 3 has children 6 and 7.

Changing the order you visit children per level gets confusing fast. **Key idea:** run the normal level-order BFS, and reverse the values of every odd level before recording them. No flag needed: `res.length` is the current level's number, so "odd level" is `res.length % 2 === 1`.

| level | BFS order | direction | recorded |
|---|---|---|---|
| 0 | `[1]` | left to right | `[1]` |
| 1 | `[2, 3]` | **right to left: reverse** | `[3, 2]` |
| 2 | `[4, 5, 6, 7]` | left to right | `[4, 5, 6, 7]` |

Answer `[[1], [3, 2], [4, 5, 6, 7]]`. The BFS itself never changes; only the recorded copy is flipped on odd levels. O(n) time, O(w) space.

**Solution:**

```js
function zigzagLevelOrder(root) {
  if (root === null) return [];
  const res = [];
  let level = [root];
  while (level.length > 0) {
    const vals = [];
    const nextLevel = [];
    for (const node of level) {
      vals.push(node.val);
      if (node.left) {
        nextLevel.push(node.left);
      }
      if (node.right) {
        nextLevel.push(node.right);
      }
    }
    if (res.length % 2 === 1) {                 // odd level: read it right to left
      vals.reverse();
    }
    res.push(vals);
    level = nextLevel;
  }
  return res;
}
```
```python
def zigzagLevelOrder(root):
    if root is None:
        return []
    res = []
    level = [root]
    while level:
        vals = []
        nextLevel = []
        for node in level:
            vals.append(node.val)
            if node.left:
                nextLevel.append(node.left)
            if node.right:
                nextLevel.append(node.right)
        if len(res) % 2 == 1:                  # odd level: read it right to left
            vals.reverse()
        res.append(vals)
        level = nextLevel
    return res
```

</details>

<details id="lc-637">
<summary><b>637. Average of Levels in Binary Tree</b> (Easy, extra practice)</summary>

**[637. Average of Levels in Binary Tree](https://leetcode.com/problems/average-of-levels-in-binary-tree/)** (Easy, extra practice). Tree `[3, 9, 20, null, null, 15, 7]`: 3 has children 9 and 20; 20 has children 15 and 7.

**Key idea:** "per level" means level-order BFS. Each level is a complete list when you hold it, so sum it and divide by its length.

| level | values | sum | count | average |
|---|---|---|---|---|
| 0 | `[3]` | 3 | 1 | `3.0` |
| 1 | `[9, 20]` | 29 | 2 | `14.5` |
| 2 | `[15, 7]` | 22 | 2 | `11.0` |

Answer `[3.0, 14.5, 11.0]`. O(n) time, O(w) space. Use real division (`/` in Python 3), not integer division `//`.

**Solution:**

```js
function averageOfLevels(root) {
  const averages = [];
  let level = [root];                          // the tree has at least one node
  while (level.length > 0) {
    let total = 0;
    const nextLevel = [];
    for (const node of level) {
      total += node.val;
      if (node.left) {
        nextLevel.push(node.left);
      }
      if (node.right) {
        nextLevel.push(node.right);
      }
    }
    averages.push(total / level.length);       // this level is complete: average it
    level = nextLevel;
  }
  return averages;
}
```
```python
def averageOfLevels(root):
    averages = []
    level = [root]                             # the tree has at least one node
    while level:
        total = 0
        nextLevel = []
        for node in level:
            total += node.val
            if node.left:
                nextLevel.append(node.left)
            if node.right:
                nextLevel.append(node.right)
        averages.append(total / len(level))    # this level is complete: average it
        level = nextLevel
    return averages
```

</details>

<details id="lc-863">
<summary><b>863. All Nodes Distance K in Binary Tree</b> (Medium)</summary>

**[863. All Nodes Distance K in Binary Tree](https://leetcode.com/problems/all-nodes-distance-k-in-binary-tree/)** (Medium).

**Key idea:** A tree becomes an undirected graph once every node knows its parent. Run DFS once to map `parent.set(node, p)`, then run level-order BFS outward from `target` for exactly `k` levels.

**Complexity:** O(n) time, O(n) space.

```js
function distanceK(root, target, k) {
  const parent = new Map();
  function mark(node, p) {
    if (!node) return;
    parent.set(node, p);
    mark(node.left, node);
    mark(node.right, node);
  }
  mark(root, null);
  let q = [target];
  const seen = new Set([target]);
  for (let dist = 0; dist < k && q.length; dist++) {
    const next = [];
    for (const u of q) {
      for (const v of [u.left, u.right, parent.get(u)]) {
        if (v && !seen.has(v)) { seen.add(v); next.push(v); }
      }
    }
    q = next;
  }
  return q.map((n) => n.val);
}
```
```python
from collections import deque

def distanceK(root, target, k: int) -> list[int]:
    parent = {}
    def mark(node, p):
        if not node:
            return
        parent[node] = p
        mark(node.left, node)
        mark(node.right, node)
    mark(root, None)
    q, seen = deque([target]), {target}
    for _ in range(k):
        for _ in range(len(q)):
            u = q.popleft()
            for v in (u.left, u.right, parent[u]):
                if v and v not in seen:
                    seen.add(v)
                    q.append(v)
    return [n.val for n in q]
```
</details>

<!-- solved:end -->

## 10. BST
**Triggers:** "binary search tree". **In-order traversal of a BST = sorted order.** That one fact solves most of them.

**Worked example: [98. Validate Binary Search Tree](https://leetcode.com/problems/validate-binary-search-tree/)**. Tree `[5, 4, 6, null, null, 3, 7]`: 5 has children 4 and 6; 6 has children 3 and 7.

**The trap:** comparing each node only with its children says this tree is fine (4 < 5 < 6, and 3 < 6 < 7). But 3 sits in 5's RIGHT subtree, so it must be > 5. **Key idea:** pass the allowed `(low, high)` range down. Going left caps `high`; going right raises `low`.

| node | allowed range | check |
|---|---|---|
| 5 | (-∞, ∞) | ok |
| 4 | (-∞, 5) | ok |
| 6 | (5, ∞) | ok |
| 3 | (5, 6) | **FAIL** |

Answer `false`: node 3 breaks the range (5, 6).

**Same pattern, different costume** (say the pattern before reading further):
- "kth smallest value in a BST" → in-order traversal is sorted; stop at the kth node ([230](#lc-230)).
- "Lowest common ancestor in a BST" → both values smaller: go left; both bigger: go right; otherwise you're there ([235](#lc-235)).
- "Convert a sorted array to a balanced BST" → the middle element is the root, recurse on each half ([108](#lc-108)).

**How:**
- Validate BST: pass down `(min, max)` bounds; do NOT just compare with children.
- Kth smallest: in-order traversal, count down k.
- LCA in BST: if both < node go left, both > node go right, else node is the answer.

<!-- solved:begin -->
### Solved problems for this pattern
Try each one before opening it. Inside: the input, the key idea, a step-by-step trace from running the code, and the solution.

<details id="lc-98">
<summary><b>98. Validate Binary Search Tree</b> (Medium)</summary>

**[98. Validate Binary Search Tree](https://leetcode.com/problems/validate-binary-search-tree/)** (Medium). This is the worked example at the top of this section, so the step-by-step trace is up there. Full solution:

```js
function isValidBST(root) {
  function ok(node, low, high) {               // node.val must be strictly inside (low, high)
    if (!node) return true;
    if (node.val <= low || node.val >= high) return false;
    return ok(node.left, low, node.val) && ok(node.right, node.val, high);
  }
  return ok(root, -Infinity, Infinity);
}
```
```python
from math import inf

def isValidBST(root):
    def ok(node, low, high):                   # node.val must be strictly inside (low, high)
        if not node:
            return True
        if node.val <= low or node.val >= high:
            return False
        return ok(node.left, low, node.val) and ok(node.right, node.val, high)
    return ok(root, -inf, inf)
```

</details>

<details id="lc-230">
<summary><b>230. Kth Smallest Element in a BST</b> (Medium)</summary>

**[230. Kth Smallest Element in a BST](https://leetcode.com/problems/kth-smallest-element-in-a-bst/)** (Medium). Tree `[5, 3, 6, 2, 4, null, null, 1]`, `k = 3`. 5 has children 3 and 6; 3 has children 2 and 4; 2 has a left child 1.

Collecting all values and sorting is O(n log n) and ignores the BST. **Key idea:** in-order traversal of a BST visits values in sorted order. Do it iteratively with a stack and stop at the kth pop.

| stack after going left | pop (next smallest) | k left |
|---|---|---|
| `[5, 3, 2, 1]` | `1` | 2 |
| `[5, 3, 2]` | `2` | 1 |
| `[5, 3]` | `3` | **0: this is the answer** |

Answer `3`. O(h + k) time: it stops after k pops instead of sorting the whole tree. O(h) space for the stack.

**Solution:**

```js
function kthSmallest(root, k) {
  const stack = [];
  let node = root;
  while (true) {
    while (node) {                             // go as far left as possible
      stack.push(node);
      node = node.left;
    }
    node = stack.pop();                        // next smallest value
    k--;
    if (k === 0) return node.val;
    node = node.right;
  }
}
```
```python
def kthSmallest(root, k):
    stack = []
    node = root
    while True:
        while node:                            # go as far left as possible
            stack.append(node)
            node = node.left
        node = stack.pop()                     # next smallest value
        k -= 1
        if k == 0:
            return node.val
        node = node.right
```

</details>

<details id="lc-235">
<summary><b>235. Lowest Common Ancestor of a Binary Search Tree</b> (Medium)</summary>

**[235. Lowest Common Ancestor of a Binary Search Tree](https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/)** (Medium). Tree `[6, 2, 8, 0, 4, 7, 9, null, null, 3, 5]`, `p = 3`, `q = 5`. 6 has children 2 and 8; 2 has children 0 and 4; 8 has children 7 and 9; 4 has children 3 and 5.

The general LCA (236) searches the whole tree. **Key idea:** a BST tells you where `p` and `q` are. If both are smaller than the node, the LCA is to the left; both bigger, to the right. The first node where they split (or that equals one of them) is the answer.

| node | p = 3, q = 5 vs node | move |
|---|---|---|
| 6 | both smaller | go left |
| 2 | both bigger | go right |
| 4 | one on each side | **stop: answer `4`** |

Answer `4`. Only one path from the root is walked: O(h) time, O(1) space. If p or q *is* the node, that also counts as "not both on one side", so the node is the answer.

**Solution:**

```js
function lowestCommonAncestor(root, p, q) {
  let node = root;
  while (node) {
    if (p.val < node.val && q.val < node.val) {
      node = node.left;
    } else if (p.val > node.val && q.val > node.val) {
      node = node.right;
    } else {
      return node;                             // they split here, or one of them is here
    }
  }
}
```
```python
def lowestCommonAncestor(root, p, q):
    node = root
    while node:
        if p.val < node.val and q.val < node.val:
            node = node.left
        elif p.val > node.val and q.val > node.val:
            node = node.right
        else:
            return node                        # they split here, or one of them is here
```

</details>

<details id="lc-108">
<summary><b>108. Convert Sorted Array to Binary Search Tree</b> (Easy, extra practice)</summary>

**[108. Convert Sorted Array to Binary Search Tree](https://leetcode.com/problems/convert-sorted-array-to-binary-search-tree/)** (Easy, extra practice). `nums = [-10, -3, 0, 5, 9]`.

Inserting the values one by one into a BST gives a straight chain, because they arrive sorted. **Key idea:** the middle value goes at the root, so half the values go left and half go right. Recurse on each half with index bounds (no slicing needed).

| lo..hi | values | mid | node | placed as |
|---|---|---|---|---|
| 0..4 | `[-10, -3, 0, 5, 9]` | 2 | `0` | root |
| 0..1 | `[-10, -3]` | 0 | `-10` | left child of 0 |
| 1..1 | `[-3]` | 1 | `-3` | right child of -10 |
| 3..4 | `[5, 9]` | 3 | `5` | right child of 0 |
| 4..4 | `[9]` | 4 | `9` | right child of 5 |

Answer `[0, -10, 5, null, -3, null, 9]`. Taking the middle each time splits the rest evenly, so the heights differ by at most 1. O(n) time, O(log n) recursion depth. Other balanced answers are also accepted.

**Solution:**

```js
function sortedArrayToBST(nums) {
  function build(lo, hi) {
    if (lo > hi) return null;
    const mid = Math.floor((lo + hi) / 2);
    const node = new TreeNode(nums[mid]);
    node.left = build(lo, mid - 1);
    node.right = build(mid + 1, hi);
    return node;
  }
  return build(0, nums.length - 1);
}
```
```python
def sortedArrayToBST(nums):
    def build(lo, hi):
        if lo > hi:
            return None
        mid = (lo + hi) // 2
        node = TreeNode(nums[mid])
        node.left = build(lo, mid - 1)
        node.right = build(mid + 1, hi)
        return node
    return build(0, len(nums) - 1)
```

</details>

<details id="lc-938">
<summary><b>938. Range Sum of BST</b> (Easy)</summary>

**[938. Range Sum of BST](https://leetcode.com/problems/range-sum-of-bst/)** (Easy).

**Key idea:** Use BST ordering to prune whole subtrees: if `node.val < low`, skip left; if `node.val > high`, skip right.

**Complexity:** O(n) worst-case, O(k + h) average time, O(h) space.

```js
function rangeSumBST(root, low, high) {
  if (!root) return 0;
  if (root.val < low) return rangeSumBST(root.right, low, high);
  if (root.val > high) return rangeSumBST(root.left, low, high);
  return root.val + rangeSumBST(root.left, low, high) + rangeSumBST(root.right, low, high);
}
```
```python
def rangeSumBST(root, low: int, high: int) -> int:
    if not root:
        return 0
    if root.val < low:
        return rangeSumBST(root.right, low, high)
    if root.val > high:
        return rangeSumBST(root.left, low, high)
    return root.val + rangeSumBST(root.left, low, high) + rangeSumBST(root.right, low, high)
```
</details>

<!-- solved:end -->

## 11. Heap / Top-K
**Triggers:** "k largest/smallest/closest/most frequent", "merge k sorted", "always take the cheapest next", running median, scheduling.

**Worked example: [215. Kth Largest Element in an Array](https://leetcode.com/problems/kth-largest-element-in-an-array/)**. `nums = [3, 2, 1, 5, 6, 4]`, `k = 2`.

Sorting works in O(n log n). **Key idea:** you only need the top k, so keep a **min-heap of size k**. Its top is the smallest of the k largest seen so far, which is exactly the kth largest. Anything smaller gets popped. O(n log k).

| x | popped (heap had > k) | heap after (sorted for reading) | top = kth largest so far |
|---|---|---|---|
| 3 | - | [3] | 3 |
| 2 | - | [2, 3] | 2 |
| 1 | 1 | [2, 3] | 2 |
| 5 | 2 | [3, 5] | 3 |
| 6 | 3 | [5, 6] | 5 |
| 4 | 4 | [5, 6] | 5 |

Answer `5`.

**Same pattern, different costume** (say the pattern before reading further):
- "k most frequent elements" → count, then a heap of size k keyed by count ([347](#lc-347); bucket sort also works).
- "k closest points to the origin" → MAX-heap of size k keyed by distance ([973](#lc-973)).
- "Merge k sorted lists" → heap holding the current head of each list ([23](#lc-23); see k-way merge below).
- "Smash the two heaviest stones each turn" → max-heap, pop two, push the difference ([1046](#lc-1046)).

**Template:**
```js
const Heap = require('../toolkit/ds').Heap;   // in an OA: TYPE IT (toolkit/ds.js)
// k largest -> keep a MIN-heap of size k; the top is the kth largest
const h = new Heap((a, b) => a - b);
for (const x of nums) {
  h.push(x);
  if (h.size() > k) {
    h.pop();                           // drop the smallest
  }
}
return h.peek();
// k closest points -> MAX-heap by distance, size k
const mh = new Heap((a, b) => b[0] - a[0]);
```
```python
import heapq                                 # stdlib: available on every OA platform
h = []                                        # k largest -> MIN-heap of size k
for x in nums:
    heapq.heappush(h, x)
    if len(h) > k:
        heapq.heappop(h)                     # drop the smallest
return h[0]
# MAX-heap: push -x. Pairs: push (priority, index, item) so ties never compare the items.
```
**Traps (Python):** before Python 3.14 `heapq` is min-only. 3.14 added `heappush_max` and `heappop_max`, but judges often run an older version, so keep negating for a max-heap. It also compares whole tuples, so add a tiebreak index. **Traps (JS):** JS has no heap. On LeetCode you *can* use `MinPriorityQueue`, but **CodeSignal / HackerRank / Codility don't have it**. Practise with your own. Sorting (O(n log n)) is often acceptable if you're stuck. Say so out loud, then mention the heap.

### Variant: two heaps (running median)
Example: [295. Find Median from Data Stream](https://leetcode.com/problems/find-median-from-data-stream/). Keep the smaller half in a MAX-heap and the larger half in a MIN-heap, with sizes equal or `low` one bigger. The median sits on the tops. To add x: push to `low`, move `low`'s top to `high`, and if `high` is now bigger, move its top back.

| add | low half (max-heap) | high half (min-heap) | median |
|---|---|---|---|
| 5 | [5] | [] | 5 |
| 15 | [5] | [15] | 10 |
| 1 | [1, 5] | [15] | 5 |
| 3 | [1, 3] | [5, 15] | 4 |
| 8 | [1, 3, 5] | [8, 15] | 5 |

Each add is O(log n) and each median is O(1). Lyft has reported a sliding-window version of this.

```js
class MedianFinder {
  constructor() {
    this.low = new Heap((a, b) => b - a);   // max-heap: smaller half
    this.high = new Heap((a, b) => a - b);  // min-heap: larger half
  }
  addNum(x) {
    this.low.push(x);
    this.high.push(this.low.pop());                              // biggest of low moves up
    if (this.high.size() > this.low.size()) {                    // keep low >= high
      this.low.push(this.high.pop());
    }
  }
  findMedian() {
    if (this.low.size() > this.high.size()) {
      return this.low.peek();
    }
    return (this.low.peek() + this.high.peek()) / 2;
  }
}
```
```python
class MedianFinder:
    def __init__(self):
        self.low = []                         # max-heap (store -x): smaller half
        self.high = []                        # min-heap: larger half

    def addNum(self, x):
        heapq.heappush(self.low, -x)
        heapq.heappush(self.high, -heapq.heappop(self.low))      # biggest of low moves up
        if len(self.high) > len(self.low):                       # keep len(low) >= len(high)
            heapq.heappush(self.low, -heapq.heappop(self.high))

    def findMedian(self):
        if len(self.low) > len(self.high):
            return -self.low[0]
        return (-self.low[0] + self.high[0]) / 2
```

### Variant: k-way merge
Example: [23. Merge k Sorted Lists](https://leetcode.com/problems/merge-k-sorted-lists/), lists `[[1, 4, 5], [1, 3, 4], [2, 6]]`. The heap holds one entry per list: its current smallest. Pop the global minimum, then push the next element from the SAME list. O(N log k) for N total elements. Store `(value, list index, position)` so ties never compare nodes.

| pop | push next from same list | heap after | output |
|---|---|---|---|
| 1 (list 0) | 4 (list 0) | [1, 2, 4] | [1] |
| 1 (list 1) | 3 (list 1) | [2, 3, 4] | [1, 1] |
| 2 (list 2) | 6 (list 2) | [3, 4, 6] | [1, 1, 2] |
| 3 (list 1) | 4 (list 1) | [4, 4, 6] | [1, 1, 2, 3] |
| 4 (list 0) | 5 (list 0) | [4, 5, 6] | [1, 1, 2, 3, 4] |
| 4 (list 1) | - | [5, 6] | [1, 1, 2, 3, 4, 4] |
| 5 (list 0) | - | [6] | [1, 1, 2, 3, 4, 4, 5] |
| 6 (list 2) | - | [] | [1, 1, 2, 3, 4, 4, 5, 6] |

```js
function mergeK(lists) {
  const h = new Heap((a, b) => a[0] - b[0]);                 // [value, listIndex, position]
  for (let i = 0; i < lists.length; i++) {
    if (lists[i].length > 0) {
      h.push([lists[i][0], i, 0]);                           // first element of each list
    }
  }
  const out = [];
  while (h.size() > 0) {
    const top = h.pop();
    const v = top[0];
    const i = top[1];
    const j = top[2];
    out.push(v);
    if (j + 1 < lists[i].length) {
      h.push([lists[i][j + 1], i, j + 1]);                   // next element from the SAME list
    }
  }
  return out;
}
```
```python
def merge_k(lists):
    h = []                                                 # (value, list index, position)
    for i in range(len(lists)):
        if len(lists[i]) > 0:
            heapq.heappush(h, (lists[i][0], i, 0))         # first element of each list
    out = []
    while len(h) > 0:
        top = heapq.heappop(h)
        v = top[0]
        i = top[1]
        j = top[2]
        out.append(v)
        if j + 1 < len(lists[i]):
            heapq.heappush(h, (lists[i][j + 1], i, j + 1)) # next element from the SAME list
    return out
```

<!-- solved:begin -->
### Solved problems for this pattern
Try each one before opening it. Inside: the input, the key idea, a step-by-step trace from running the code, and the solution.

<details id="lc-1046">
<summary><b>1046. Last Stone Weight</b> (Easy)</summary>

**[1046. Last Stone Weight](https://leetcode.com/problems/last-stone-weight/)** (Easy). `stones = [2, 7, 4, 1, 8, 1]`.

Re-sorting the stones after every smash costs O(n log n) per turn. **Key idea:** a max-heap hands you the two heaviest in O(log n). Pop two, push back the difference (always, even a 0: a 0 stone is harmless), repeat until one stone is left and return it.

| smash (heaviest two) | pushed back | heap after (heaviest first) |
|---|---|---|
| 8 vs 7 | 1 | `[4, 2, 1, 1, 1]` |
| 4 vs 2 | 2 | `[2, 1, 1, 1]` |
| 2 vs 1 | 1 | `[1, 1, 1]` |
| 1 vs 1 | 0 (both destroyed) | `[1, 0]` |
| 1 vs 0 | 1 | `[1]` |

Answer `1`. O(n log n): each smash removes exactly one stone and costs O(log n).

**Solution:**

```js
function lastStoneWeight(stones) {
  const heap = new Heap((a, b) => b - a);      // Heap: toolkit/ds.js (max-heap)
  for (const stone of stones) {
    heap.push(stone);
  }
  while (heap.size() > 1) {
    const heaviest = heap.pop();
    const second = heap.pop();
    heap.push(heaviest - second);              // equal stones leave a 0, which is harmless
  }
  return heap.peek();                          // the last stone, or 0 if all were destroyed
}
```
```python
import heapq


def lastStoneWeight(stones):
    heap = []                                  # max-heap: store -stone
    for stone in stones:
        heapq.heappush(heap, -stone)
    while len(heap) > 1:
        heaviest = -heapq.heappop(heap)
        second = -heapq.heappop(heap)
        heapq.heappush(heap, -(heaviest - second))   # equal stones leave a 0, which is harmless
    return -heap[0]                            # the last stone, or 0 if all were destroyed
```

</details>

<details id="lc-215">
<summary><b>215. Kth Largest Element in an Array</b> (Medium)</summary>

**[215. Kth Largest Element in an Array](https://leetcode.com/problems/kth-largest-element-in-an-array/)** (Medium). This is the worked example at the top of this section, so the step-by-step trace is up there. Full solution:

```js
function findKthLargest(nums, k) {
  const minHeap = new Heap((a, b) => a - b);   // Heap: toolkit/ds.js (min-heap of the k largest so far)
  for (const num of nums) {
    minHeap.push(num);
    if (minHeap.size() > k) {
      minHeap.pop();                           // drop the smallest of k + 1
    }
  }
  return minHeap.peek();                       // smallest of the k largest = kth largest
}
```
```python
import heapq


def findKthLargest(nums, k):
    minHeap = []                               # min-heap holding the k largest seen so far
    for num in nums:
        heapq.heappush(minHeap, num)
        if len(minHeap) > k:
            heapq.heappop(minHeap)             # drop the smallest of k + 1
    return minHeap[0]                          # smallest of the k largest = kth largest
```

</details>

<details id="lc-973">
<summary><b>973. K Closest Points to Origin</b> (Medium)</summary>

**[973. K Closest Points to Origin](https://leetcode.com/problems/k-closest-points-to-origin/)** (Medium). `points = [[3, 3], [5, -1], [-2, 4], [1, 1]]`, `k = 2`.

Sorting every point by distance is O(n log n). **Key idea:** keep a MAX-heap of size k keyed by squared distance. Its top is the farthest of the k closest so far, so when a closer point arrives the top is the one to drop.

| point | dist² | popped (farthest, heap had > k) | heap after (dist²) |
|---|---|---|---|
| `[3, 3]` | 18 | - | `[3, 3]` (18) |
| `[5, -1]` | 26 | - | `[3, 3]` (18), `[5, -1]` (26) |
| `[-2, 4]` | 20 | `[5, -1]` (dist² 26) | `[3, 3]` (18), `[-2, 4]` (20) |
| `[1, 1]` | 2 | `[-2, 4]` (dist² 20) | `[1, 1]` (2), `[3, 3]` (18) |

Answer `[[1, 1], [3, 3]]` (any order). O(n log k) time, O(k) space. Compare squared distances: no square root needed.

**Solution:**

```js
function kClosest(points, k) {
  const heap = new Heap((a, b) => b[0] - a[0]);   // Heap: toolkit/ds.js (MAX-heap of [dist², x, y])
  for (const [x, y] of points) {
    heap.push([x * x + y * y, x, y]);
    if (heap.size() > k) {
      heap.pop();                                 // too many: drop the farthest
    }
  }
  const closest = [];
  while (heap.size() > 0) {
    const [dist, x, y] = heap.pop();
    closest.push([x, y]);
  }
  return closest;
}
```
```python
import heapq


def kClosest(points, k):
    heap = []                                  # MAX-heap of size k: (-dist², x, y)
    for x, y in points:
        heapq.heappush(heap, (-(x * x + y * y), x, y))
        if len(heap) > k:
            heapq.heappop(heap)                # too many: drop the farthest
    closest = []
    for dist, x, y in heap:
        closest.append([x, y])
    return closest
```

</details>

<details id="lc-692">
<summary><b>692. Top K Frequent Words</b> (Medium)</summary>

**[692. Top K Frequent Words](https://leetcode.com/problems/top-k-frequent-words/)** (Medium). `words = ["i", "love", "leetcode", "i", "love", "coding"]`, `k = 3`.

Count, then sort every distinct word: O(m log m). **Key idea:** put `(count, word)` pairs in a heap ordered by count descending, then word ascending, and pop k times. The tie-break is the whole lesson: it has to live in the comparator.

| step | popped (word×count) | output | heap left (best first) |
|---|---|---|---|
| heapify | - | `[]` | i×2, love×2, coding×1, leetcode×1 |
| pop | i×2 | `["i"]` | love×2, coding×1, leetcode×1 |
| pop | love×2 | `["i", "love"]` | coding×1, leetcode×1 |
| pop | coding×1 | `["i", "love", "coding"]` | leetcode×1 |

Answer `["i", "love", "coding"]`. `i` beats `love` and `coding` beats `leetcode` on the alphabetical tie-break. O(m + k log m) for m distinct words.

**Solution:**

```js
function topKFrequent(words, k) {
  const count = new Map();                     // word -> how many times it appears
  for (const word of words) {
    count.set(word, (count.get(word) || 0) + 1);
  }
  // best first: higher count, then A to Z on ties
  const heap = new Heap((a, b) => {            // Heap: toolkit/ds.js
    if (a[0] !== b[0]) return b[0] - a[0];
    return a[1] < b[1] ? -1 : 1;              // plain string order, like Python; words are unique here
  });
  for (const word of count.keys()) {
    heap.push([count.get(word), word]);        // [count, word]
  }
  const result = [];
  for (let i = 0; i < k; i++) {
    result.push(heap.pop()[1]);                // keep just the word
  }
  return result;
}
```
```python
import heapq


def topKFrequent(words, k):
    count = {}                                 # word -> how many times it appears
    for word in words:
        count[word] = count.get(word, 0) + 1
    heap = []
    for word in count:
        heap.append((-count[word], word))      # -count: most frequent pops first; ties pop A to Z
    heapq.heapify(heap)
    result = []
    for _ in range(k):
        result.append(heapq.heappop(heap)[1])  # keep just the word
    return result
```

</details>

<details id="lc-621">
<summary><b>621. Task Scheduler</b> (Medium)</summary>

**[621. Task Scheduler](https://leetcode.com/problems/task-scheduler/)** (Medium). `tasks = ["A", "A", "A", "B", "B", "B"]`, `n = 2`.

Trying every order is factorial. **Key idea:** each time unit, run the ready task with the most copies left (max-heap). Only the counts matter, not the task names, so the heap holds plain numbers. A task that just ran waits in a `cooling` queue with the time it is ready again (`time + n`) and goes back into the heap at that time. When the heap is empty, the CPU idles.

| time | runs (copies → left) | ready heap after | cooling (copiesLeft, ready after) |
|---|---|---|---|
| 1 | 3 → 2 | [3] | (2, 3) |
| 2 | 3 → 2 | [] | (2, 3), (2, 4) |
| 3 | idle | [2] | (2, 4) |
| 4 | 2 → 1 | [2] | (1, 6) |
| 5 | 2 → 1 | [] | (1, 6), (1, 7) |
| 6 | idle | [1] | (1, 7) |
| 7 | 1 → 0 | [1] | - |
| 8 | 1 → 0 | [] | - |

Answer `8`. One loop pass per time unit, and the heap and the queue each hold at most 26 numbers, so O(answer) time. Shortcut formula: `max(len(tasks), (maxCount - 1) * (n + 1) + numberOfTasksWithMaxCount)`.

**Solution:**

```js
function leastInterval(tasks, n) {
  const count = new Map();                     // task -> how many copies
  for (const task of tasks) {
    if (count.has(task)) {
      count.set(task, count.get(task) + 1);
    } else {
      count.set(task, 1);
    }
  }
  const ready = new Heap((a, b) => b - a);     // Heap: toolkit/ds.js (max-heap of copies left)
  for (const copies of count.values()) {
    ready.push(copies);
  }
  const cooling = [];                          // queue of [copiesLeft, time it is ready again]
  let time = 0;
  while (ready.size() > 0 || cooling.length > 0) {
    time++;
    if (ready.size() > 0) {
      const copiesLeft = ready.pop() - 1;      // run the task with the most copies left
      if (copiesLeft > 0) {
        cooling.push([copiesLeft, time + n]);  // it may run again after time + n
      }
    }
    if (cooling.length > 0 && cooling[0][1] === time) {
      ready.push(cooling.shift()[0]);          // cooldown over: back into the heap
    }
  }
  return time;
}
```
```python
import heapq
from collections import Counter, deque


def leastInterval(tasks, n):
    count = Counter(tasks)                     # task -> how many copies
    ready = []                                 # max-heap of copies left (store -copies)
    for copies in count.values():
        heapq.heappush(ready, -copies)
    cooling = deque()                          # queue of (copiesLeft, time it is ready again)
    time = 0
    while ready or cooling:
        time += 1
        if ready:
            copiesLeft = -heapq.heappop(ready) - 1   # run the task with the most copies left
            if copiesLeft > 0:
                cooling.append((copiesLeft, time + n))   # it may run again after time + n
        if cooling and cooling[0][1] == time:
            heapq.heappush(ready, -cooling.popleft()[0])  # cooldown over: back into the heap
    return time
```

</details>

<details id="lc-295">
<summary><b>295. Find Median from Data Stream</b> (Hard)</summary>

**[295. Find Median from Data Stream](https://leetcode.com/problems/find-median-from-data-stream/)** (Hard). This is the worked example at the top of this section, so the step-by-step trace is up there. Full solution:

```js
class MedianFinder {
  constructor() {
    this.low = new Heap((a, b) => b - a);      // Heap: toolkit/ds.js (max-heap: smaller half)
    this.high = new Heap((a, b) => a - b);     // Heap: toolkit/ds.js (min-heap: larger half)
  }
  addNum(num) {
    this.low.push(num);
    this.high.push(this.low.pop());            // biggest of low moves up
    if (this.high.size() > this.low.size()) {  // keep low >= high
      this.low.push(this.high.pop());
    }
  }
  findMedian() {
    if (this.low.size() > this.high.size()) return this.low.peek();
    return (this.low.peek() + this.high.peek()) / 2;
  }
}
```
```python
import heapq


class MedianFinder:
    def __init__(self):
        self.low = []                          # low = max-heap (store -x)
        self.high = []                         # high = min-heap

    def addNum(self, num):
        heapq.heappush(self.low, -num)
        heapq.heappush(self.high, -heapq.heappop(self.low))   # biggest of low moves up
        if len(self.high) > len(self.low):                    # keep len(low) >= len(high)
            heapq.heappush(self.low, -heapq.heappop(self.high))

    def findMedian(self):
        if len(self.low) > len(self.high):
            return -self.low[0]
        return (-self.low[0] + self.high[0]) / 2
```

</details>

<details id="lc-23">
<summary><b>23. Merge k Sorted Lists</b> (Hard, extra practice)</summary>

**[23. Merge k Sorted Lists](https://leetcode.com/problems/merge-k-sorted-lists/)** (Hard, extra practice). This is the worked example at the top of this section, so the step-by-step trace is up there. Full solution:

```js
function mergeKLists(lists) {
  const heap = new Heap((a, b) => a.val - b.val);  // Heap: toolkit/ds.js (min-heap of list heads)
  for (const node of lists) {
    if (node) {
      heap.push(node);                             // the head of every non-empty list
    }
  }
  const dummy = new ListNode();
  let tail = dummy;
  while (heap.size() > 0) {
    const node = heap.pop();                       // smallest head of all lists
    tail.next = node;
    tail = node;
    if (node.next) {                               // next node from the SAME list
      heap.push(node.next);
    }
  }
  return dummy.next;
}
```
```python
import heapq


def mergeKLists(lists):
    # (value, list index, node): the index breaks ties so nodes are never compared
    heap = []
    for i, node in enumerate(lists):
        if node:
            heapq.heappush(heap, (node.val, i, node))  # the head of every non-empty list
    dummy = ListNode()
    tail = dummy
    while len(heap) > 0:
        _, i, node = heapq.heappop(heap)               # smallest head of all lists
        tail.next = node
        tail = node
        if node.next:                                  # next node from the SAME list
            heapq.heappush(heap, (node.next.val, i, node.next))
    return dummy.next
```

</details>

<details id="lc-1834">
<summary><b>1834. Single-Threaded CPU</b> (Medium)</summary>

**[1834. Single-Threaded CPU](https://leetcode.com/problems/single-threaded-cpu/)** (Medium).

**Key idea:** Tag each task with its original index and sort by `enqueueTime`. Maintain a min-heap ordered by `(processingTime, index)`. Advance `time` to the next task if the heap is empty, push all tasks with `enqueueTime <= time`, and pop the shortest available task.

**Complexity:** O(n log n) time, O(n) space.

```js
function getOrder(tasks) {
  const arr = tasks.map(([enq, proc], i) => [enq, proc, i]).sort((a, b) => a[0] - b[0]);
  const pq = new MinPriorityQueue((x) => x[0] * 1e6 + x[1]); // or custom Heap comparing [proc, idx]
  const res = [];
  let time = 0, i = 0;
  while (i < arr.length || !pq.isEmpty()) {
    if (pq.isEmpty() && time < arr[i][0]) time = arr[i][0];
    while (i < arr.length && arr[i][0] <= time) {
      pq.enqueue([arr[i][1], arr[i][2]]);
      i++;
    }
    const [proc, idx] = pq.dequeue();
    time += proc;
    res.push(idx);
  }
  return res;
}
```
```python
import heapq

def getOrder(tasks: list[list[int]]) -> list[int]:
    arr = sorted((enq, proc, i) for i, (enq, proc) in enumerate(tasks))
    pq, res, time, i = [], [], 0, 0
    while i < len(arr) or pq:
        if not pq and time < arr[i][0]:
            time = arr[i][0]
        while i < len(arr) and arr[i][0] <= time:
            heapq.heappush(pq, (arr[i][1], arr[i][2]))
            i += 1
        proc, idx = heapq.heappop(pq)
        time += proc
        res.append(idx)
    return res
```
</details>

<!-- solved:end -->

## 12. Intervals
**Triggers:** meetings, bookings, time ranges, "overlap", "merge", "minimum rooms".

**Worked example: [56. Merge Intervals](https://leetcode.com/problems/merge-intervals/)**. `intervals = [[1, 3], [8, 10], [2, 6], [9, 12], [15, 18]]`.

**Key idea:** sort by start (`[[1, 3], [2, 6], [8, 10], [9, 12], [15, 18]]`). Now an interval can only overlap the LAST merged one, so one pass is enough.

| interval | decision | merged so far |
|---|---|---|
| [1, 3] | first interval | [[1, 3]] |
| [2, 6] | 2 ≤ 3 overlaps → extend end to max(3, 6) | [[1, 6]] |
| [8, 10] | 8 > 6 → new interval | [[1, 6], [8, 10]] |
| [9, 12] | 9 ≤ 10 overlaps → extend end to max(10, 12) | [[1, 6], [8, 12]] |
| [15, 18] | 15 > 12 → new interval | [[1, 6], [8, 12], [15, 18]] |

Answer `[[1, 6], [8, 12], [15, 18]]`.

**Same pattern, different costume** (say the pattern before reading further):
- "Insert a new meeting into a sorted, non-overlapping list" → copy what's before, merge what overlaps, copy the rest ([57](#lc-57)).
- "Fewest removals so nothing overlaps" → sort by END, greedily keep the earliest-ending ([435](#lc-435)).
- "How many rooms do these meetings need?" → line sweep, §23 ([253](#lc-253)).
- "Can one person attend all meetings?" → sort, check each start ≥ previous end ([252](https://leetcode.com/problems/meeting-rooms/) (Premium)).

**Template:**
```js
intervals.sort((a, b) => a[0] - b[0]);        // ALWAYS sort by start first
const merged = [intervals[0]];
for (let i = 1; i < intervals.length; i++) {
  const start = intervals[i][0];
  const end = intervals[i][1];
  const last = merged[merged.length - 1];
  if (start <= last[1]) {
    last[1] = Math.max(last[1], end);           // overlap -> extend
  } else {
    merged.push([start, end]);
  }
}
// "How many at once?" (meeting rooms): sweep line
// events: +1 at start, -1 at end; sort by time, ends before starts at the same time
```
```python
intervals.sort(key=lambda iv: iv[0])          # ALWAYS sort by start first
merged = [intervals[0]]
for i in range(1, len(intervals)):
    start = intervals[i][0]
    end = intervals[i][1]
    last = merged[-1]
    if start <= last[1]:
        last[1] = max(last[1], end)           # overlap -> extend
    else:
        merged.append([start, end])
```

<!-- solved:begin -->
### Solved problems for this pattern
Try each one before opening it. Inside: the input, the key idea, a step-by-step trace from running the code, and the solution.

<details id="lc-56">
<summary><b>56. Merge Intervals</b> (Medium)</summary>

**[56. Merge Intervals](https://leetcode.com/problems/merge-intervals/)** (Medium). This is the worked example at the top of this section, so the step-by-step trace is up there. Full solution:

```js
function merge(intervals) {
  intervals.sort((a, b) => a[0] - b[0]);         // sort by start
  const merged = [];
  for (const [start, end] of intervals) {
    const last = merged[merged.length - 1];       // undefined while merged is empty
    if (last && start <= last[1]) {
      last[1] = Math.max(last[1], end);           // overlaps the last merged one: extend it
    } else {
      merged.push([start, end]);                  // gap (or very first one): start a new interval
    }
  }
  return merged;
}
```
```python
def merge(intervals):
    intervals.sort(key=lambda iv: iv[0])         # sort by start
    merged = []
    for start, end in intervals:
        last = merged[-1] if merged else None     # None while merged is empty
        if last and start <= last[1]:
            last[1] = max(last[1], end)           # overlaps the last merged one: extend it
        else:
            merged.append([start, end])           # gap (or very first one): start a new interval
    return merged
```

</details>

<details id="lc-57">
<summary><b>57. Insert Interval</b> (Medium)</summary>

**[57. Insert Interval](https://leetcode.com/problems/insert-interval/)** (Medium). `intervals = [[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]]`, `newInterval = [4, 8]`.

Appending the new interval and re-running Merge Intervals costs O(n log n). **Key idea:** the list is already sorted, so one pass is enough. Each interval is in one of three places relative to the new one: fully LEFT of it (ends before it starts), fully RIGHT of it (starts after it ends), or overlapping it (absorb it, so the new interval grows). The answer is `left + [merged new interval] + right`.

| interval | decision | new interval now | left | right |
|---|---|---|---|---|
| `[1, 2]` | ends 2 < start 4: left | `[4, 8]` | `[[1, 2]]` | `[]` |
| `[3, 5]` | overlaps `[4, 8]`: absorb | `[3, 8]` | `[[1, 2]]` | `[]` |
| `[6, 7]` | overlaps `[3, 8]`: absorb | `[3, 8]` | `[[1, 2]]` | `[]` |
| `[8, 10]` | overlaps `[3, 8]`: absorb | `[3, 10]` | `[[1, 2]]` | `[]` |
| `[12, 16]` | starts 12 > end 10: right | `[3, 10]` | `[[1, 2]]` | `[[12, 16]]` |

Answer `[[1, 2]] + [[3, 10]] + [[12, 16]]` = `[[1, 2], [3, 10], [12, 16]]`. O(n): the input is already sorted, so no sort is needed. Touching intervals like `[8, 10]` and `[4, 8]` count as overlapping, hence strict `<` and `>`.

**Solution:**

```js
function insert(intervals, newInterval) {
  let [start, end] = newInterval;
  const left = [];
  const right = [];
  for (const interval of intervals) {
    if (interval[1] < start) {
      left.push(interval);                     // ends before the new one starts
    } else if (interval[0] > end) {
      right.push(interval);                    // starts after the new one ends
    } else {
      start = Math.min(start, interval[0]);    // overlaps: absorb into the new one
      end = Math.max(end, interval[1]);
    }
  }
  return [...left, [start, end], ...right];
}
```
```python
def insert(intervals, newInterval):
    start, end = newInterval
    left = []
    right = []
    for interval in intervals:
        if interval[1] < start:
            left.append(interval)                  # ends before the new one starts
        elif interval[0] > end:
            right.append(interval)                 # starts after the new one ends
        else:
            start = min(start, interval[0])        # overlaps: absorb into the new one
            end = max(end, interval[1])
    return left + [[start, end]] + right
```

</details>

<details id="lc-435">
<summary><b>435. Non-overlapping Intervals</b> (Medium)</summary>

**[435. Non-overlapping Intervals](https://leetcode.com/problems/non-overlapping-intervals/)** (Medium). `intervals = [[1, 2], [2, 3], [3, 4], [1, 3]]`.

Trying every subset to remove is O(2^n). **Key idea:** flip the question to "keep as many as possible". Sort by END and always keep the interval that finishes first, since it leaves the most room for the rest. Anything that overlaps the last kept interval is removed.

| interval (sorted by end) | decision | kept end | removed |
|---|---|---|---|
| `[1, 2]` | first: keep | 2 | 0 |
| `[2, 3]` | start 2 ≥ kept end 2: keep | 3 | 0 |
| `[1, 3]` | start 1 < kept end 3: remove | 3 | 1 |
| `[3, 4]` | start 3 ≥ kept end 3: keep | 4 | 1 |

Answer `1`. O(n log n) for the sort. Touching intervals like `[1, 2]` and `[2, 3]` do not overlap, hence `>=`.

**Solution:**

```js
function eraseOverlapIntervals(intervals) {
  intervals.sort((a, b) => a[1] - b[1]);       // earliest end first
  let removed = 0;
  let keptEnd = -Infinity;
  for (const [start, end] of intervals) {
    if (start >= keptEnd) {                    // fits after the last kept one: keep it
      keptEnd = end;
    } else {
      removed++;                               // overlaps: remove it
    }
  }
  return removed;
}
```
```python
def eraseOverlapIntervals(intervals):
    intervals.sort(key=lambda iv: iv[1])       # earliest end first
    removed = 0
    keptEnd = -float("inf")
    for start, end in intervals:
        if start >= keptEnd:                   # fits after the last kept one: keep it
            keptEnd = end
        else:
            removed += 1                       # overlaps: remove it
    return removed
```

</details>

<details id="lc-986">
<summary><b>986. Interval List Intersections</b> (Medium)</summary>

**[986. Interval List Intersections](https://leetcode.com/problems/interval-list-intersections/)** (Medium).

**Key idea:** Two pointers `i, j` over both sorted disjoint lists. Overlap exists iff `lo = max(a[0], b[0]) <= hi = min(a[1], b[1])`. Advance whichever interval ends first.

**Complexity:** O(m + n) time, O(1) extra space.

```js
function intervalIntersection(firstList, secondList) {
  const res = [];
  let i = 0, j = 0;
  while (i < firstList.length && j < secondList.length) {
    const lo = Math.max(firstList[i][0], secondList[j][0]);
    const hi = Math.min(firstList[i][1], secondList[j][1]);
    if (lo <= hi) res.push([lo, hi]);
    if (firstList[i][1] < secondList[j][1]) i++;
    else j++;
  }
  return res;
}
```
```python
def intervalIntersection(firstList: list[list[int]], secondList: list[list[int]]) -> list[list[int]]:
    res, i, j = [], 0, 0
    while i < len(firstList) and j < len(secondList):
        lo = max(firstList[i][0], secondList[j][0])
        hi = min(firstList[i][1], secondList[j][1])
        if lo <= hi:
            res.append([lo, hi])
        if firstList[i][1] < secondList[j][1]:
            i += 1
        else:
            j += 1
    return res
```
</details>

<!-- solved:end -->

## 13. Graphs: BFS / DFS (grids and adjacency lists)
**Triggers:** grid of cells, islands, "connected", "spread" (rotting/infection), "shortest path" with equal edge weights, dependencies.

**Worked example: [1091-style shortest path in a grid](https://leetcode.com/problems/shortest-path-in-binary-matrix/)**. Walk from `S` (top left) to `T` (bottom right), 4 directions, `#` is a wall:

```
S..#
.#..
...T
```

**Key idea:** BFS visits cells in rings of increasing distance, so the FIRST time it reaches a cell is the shortest distance. Mark cells visited when you PUSH them, not when you pop. Each cell below shows its BFS distance from S:

|  | col 0 | col 1 | col 2 | col 3 |
|---|---|---|---|---|
| row 0 | 0 | 1 | 2 | # |
| row 1 | 1 | # | 3 | 4 |
| row 2 | 2 | 3 | 4 | 5 |

Answer `5`. DFS could find *a* path but not guaranteed the shortest; BFS is.

**Same pattern, different costume** (say the pattern before reading further):
- "Count the islands" → loop over cells; each unvisited `1` starts a flood fill (BFS or DFS) and adds 1 ([200](#lc-200)).
- "Minutes until every orange rots" → MULTI-source BFS: push ALL rotten oranges first, count rings ([994](#lc-994)).
- "Clone a graph" → BFS/DFS with a map from old node to new node ([133](#lc-133)).
- "Number of connected friend groups" → DFS over an adjacency matrix, or union-find ([547](#lc-547)).

**Template:**
```js
// GRID BFS: shortest path / spreading. Mark visited WHEN PUSHING, not when popping
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const R = grid.length;
const C = grid[0].length;
const seen = [];                                // R x C grid of false
for (let r = 0; r < R; r++) {
  seen.push(new Array(C).fill(false));
}
const q = [[sr, sc, 0]];                        // [row, col, distance]
let head = 0;                                   // q[head] is the front of the queue
seen[sr][sc] = true;
while (head < q.length) {
  const cell = q[head];
  head++;
  const r = cell[0];
  const c = cell[1];
  const d = cell[2];
  if (r === tr && c === tc) return d;
  for (const dir of DIRS) {
    const nr = r + dir[0];
    const nc = c + dir[1];
    if (nr < 0 || nc < 0 || nr >= R || nc >= C) continue;
    if (seen[nr][nc] || grid[nr][nc] === WALL) continue;
    seen[nr][nc] = true;
    q.push([nr, nc, d + 1]);
  }
}

// ADJACENCY LIST from an edge list
const adj = [];
for (let i = 0; i < n; i++) {
  adj.push([]);
}
for (const edge of edges) {
  const u = edge[0];
  const v = edge[1];
  adj[u].push(v);                               // undirected: add both directions
  adj[v].push(u);
}
```
```python
from collections import deque
DIRS = [(1, 0), (-1, 0), (0, 1), (0, -1)]
R = len(grid)
C = len(grid[0])
seen = []                                    # R x C grid of False
for r in range(R):
    seen.append([False] * C)
q = deque()
q.append((sr, sc, 0))                        # (row, col, distance)
seen[sr][sc] = True                          # mark visited WHEN PUSHING
while len(q) > 0:
    cell = q.popleft()                       # never list.pop(0): O(n)
    r = cell[0]
    c = cell[1]
    d = cell[2]
    if r == tr and c == tc:
        return d
    for direction in DIRS:
        nr = r + direction[0]
        nc = c + direction[1]
        if nr < 0 or nc < 0 or nr >= R or nc >= C:
            continue
        if seen[nr][nc] or grid[nr][nc] == WALL:
            continue
        seen[nr][nc] = True
        q.append((nr, nc, d + 1))

# adjacency list
adj = []
for i in range(n):
    adj.append([])
for edge in edges:
    u = edge[0]
    v = edge[1]
    adj[u].append(v)                         # undirected: add both directions
    adj[v].append(u)
```
**Traps:** `q.shift()` is O(n). On a 1000×1000 grid it times out. Use the `head` index. Marking visited on pop instead of push makes duplicates explode. Multi-source BFS (rotting oranges): push ALL sources first. **Python:** `list.pop(0)` is the same O(n) trap: use `deque.popleft()`. Recursive DFS hits Python's 1000-frame limit on big grids: go iterative or call `sys.setrecursionlimit(10**6)`.

<!-- solved:begin -->
### Solved problems for this pattern
Try each one before opening it. Inside: the input, the key idea, a step-by-step trace from running the code, and the solution.

<details id="lc-200">
<summary><b>200. Number of Islands</b> (Medium)</summary>

**[200. Number of Islands](https://leetcode.com/problems/number-of-islands/)** (Medium). `grid` (`1` = land, `0` = water):
```
1 1 0 0 1
1 0 0 1 1
0 0 1 0 0
1 0 1 1 0
```

Checking every pair of land cells for a connecting path is far too slow. **Key idea:** scan the grid; each `1` you meet that is not yet visited is a new island. Flood fill it with BFS (`sinkIsland`) and sink every cell it reaches to `0`, so the scan never counts it again. One helper `isLand(r, c)` does the bounds check and the `'1'` check, so both loops use the same single test.

| found `1` at | `sinkIsland` sinks these cells | islands |
|---|---|---|
| (0, 0) | (0, 0), (1, 0), (0, 1) | 1 |
| (0, 4) | (0, 4), (1, 4), (1, 3) | 2 |
| (2, 2) | (2, 2), (3, 2), (3, 3) | 3 |
| (3, 0) | (3, 0) | 4 |

Answer `4`. `(1, 3)` and `(2, 2)` touch only diagonally, so they are in different islands. O(R·C) time: every cell is sunk at most once. O(R·C) space for the queue in the worst case.

**Solution:**

```js
function numIslands(grid) {
  const R = grid.length;
  const C = grid[0].length;
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  function isLand(r, c) {                        // inside the grid AND still '1'
    return r >= 0 && r < R && c >= 0 && c < C && grid[r][c] === '1';
  }

  function sinkIsland(r, c) {                    // BFS: turn the whole island into '0'
    grid[r][c] = '0';                            // sink when pushing, not when popping
    const queue = [[r, c]];
    for (let head = 0; head < queue.length; head++) {
      const [row, col] = queue[head];
      for (const [dr, dc] of DIRS) {
        const nr = row + dr;
        const nc = col + dc;
        if (!isLand(nr, nc)) continue;
        grid[nr][nc] = '0';
        queue.push([nr, nc]);
      }
    }
  }

  let islands = 0;
  for (let r = 0; r < R; r++) {
    for (let c = 0; c < C; c++) {
      if (isLand(r, c)) {                        // an unsunk '1' = a brand new island
        islands++;
        sinkIsland(r, c);
      }
    }
  }
  return islands;
}
```
```python
from collections import deque


def numIslands(grid):
    R = len(grid)
    C = len(grid[0])
    DIRS = [(1, 0), (-1, 0), (0, 1), (0, -1)]

    def isLand(r, c):                            # inside the grid AND still "1"
        return 0 <= r < R and 0 <= c < C and grid[r][c] == "1"

    def sinkIsland(r, c):                        # BFS: turn the whole island into "0"
        grid[r][c] = "0"                         # sink when pushing, not when popping
        queue = deque([(r, c)])
        while queue:
            row, col = queue.popleft()
            for dr, dc in DIRS:
                nr = row + dr
                nc = col + dc
                if not isLand(nr, nc):
                    continue
                grid[nr][nc] = "0"
                queue.append((nr, nc))

    islands = 0
    for r in range(R):
        for c in range(C):
            if isLand(r, c):                     # an unsunk "1" = a brand new island
                islands += 1
                sinkIsland(r, c)
    return islands
```

</details>

<details id="lc-695">
<summary><b>695. Max Area of Island</b> (Medium)</summary>

**[695. Max Area of Island](https://leetcode.com/problems/max-area-of-island/)** (Medium). `grid`:
```
1 1 0 0 0
1 0 0 1 1
0 0 1 1 0
0 1 0 0 0
```

Same scan as Number of Islands, but each flood fill also counts the cells it visits. **Key idea:** the area of the island at a cell is `1 + the areas of its 4 neighbours`, and water or off-grid is `0`. Sink each cell to `0` when you visit it so it is counted once. Call it on every cell and keep the largest.

| start | cells visited by the DFS | area | best |
|---|---|---|---|
| (0, 0) | (0, 0), (1, 0), (0, 1) | 3 | 3 |
| (1, 3) | (1, 3), (2, 3), (2, 2), (1, 4) | 4 | 4 |
| (3, 1) | (3, 1) | 1 | 4 |

Answer `4`. O(R·C) time: each land cell is visited once and then sunk, so it is never counted twice. O(R·C) space for the recursion stack on one big island.

**Solution:**

```js
function maxAreaOfIsland(grid) {
  const R = grid.length;
  const C = grid[0].length;

  function isLand(r, c) {
    return r >= 0 && r < R && c >= 0 && c < C && grid[r][c] === 1;
  }

  // area of the island at (r, c) = this cell + the areas around it
  function islandArea(r, c) {
    if (!isLand(r, c)) return 0;
    grid[r][c] = 0;                              // sink it so it is counted once
    return 1 + islandArea(r + 1, c) + islandArea(r - 1, c)
             + islandArea(r, c + 1) + islandArea(r, c - 1);
  }

  let best = 0;
  for (let r = 0; r < R; r++) {
    for (let c = 0; c < C; c++) {
      best = Math.max(best, islandArea(r, c));   // water returns 0
    }
  }
  return best;
}
```
```python
import sys
sys.setrecursionlimit(10**6)                     # recursive DFS can go R*C deep


def maxAreaOfIsland(grid):
    R = len(grid)
    C = len(grid[0])

    def isLand(r, c):
        return r >= 0 and r < R and c >= 0 and c < C and grid[r][c] == 1

    # area of the island at (r, c) = this cell + the areas around it
    def islandArea(r, c):
        if not isLand(r, c):
            return 0
        grid[r][c] = 0                           # sink it so it is counted once
        return (1 + islandArea(r + 1, c) + islandArea(r - 1, c)
                  + islandArea(r, c + 1) + islandArea(r, c - 1))

    best = 0
    for r in range(R):
        for c in range(C):
            best = max(best, islandArea(r, c))   # water returns 0
    return best
```

</details>

<details id="lc-994">
<summary><b>994. Rotting Oranges</b> (Medium)</summary>

**[994. Rotting Oranges](https://leetcode.com/problems/rotting-oranges/)** (Medium). `grid` (`2` rotten, `1` fresh, `0` empty), two rotten oranges at opposite corners:
```
2 1 1 1
0 0 1 1
1 1 1 2
```

Running a separate BFS from each rotten orange and taking minimums repeats work. **Key idea:** multi-source BFS. Start with ALL rotten oranges as the first ring. Each minute, every orange in the ring rots its fresh neighbors, and those newly rotten oranges become the next ring. If fresh oranges remain when no new ones rot, return `-1`.

| minute | newly rotten | fresh left | grid (rows split by /) |
|---|---|---|---|
| 0 | start: (0, 0), (2, 3) | 8 | `2111 / 0011 / 1112` |
| 1 | (0, 1), (1, 3), (2, 2) | 5 | `2211 / 0012 / 1122` |
| 2 | (0, 2), (0, 3), (1, 2), (2, 1) | 1 | `2222 / 0022 / 1222` |
| 3 | (2, 0) | 0 | `2222 / 0022 / 2222` |

Answer `3`. Both rotten oranges start in the first ring together, so the two waves spread at the same time and meet in the middle. O(R·C) time and space.

**Solution:**

```js
function orangesRotting(grid) {
  const R = grid.length;
  const C = grid[0].length;
  let rotten = [];                                 // this minute's ring of rotten oranges
  let fresh = 0;
  for (let r = 0; r < R; r++) {
    for (let c = 0; c < C; c++) {
      if (grid[r][c] === 2) rotten.push([r, c]);   // every rotten orange is a source
      if (grid[r][c] === 1) fresh++;
    }
  }
  const isFresh = (r, c) => r >= 0 && r < R && c >= 0 && c < C && grid[r][c] === 1;
  let minutes = 0;
  while (rotten.length > 0 && fresh > 0) {
    const newlyRotten = [];                        // one ring of the BFS = one minute
    for (const [r, c] of rotten) {
      for (const [nr, nc] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
        if (!isFresh(nr, nc)) continue;
        grid[nr][nc] = 2;                          // rot it when pushing, so it is pushed once
        fresh--;
        newlyRotten.push([nr, nc]);
      }
    }
    rotten = newlyRotten;
    minutes++;
  }
  return fresh === 0 ? minutes : -1;
}
```
```python
def orangesRotting(grid):
    R = len(grid)
    C = len(grid[0])
    rotten = []                                  # this minute's ring of rotten oranges
    fresh = 0
    for r in range(R):
        for c in range(C):
            if grid[r][c] == 2:
                rotten.append((r, c))            # every rotten orange is a source
            if grid[r][c] == 1:
                fresh += 1

    def isFresh(r, c):
        return 0 <= r < R and 0 <= c < C and grid[r][c] == 1

    minutes = 0
    while len(rotten) > 0 and fresh > 0:
        newlyRotten = []                         # one ring of the BFS = one minute
        for r, c in rotten:
            for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if not isFresh(nr, nc):
                    continue
                grid[nr][nc] = 2                 # rot it when pushing, so it is pushed once
                fresh -= 1
                newlyRotten.append((nr, nc))
        rotten = newlyRotten
        minutes += 1
    return minutes if fresh == 0 else -1
```

</details>

<details id="lc-133">
<summary><b>133. Clone Graph</b> (Medium)</summary>

**[133. Clone Graph](https://leetcode.com/problems/clone-graph/)** (Medium). `adjList = [[2, 4], [1, 3], [2, 4], [1, 3]]`: a square 1-2-3-4-1. You are given node 1.

Copying nodes naively recurses forever around the cycle and duplicates shared nodes. **Key idea:** BFS with a map from each original node to its clone. Create a clone the first time a node is seen (and queue it); every time, append the neighbor's clone to the current clone's neighbors.

| pop | neighbor | action | cloned so far |
|---|---|---|---|
| 1 | 2 | new clone of 2, queue it | `[1, 2]` |
| 1 | 4 | new clone of 4, queue it | `[1, 2, 4]` |
| 2 | 1 | already cloned: just link | `[1, 2, 4]` |
| 2 | 3 | new clone of 3, queue it | `[1, 2, 3, 4]` |
| 4 | 1 | already cloned: just link | `[1, 2, 3, 4]` |
| 4 | 3 | already cloned: just link | `[1, 2, 3, 4]` |
| 3 | 2 | already cloned: just link | `[1, 2, 3, 4]` |
| 3 | 4 | already cloned: just link | `[1, 2, 3, 4]` |

Answer: a new node `1` whose neighbors are clones `[2, 4]`, and so on. The map stops the cycle 1-2-3-4-1 from looping forever. O(V + E) time, O(V) space.

**Solution:**

```js
function cloneGraph(node) {
  if (!node) return null;
  const clones = new Map();                      // original -> copy, doubles as "visited"
  clones.set(node, new Node(node.val));
  const queue = [node];
  let head = 0;                                  // queue[head] is the front of the queue
  while (head < queue.length) {
    const current = queue[head];
    head++;
    for (const neighbor of current.neighbors) {
      if (!clones.has(neighbor)) {               // first visit: make its copy and queue it
        clones.set(neighbor, new Node(neighbor.val));
        queue.push(neighbor);
      }
      clones.get(current).neighbors.push(clones.get(neighbor));  // always link the copies
    }
  }
  return clones.get(node);
}
```
```python
from collections import deque


def cloneGraph(node):
    if not node:
        return None
    clones = {}                                  # original -> copy, doubles as "visited"
    clones[node] = Node(node.val)
    queue = deque([node])
    while queue:
        current = queue.popleft()
        for neighbor in current.neighbors:
            if neighbor not in clones:           # first visit: make its copy and queue it
                clones[neighbor] = Node(neighbor.val)
                queue.append(neighbor)
            clones[current].neighbors.append(clones[neighbor])  # always link the copies
    return clones[node]
```

</details>

<details id="lc-1091">
<summary><b>1091. Shortest Path in Binary Matrix</b> (Medium)</summary>

**[1091. Shortest Path in Binary Matrix](https://leetcode.com/problems/shortest-path-in-binary-matrix/)** (Medium). `grid` (`1` = wall), go from top left to bottom right moving in 8 directions:
```
0 0 1 0
1 0 1 0
0 0 1 0
0 1 0 0
```

Trying every path is exponential. **Key idea:** all steps cost 1, so BFS from `(0, 0)` reaches each cell first by a shortest path. Use 8 neighbors, and remember the answer counts cells, so the start already has length `1`. Mark a cell visited by turning it into a wall (`1`) when you push it. If the start is blocked, return `-1` right away; a blocked target is simply never reached.

|  | col 0 | col 1 | col 2 | col 3 |
|---|---|---|---|---|
| row 0 | 1 | 2 | # | . |
| row 1 | # | 2 | # | 6 |
| row 2 | 3 | 3 | # | 5 |
| row 3 | 4 | # | 4 | 5 |

Answer `5`. Each cell shows the path length (in cells) when BFS first reached it; `#` is a wall, `.` was never reached. The diagonal step `(2, 1)` to `(3, 2)` squeezes past two walls. The right column is only reached by coming back up from row 3, and BFS stops as soon as it pops the target, so `(0, 3)` is never reached. O(n²) time and space.

**Solution:**

```js
function shortestPathBinaryMatrix(grid) {
  const n = grid.length;
  if (grid[0][0] === 1) return -1;                   // blocked start (a blocked target is never pushed)
  const queue = [[0, 0, 1]];                         // [row, col, path length]; the start counts as 1 cell
  grid[0][0] = 1;                                    // visited = turn the cell into a wall, WHEN PUSHING
  for (let head = 0; head < queue.length; head++) {
    const [r, c, length] = queue[head];
    if (r === n - 1 && c === n - 1) return length;
    for (const dr of [-1, 0, 1]) {
      for (const dc of [-1, 0, 1]) {                 // all 8 neighbors (the cell itself is already a wall)
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nc < 0 || nr >= n || nc >= n || grid[nr][nc] === 1) continue;
        grid[nr][nc] = 1;
        queue.push([nr, nc, length + 1]);
      }
    }
  }
  return -1;
}
```
```python
from collections import deque


def shortestPathBinaryMatrix(grid):
    n = len(grid)
    if grid[0][0] == 1:                              # blocked start (a blocked target is never pushed)
        return -1
    queue = deque([(0, 0, 1)])                       # (row, col, path length); the start counts as 1 cell
    grid[0][0] = 1                                   # visited = turn the cell into a wall, WHEN PUSHING
    while queue:
        r, c, length = queue.popleft()
        if r == n - 1 and c == n - 1:
            return length
        for dr in [-1, 0, 1]:
            for dc in [-1, 0, 1]:                    # all 8 neighbors (the cell itself is already a wall)
                nr = r + dr
                nc = c + dc
                if nr < 0 or nc < 0 or nr >= n or nc >= n or grid[nr][nc] == 1:
                    continue
                grid[nr][nc] = 1
                queue.append((nr, nc, length + 1))
    return -1
```

</details>

<details id="lc-827">
<summary><b>827. Making A Large Island</b> (Hard)</summary>

**[827. Making A Large Island](https://leetcode.com/problems/making-a-large-island/)** (Hard). `grid`:
```
1 1 0
1 0 1
0 1 1
```

Flipping each `0` and re-running a flood fill is O(n⁴). **Key idea:** label every island once with its own id (`2`, `3`, ...) and record its area. Then a flipped `0` joins the DISTINCT islands it touches: size `1 + sum of their areas`. Use a set of ids, because one island can touch the cell from two sides.

| step | what it sees | size if flipped | best |
|---|---|---|---|
| label from (0, 0) | island `2`, size 3 | - | 3 |
| label from (1, 2) | island `3`, size 3 | - | 3 |
| flip (0, 2) | touches ids `[3, 2]`, distinct `[2, 3]` | 1 + 3 + 3 = 7 | 7 |
| flip (1, 1) | touches ids `[3, 2, 3, 2]`, distinct `[2, 3]` | 1 + 3 + 3 = 7 | 7 |
| flip (2, 0) | touches ids `[2, 3]`, distinct `[2, 3]` | 1 + 3 + 3 = 7 | 7 |

Answer `7`. Labelled grid after pass 1: `220 / 203 / 033`. At `(1, 1)` the cell touches the same islands from two sides each; adding sizes without the set would give `13`. O(n²) time and space: one labelling pass, one pass over the zeros.

**Solution:**

```js
function largestIsland(grid) {
  const n = grid.length;
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const inBounds = (r, c) => r >= 0 && r < n && c >= 0 && c < n;
  const areaOf = new Map();                      // island id -> area
  let best = 0;

  // Iterative DFS: relabel every 1 of this island as islandId, return its area
  function labelIsland(r, c, islandId) {
    grid[r][c] = islandId;                       // mark when pushing
    const stack = [[r, c]];
    let area = 0;
    while (stack.length > 0) {
      const [i, j] = stack.pop();
      area++;
      for (const [dr, dc] of DIRS) {
        const ni = i + dr;
        const nj = j + dc;
        if (inBounds(ni, nj) && grid[ni][nj] === 1) {
          grid[ni][nj] = islandId;
          stack.push([ni, nj]);
        }
      }
    }
    return area;
  }

  // Pass 1: give each island its own id. Ids start at 2 so they never clash with 0 / 1
  let nextId = 2;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (grid[r][c] !== 1) continue;
      const area = labelIsland(r, c, nextId);
      areaOf.set(nextId, area);
      best = Math.max(best, area);               // covers a grid with no 0 to flip
      nextId++;
    }
  }

  // Pass 2: flip each 0 and join the DISTINCT islands around it
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (grid[r][c] !== 0) continue;
      const touching = new Set();                // a set: count each island once
      for (const [dr, dc] of DIRS) {
        const i = r + dr;
        const j = c + dc;
        if (inBounds(i, j) && grid[i][j] > 1) touching.add(grid[i][j]);
      }
      let size = 1;                              // the flipped cell itself
      for (const islandId of touching) size += areaOf.get(islandId);
      best = Math.max(best, size);
    }
  }
  return best;
}
```
```python
def largestIsland(grid):
    n = len(grid)
    DIRS = [(1, 0), (-1, 0), (0, 1), (0, -1)]
    def inBounds(r, c):
        return 0 <= r < n and 0 <= c < n
    areaOf = {}                                  # island id -> area
    best = 0

    # Iterative DFS: relabel every 1 of this island as islandId, return its area
    def labelIsland(r, c, islandId):
        grid[r][c] = islandId                    # mark when pushing
        stack = [(r, c)]
        area = 0
        while stack:
            i, j = stack.pop()
            area += 1
            for dr, dc in DIRS:
                ni = i + dr
                nj = j + dc
                if inBounds(ni, nj) and grid[ni][nj] == 1:
                    grid[ni][nj] = islandId
                    stack.append((ni, nj))
        return area

    # Pass 1: give each island its own id. Ids start at 2 so they never clash with 0 / 1
    nextId = 2
    for r in range(n):
        for c in range(n):
            if grid[r][c] != 1:
                continue
            area = labelIsland(r, c, nextId)
            areaOf[nextId] = area
            best = max(best, area)               # covers a grid with no 0 to flip
            nextId += 1

    # Pass 2: flip each 0 and join the DISTINCT islands around it
    for r in range(n):
        for c in range(n):
            if grid[r][c] != 0:
                continue
            touching = set()                     # a set: count each island once
            for dr, dc in DIRS:
                i = r + dr
                j = c + dc
                if inBounds(i, j) and grid[i][j] > 1:
                    touching.add(grid[i][j])
            size = 1                             # the flipped cell itself
            for islandId in touching:
                size += areaOf[islandId]
            best = max(best, size)
    return best
```

</details>

<details id="lc-130">
<summary><b>130. Surrounded Regions</b> (Medium)</summary>

**[130. Surrounded Regions](https://leetcode.com/problems/surrounded-regions/)** (Medium). `board`:
```
X X X X X
X O O X X
X X O X O
X O X O O
X O X X X
```

Checking each `O` region for whether it escapes to the border is awkward. **Key idea:** flip the question. Only regions connected to a border `O` survive, so flood fill from every border `O` and mark those cells safe (`S`). Then one pass: `S` goes back to `O`, everything else becomes `X`. One helper, `markSafe(r, c)`, does all the checking (in bounds? still `O`?), the marking and the push, so the border scan and the flood fill both just call it.

| step | marked safe (`S`) | board (rows split by /) |
|---|---|---|
| border `O` cells | (2, 4), (3, 4), (4, 1) | `XXXXX / XOOXX / XXOXS / XOXOS / XSXXX` |
| pop (4, 1) | (3, 1) | `XXXXX / XOOXX / XXOXS / XSXOS / XSXXX` |
| pop (3, 1) | - | `XXXXX / XOOXX / XXOXS / XSXOS / XSXXX` |
| pop (3, 4) | (3, 3) | `XXXXX / XOOXX / XXOXS / XSXSS / XSXXX` |
| pop (3, 3) | - | `XXXXX / XOOXX / XXOXS / XSXSS / XSXXX` |
| pop (2, 4) | - | `XXXXX / XOOXX / XXOXS / XSXSS / XSXXX` |
| final pass | `S` back to `O`, every other cell to `X` | `XXXXX / XXXXX / XXXXO / XOXOO / XOXXX` |

Answer: the board after the final pass. The three interior `O` cells never connect to the border, so they flip to `X`. O(R·C) time and space.

**Solution:**

```js
function solve(board) {
  const R = board.length;
  const C = board[0].length;
  const stack = [];

  // Mark an 'O' as safe (S) and remember it; ignore anything else.
  function markSafe(r, c) {
    if (r < 0 || r >= R || c < 0 || c >= C) return;
    if (board[r][c] !== 'O') return;
    board[r][c] = 'S';
    stack.push([r, c]);
  }

  // 1. Every border 'O' is safe.
  for (let r = 0; r < R; r++) {
    for (let c = 0; c < C; c++) {
      const onBorder = r === 0 || r === R - 1 || c === 0 || c === C - 1;
      if (onBorder) markSafe(r, c);
    }
  }
  // 2. Anything connected to a safe cell is safe too.
  while (stack.length > 0) {
    const [r, c] = stack.pop();
    markSafe(r + 1, c);
    markSafe(r - 1, c);
    markSafe(r, c + 1);
    markSafe(r, c - 1);
  }
  // 3. Safe cells go back to 'O'; every other cell (captured 'O' or 'X') is 'X'.
  for (let r = 0; r < R; r++) {
    for (let c = 0; c < C; c++) {
      board[r][c] = board[r][c] === 'S' ? 'O' : 'X';
    }
  }
}
```
```python
def solve(board):
    R = len(board)
    C = len(board[0])
    stack = []

    # Mark an 'O' as safe (S) and remember it; ignore anything else.
    def markSafe(r, c):
        if r < 0 or r >= R or c < 0 or c >= C:
            return
        if board[r][c] != "O":
            return
        board[r][c] = "S"
        stack.append((r, c))

    # 1. Every border 'O' is safe.
    for r in range(R):
        for c in range(C):
            onBorder = r == 0 or r == R - 1 or c == 0 or c == C - 1
            if onBorder:
                markSafe(r, c)
    # 2. Anything connected to a safe cell is safe too.
    while stack:
        r, c = stack.pop()
        markSafe(r + 1, c)
        markSafe(r - 1, c)
        markSafe(r, c + 1)
        markSafe(r, c - 1)
    # 3. Safe cells go back to 'O'; every other cell (captured 'O' or 'X') is 'X'.
    for r in range(R):
        for c in range(C):
            board[r][c] = "O" if board[r][c] == "S" else "X"
```

</details>

<details id="lc-417">
<summary><b>417. Pacific Atlantic Water Flow</b> (Medium)</summary>

**[417. Pacific Atlantic Water Flow](https://leetcode.com/problems/pacific-atlantic-water-flow/)** (Medium). `heights` (Pacific touches the top and left edges, Atlantic the bottom and right):
```
1 2 2 3
3 2 3 4
2 4 5 3
6 7 1 4
```

Running a search downhill from every cell is O((R·C)²). **Key idea:** reverse the flow. Start a BFS from each ocean's edge cells and only step to a neighbor that is the same height or higher (water could flow from it back to you). The answer is the cells reached by both searches.

|  | col 0 | col 1 | col 2 | col 3 |
|---|---|---|---|---|
| row 0 | 1 P | 2 P | 2 P | 3 **PA** |
| row 1 | 3 P | 2 P | 3 P | 4 **PA** |
| row 2 | 2 P | 4 P | 5 **PA** | 3 A |
| row 3 | 6 **PA** | 7 **PA** | 1 A | 4 A |

Answer `[[0, 3], [1, 3], [2, 2], [3, 0], [3, 1]]`. Each cell shows its height, then `P` if the climb from the Pacific edges (top, left) reached it and `A` if the climb from the Atlantic edges (bottom, right) did. Cells with both are the answer. O(R·C) time and space: two BFS passes instead of one search per cell.

**Solution:**

```js
function pacificAtlantic(heights) {
  const R = heights.length;
  const C = heights[0].length;
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  function inBounds(r, c) {
    return r >= 0 && r < R && c >= 0 && c < C;
  }

  function climb(starts) {                       // BFS uphill from an ocean's edge cells
    const seen = [];                             // R x C grid of false
    for (let r = 0; r < R; r++) {
      seen.push(new Array(C).fill(false));
    }
    for (const [r, c] of starts) {
      seen[r][c] = true;
    }
    const queue = [...starts];
    for (let head = 0; head < queue.length; head++) {
      const [r, c] = queue[head];
      for (const [dr, dc] of DIRS) {
        const nr = r + dr;
        const nc = c + dc;
        if (!inBounds(nr, nc) || seen[nr][nc]) continue;
        if (heights[nr][nc] < heights[r][c]) continue;   // only step UP (or level): water flows back down to us
        seen[nr][nc] = true;
        queue.push([nr, nc]);
      }
    }
    return seen;
  }

  const pacificStarts = [];
  const atlanticStarts = [];
  for (let r = 0; r < R; r++) {
    for (let c = 0; c < C; c++) {
      if (r === 0 || c === 0) pacificStarts.push([r, c]);           // top or left edge
      if (r === R - 1 || c === C - 1) atlanticStarts.push([r, c]);  // bottom or right edge
    }
  }
  const pacific = climb(pacificStarts);
  const atlantic = climb(atlanticStarts);

  const result = [];
  for (let r = 0; r < R; r++) {
    for (let c = 0; c < C; c++) {
      if (pacific[r][c] && atlantic[r][c]) result.push([r, c]);     // reached by both oceans
    }
  }
  return result;
}
```
```python
from collections import deque


def pacificAtlantic(heights):
    R = len(heights)
    C = len(heights[0])
    DIRS = [(1, 0), (-1, 0), (0, 1), (0, -1)]

    def inBounds(r, c):
        return 0 <= r < R and 0 <= c < C

    def climb(starts):                           # BFS uphill from an ocean's edge cells
        seen = []                                # R x C grid of False
        for r in range(R):
            seen.append([False] * C)
        for r, c in starts:
            seen[r][c] = True
        queue = deque(starts)
        while queue:
            r, c = queue.popleft()
            for dr, dc in DIRS:
                nr = r + dr
                nc = c + dc
                if not inBounds(nr, nc) or seen[nr][nc]:
                    continue
                if heights[nr][nc] < heights[r][c]:   # only step UP (or level): water flows back down to us
                    continue
                seen[nr][nc] = True
                queue.append((nr, nc))
        return seen

    pacificStarts = []
    atlanticStarts = []
    for r in range(R):
        for c in range(C):
            if r == 0 or c == 0:                 # top or left edge
                pacificStarts.append((r, c))
            if r == R - 1 or c == C - 1:         # bottom or right edge
                atlanticStarts.append((r, c))
    pacific = climb(pacificStarts)
    atlantic = climb(atlanticStarts)

    result = []
    for r in range(R):
        for c in range(C):
            if pacific[r][c] and atlantic[r][c]:  # reached by both oceans
                result.append([r, c])
    return result
```

</details>

<details id="lc-127">
<summary><b>127. Word Ladder</b> (Hard)</summary>

**[127. Word Ladder](https://leetcode.com/problems/word-ladder/)** (Hard). `beginWord = "hit"`, `endWord = "cog"`, `wordList = ["hot", "dot", "dog", "lot", "log", "cog"]`.

Comparing each word with every other word to build the graph is O(N² · L). **Key idea:** words are nodes and one-letter changes are edges, all of cost 1, so BFS gives the shortest ladder. Find neighbors fast with wildcard buckets: `hot` sits in `*ot`, `h*t` and `ho*`, and any word in the same bucket is one change away.

| pop | length | newly queued | queue after |
|---|---|---|---|
| `"hit"` | 1 | hot (via `h*t`) | `["hot"]` |
| `"hot"` | 2 | dot (via `*ot`), lot (via `*ot`) | `["dot", "lot"]` |
| `"dot"` | 3 | dog (via `do*`) | `["lot", "dog"]` |
| `"lot"` | 3 | log (via `lo*`) | `["dog", "log"]` |
| `"dog"` | 4 | cog (via `*og`) | `["log", "cog"]` |
| `"log"` | 4 | - | `["cog"]` |
| `"cog"` | 5 | reached `endWord`: stop | `[]` |

Answer `5` (`hit → hot → dot → dog → cog`, counting words). The `*` buckets find all neighbors of a word in O(L) lookups instead of comparing it with every word. O(N · L²) time, O(N · L) space.

**Solution:**

```js
function ladderLength(beginWord, endWord, wordList) {
  if (!wordList.includes(endWord)) return 0;

  // "hot" -> ["*ot", "h*t", "ho*"]. Two words sharing a pattern are one letter apart
  function patternsOf(word) {
    const patterns = [];
    for (let i = 0; i < word.length; i++) {
      patterns.push(word.slice(0, i) + '*' + word.slice(i + 1));
    }
    return patterns;
  }

  const buckets = new Map();                     // "h*t" -> every word matching it
  for (const word of [beginWord, ...wordList]) { // beginWord too, so every lookup finds a bucket
    for (const pattern of patternsOf(word)) {
      if (!buckets.has(pattern)) buckets.set(pattern, []);
      buckets.get(pattern).push(word);
    }
  }

  const visited = new Set([beginWord]);
  const queue = [[beginWord, 1]];                // length counts words, so the start is 1
  for (let head = 0; head < queue.length; head++) {
    const [word, length] = queue[head];
    if (word === endWord) return length;
    for (const pattern of patternsOf(word)) {
      for (const nextWord of buckets.get(pattern)) {
        if (visited.has(nextWord)) continue;
        visited.add(nextWord);                   // mark visited WHEN PUSHING
        queue.push([nextWord, length + 1]);
      }
      buckets.set(pattern, []);                  // a bucket only needs expanding once
    }
  }
  return 0;
}
```
```python
from collections import deque


def ladderLength(beginWord, endWord, wordList):
    if endWord not in wordList:
        return 0

    # "hot" -> ["*ot", "h*t", "ho*"]. Two words sharing a pattern are one letter apart
    def patternsOf(word):
        patterns = []
        for i in range(len(word)):
            patterns.append(word[:i] + "*" + word[i + 1:])
        return patterns

    buckets = {}                                 # "h*t" -> every word matching it
    for word in [beginWord] + wordList:          # beginWord too, so every lookup finds a bucket
        for pattern in patternsOf(word):
            if pattern not in buckets:
                buckets[pattern] = []
            buckets[pattern].append(word)

    visited = {beginWord}
    queue = deque([(beginWord, 1)])              # length counts words, so the start is 1
    while queue:
        word, length = queue.popleft()
        if word == endWord:
            return length
        for pattern in patternsOf(word):
            for nextWord in buckets[pattern]:
                if nextWord in visited:
                    continue
                visited.add(nextWord)            # mark visited WHEN PUSHING
                queue.append((nextWord, length + 1))
            buckets[pattern] = []                # a bucket only needs expanding once
    return 0
```

</details>

<details id="lc-399">
<summary><b>399. Evaluate Division</b> (Medium)</summary>

**[399. Evaluate Division](https://leetcode.com/problems/evaluate-division/)** (Medium).

**Key idea:** Model each equation `a / b = val` as two directed weighted edges: `a -> b (val)` and `b -> a (1 / val)`. Answer each query `(src, dst)` by BFS/DFS multiplying edge weights along the path.

**Complexity:** O(Q * (V + E)) time, O(V + E) space.

```js
function calcEquation(equations, values, queries) {
  const g = new Map();
  for (let i = 0; i < equations.length; i++) {
    const [a, b] = equations[i], v = values[i];
    if (!g.has(a)) g.set(a, []);
    if (!g.has(b)) g.set(b, []);
    g.get(a).push([b, v]);
    g.get(b).push([a, 1 / v]);
  }
  function bfs(src, dst) {
    if (!g.has(src) || !g.has(dst)) return -1.0;
    const q = [[src, 1.0]], seen = new Set([src]);
    for (let h = 0; h < q.length; h++) {
      const [u, prod] = q[h];
      if (u === dst) return prod;
      for (const [v, w] of g.get(u)) {
        if (!seen.has(v)) { seen.add(v); q.push([v, prod * w]); }
      }
    }
    return -1.0;
  }
  return queries.map(([a, b]) => bfs(a, b));
}
```
```python
from collections import defaultdict, deque

def calcEquation(equations: list[list[str]], values: list[float], queries: list[list[str]]) -> list[float]:
    g = defaultdict(list)
    for (a, b), v in zip(equations, values):
        g[a].append((b, v))
        g[b].append((a, 1.0 / v))

    def bfs(src: str, dst: str) -> float:
        if src not in g or dst not in g:
            return -1.0
        q, seen = deque([(src, 1.0)]), {src}
        while q:
            u, prod = q.popleft()
            if u == dst:
                return prod
            for v, w in g[u]:
                if v not in seen:
                    seen.add(v)
                    q.append((v, prod * w))
        return -1.0

    return [bfs(a, b) for a, b in queries]
```
</details>

<!-- solved:end -->

## 14. Topological sort
**Triggers:** "prerequisites", "order of tasks", "build order", "can all courses be finished" (= is there a cycle in a directed graph).

**Worked example: [210. Course Schedule II](https://leetcode.com/problems/course-schedule-ii/)**. `numCourses = 4`, `prerequisites = [[1, 0], [2, 0], [3, 1], [3, 2]]` (`[a, b]` means take b before a). Starting in-degrees `[0, 1, 1, 2]`.

**Key idea (Kahn's algorithm):** a course with in-degree 0 has no unmet prerequisites, so take it. Taking it lowers the in-degree of every course that depends on it; any that hit 0 join the queue.

| take | in-degrees after | newly free | queue | order |
|---|---|---|---|---|
| 0 | [0, 0, 0, 2] | [1, 2] | [1, 2] | [0] |
| 1 | [0, 0, 0, 1] | - | [2] | [0, 1] |
| 2 | [0, 0, 0, 0] | [3] | [3] | [0, 1, 2] |
| 3 | [0, 0, 0, 0] | - | [] | [0, 1, 2, 3] |

Answer `[0, 1, 2, 3]`. If the order is shorter than n, some courses never reached 0: there's a cycle, so return `[]`.

**Same pattern, different costume** (say the pattern before reading further):
- "Can you finish all courses?" → same algorithm, return `len(order) == n` ([207](#lc-207)).
- "Build order for packages with dependencies" → topo sort of the dependency graph.
- "Alien dictionary: letter order from sorted words" → edges from the first differing letter, then topo sort ([269](https://leetcode.com/problems/alien-dictionary/) (Premium)).

**Template:**
```js
// Kahn's algorithm (BFS on in-degrees)
const indeg = new Array(n).fill(0);
const adj = [];
for (let i = 0; i < n; i++) {
  adj.push([]);
}
for (const pair of prereqs) {
  const a = pair[0];
  const b = pair[1];                    // b must come before a
  adj[b].push(a);
  indeg[a]++;
}
const q = [];
for (let i = 0; i < n; i++) {
  if (indeg[i] === 0) {
    q.push(i);                          // no prerequisites: ready now
  }
}
const order = [];
for (let h = 0; h < q.length; h++) {
  const u = q[h];
  order.push(u);
  for (const v of adj[u]) {
    indeg[v]--;
    if (indeg[v] === 0) {
      q.push(v);
    }
  }
}
if (order.length === n) {
  return order;
}
return [];                              // shorter -> cycle
```
```python
indeg = [0] * n
adj = []
for i in range(n):
    adj.append([])
for pair in prereqs:
    a = pair[0]
    b = pair[1]                              # b must come before a
    adj[b].append(a)
    indeg[a] += 1
q = deque()
for i in range(n):
    if indeg[i] == 0:
        q.append(i)                          # no prerequisites: ready now
order = []
while len(q) > 0:
    u = q.popleft()
    order.append(u)
    for v in adj[u]:
        indeg[v] -= 1
        if indeg[v] == 0:
            q.append(v)
if len(order) == n:
    return order
return []                                    # shorter -> cycle
```

<!-- solved:begin -->
### Solved problems for this pattern
Try each one before opening it. Inside: the input, the key idea, a step-by-step trace from running the code, and the solution.

<details id="lc-207">
<summary><b>207. Course Schedule</b> (Medium)</summary>

**[207. Course Schedule](https://leetcode.com/problems/course-schedule/)** (Medium). `numCourses = 5`, `prerequisites = [[1, 0], [2, 1], [3, 2], [2, 3], [4, 0]]` (`[a, b]` means take `b` before `a`). Courses `2` and `3` require each other.

All courses can be finished exactly when the prerequisite graph has no cycle. **Key idea:** run Kahn's algorithm (the same as Course Schedule II) and just count how many courses get taken. Courses on a cycle never reach in-degree 0, so the count falls short.

| take | in-degrees after | newly free | queue | taken |
|---|---|---|---|---|
| start | `[0, 1, 2, 1, 1]` | - | `[0]` | 0 |
| 0 | `[0, 0, 2, 1, 0]` | `[1, 4]` | `[1, 4]` | 1 |
| 1 | `[0, 0, 1, 1, 0]` | - | `[4]` | 2 |
| 4 | `[0, 0, 1, 1, 0]` | - | `[]` | 3 |

Answer `False`. The queue empties after 3 of 5 courses: `2` and `3` each wait on the other, so their in-degree never reaches 0. O(V + E) time and space.

**Solution:**

```js
function canFinish(numCourses, prerequisites) {
  const inDegree = new Array(numCourses).fill(0);  // prerequisites still unmet
  const unlocks = [];                              // unlocks[p] = courses that need p
  for (let i = 0; i < numCourses; i++) {
    unlocks.push([]);
  }
  for (const [course, prereq] of prerequisites) {  // take prereq before course
    unlocks[prereq].push(course);
    inDegree[course]++;
  }

  const queue = [];
  for (let i = 0; i < numCourses; i++) {
    if (inDegree[i] === 0) {
      queue.push(i);                               // no prerequisites: ready now
    }
  }

  let taken = 0;
  let head = 0;
  while (head < queue.length) {
    const course = queue[head];
    head++;
    taken++;
    for (const nextCourse of unlocks[course]) {
      inDegree[nextCourse]--;
      if (inDegree[nextCourse] === 0) {
        queue.push(nextCourse);                    // its last prerequisite is done
      }
    }
  }
  return taken === numCourses;                     // fewer -> a cycle blocked some courses
}
```
```python
from collections import deque


def canFinish(numCourses, prerequisites):
    inDegree = [0] * numCourses                  # prerequisites still unmet
    unlocks = []                                 # unlocks[p] = courses that need p
    for i in range(numCourses):
        unlocks.append([])
    for course, prereq in prerequisites:         # take prereq before course
        unlocks[prereq].append(course)
        inDegree[course] += 1

    queue = deque()
    for i in range(numCourses):
        if inDegree[i] == 0:
            queue.append(i)                      # no prerequisites: ready now

    taken = 0
    while queue:
        course = queue.popleft()
        taken += 1
        for nextCourse in unlocks[course]:
            inDegree[nextCourse] -= 1
            if inDegree[nextCourse] == 0:
                queue.append(nextCourse)         # its last prerequisite is done
    return taken == numCourses                   # fewer -> a cycle blocked some courses
```

</details>

<details id="lc-210">
<summary><b>210. Course Schedule II</b> (Medium)</summary>

**[210. Course Schedule II](https://leetcode.com/problems/course-schedule-ii/)** (Medium). This is the worked example at the top of this section, so the step-by-step trace is up there. Full solution:

```js
function findOrder(numCourses, prerequisites) {
  const inDegree = new Array(numCourses).fill(0);  // unmet prerequisites per course
  const unlocks = [];                              // unlocks[p] = courses that need p
  for (let i = 0; i < numCourses; i++) {
    unlocks.push([]);
  }
  for (const [course, prereq] of prerequisites) {  // take prereq before course
    unlocks[prereq].push(course);
    inDegree[course]++;
  }

  const queue = [];
  for (let i = 0; i < numCourses; i++) {
    if (inDegree[i] === 0) {
      queue.push(i);                               // nothing to wait for: ready now
    }
  }

  const order = [];
  let head = 0;
  while (head < queue.length) {
    const course = queue[head];
    head++;
    order.push(course);
    for (const nextCourse of unlocks[course]) {
      inDegree[nextCourse]--;                      // one fewer prerequisite left
      if (inDegree[nextCourse] === 0) {
        queue.push(nextCourse);
      }
    }
  }
  return order.length === numCourses ? order : []; // shorter -> a cycle blocked some
}
```
```python
from collections import deque


def findOrder(numCourses, prerequisites):
    inDegree = [0] * numCourses                  # unmet prerequisites per course
    unlocks = []                                 # unlocks[p] = courses that need p
    for i in range(numCourses):
        unlocks.append([])
    for course, prereq in prerequisites:         # take prereq before course
        unlocks[prereq].append(course)
        inDegree[course] += 1

    queue = deque()
    for i in range(numCourses):
        if inDegree[i] == 0:
            queue.append(i)                      # nothing to wait for: ready now

    order = []
    while queue:
        course = queue.popleft()
        order.append(course)
        for nextCourse in unlocks[course]:
            inDegree[nextCourse] -= 1            # one fewer prerequisite left
            if inDegree[nextCourse] == 0:
                queue.append(nextCourse)
    return order if len(order) == numCourses else []   # shorter -> a cycle blocked some
```

</details>
<!-- solved:end -->

## 15. Union-find
**Triggers:** "number of connected components", "are x and y connected", edges arriving one by one, "redundant edge".

**Worked example: [684. Redundant Connection](https://leetcode.com/problems/redundant-connection/)**. Nodes 1-5, `edges = [[1, 2], [1, 3], [2, 4], [3, 4], [4, 5]]`, added in order.

**Key idea:** union-find tracks which nodes are already connected. `find(x)` walks up to the group's root. For each edge, if both ends already share a root, they were connected before this edge, so the edge creates a cycle. Otherwise join the groups.

| edge | find(a) | find(b) | action | parent of nodes 1-5 after |
|---|---|---|---|---|
| [1, 2] | 1 | 2 | join: parent[2] = 1 | [1, 1, 3, 4, 5] |
| [1, 3] | 1 | 3 | join: parent[3] = 1 | [1, 1, 1, 4, 5] |
| [2, 4] | 1 | 4 | join: parent[4] = 1 | [1, 1, 1, 1, 5] |
| [3, 4] | 1 | 1 | **same root → this edge closes a cycle** | [1, 1, 1, 1, 5] |
| [4, 5] | 1 | 5 | join: parent[5] = 1 | [1, 1, 1, 1, 1] |

Answer `[3, 4]`.

**Same pattern, different costume** (say the pattern before reading further):
- "How many connected components?" → start with n groups and subtract 1 for every successful union ([323](https://leetcode.com/problems/number-of-connected-components-in-an-undirected-graph/) (Premium), [547](#lc-547)).
- "Merge accounts that share an email" → union account indexes by shared email ([721](#lc-721)).
- "Islands appear one at a time; report the count after each" → union with land neighbours as cells are added ([305](https://leetcode.com/problems/number-of-islands-ii/) (Premium)).

**Template:** `UnionFind` in [toolkit/ds.js](toolkit/ds.js) / [toolkit/ds.py](toolkit/ds.py). Memorize: `find` with path compression, `union` returns false when already joined (= that edge makes a cycle).

<!-- solved:begin -->
### Solved problems for this pattern
Try each one before opening it. Inside: the input, the key idea, a step-by-step trace from running the code, and the solution.

<details id="lc-547">
<summary><b>547. Number of Provinces</b> (Medium)</summary>

**[547. Number of Provinces](https://leetcode.com/problems/number-of-provinces/)** (Medium). `isConnected` for 5 cities: `0`, `1`, `3` are all friends with each other, and `2` is friends with `4`.
```
1 1 0 1 0
1 1 0 1 0
0 0 1 0 1
1 1 0 1 0
0 0 1 0 1
```

A DFS from each unvisited city also works in O(n²). **Key idea (union-find):** start with `n` provinces. For each friendship (upper triangle only, the matrix is symmetric), call `union`; it returns true only when it merges two different groups, and each such merge removes one province.

| friends | roots | action | parent after | provinces |
|---|---|---|---|---|
| (0, 1) | 0, 1 | join: parent[1] = 0 | `[0, 0, 2, 3, 4]` | 4 |
| (0, 3) | 0, 3 | join: parent[3] = 0 | `[0, 0, 2, 0, 4]` | 3 |
| (1, 3) | 0, 0 | same root: already one province | `[0, 0, 2, 0, 4]` | 3 |
| (2, 4) | 2, 4 | join: parent[4] = 2 | `[0, 0, 2, 0, 2]` | 2 |

Answer `2`. Start with 5 provinces and subtract 1 per successful join. The pair `(1, 3)` was already linked through `0`, so it changes nothing. O(n² · α(n)) time: the matrix has n² cells. O(n) space.

**Solution:**

```js
function findCircleNum(isConnected) {
  const n = isConnected.length;
  const parent = [];
  for (let i = 0; i < n; i++) {
    parent.push(i);                              // every city starts as its own province
  }

  function find(x) {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];             // path halving
      x = parent[x];
    }
    return x;
  }

  function union(a, b) {
    const rootA = find(a);
    const rootB = find(b);
    if (rootA === rootB) return false;           // already in the same province
    parent[rootB] = rootA;
    return true;
  }

  let provinces = n;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {            // the matrix is symmetric: upper triangle is enough
      if (isConnected[i][j] === 1 && union(i, j)) {
        provinces--;                             // two provinces became one
      }
    }
  }
  return provinces;
}
```
```python
def findCircleNum(isConnected):
    n = len(isConnected)
    parent = []
    for i in range(n):
        parent.append(i)                         # every city starts as its own province

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]        # path halving
            x = parent[x]
        return x

    def union(a, b):
        rootA = find(a)
        rootB = find(b)
        if rootA == rootB:
            return False                         # already in the same province
        parent[rootB] = rootA
        return True

    provinces = n
    for i in range(n):
        for j in range(i + 1, n):                # the matrix is symmetric: upper triangle is enough
            if isConnected[i][j] == 1 and union(i, j):
                provinces -= 1                   # two provinces became one
    return provinces
```

</details>

<details id="lc-684">
<summary><b>684. Redundant Connection</b> (Medium)</summary>

**[684. Redundant Connection](https://leetcode.com/problems/redundant-connection/)** (Medium). This is the worked example at the top of this section, so the step-by-step trace is up there. Full solution:

```js
function findRedundantConnection(edges) {
  const n = edges.length;                        // nodes are 1..n
  const parent = [];
  for (let i = 0; i <= n; i++) {
    parent.push(i);                              // every node starts as its own root
  }
  function find(x) {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];             // path halving
      x = parent[x];
    }
    return x;
  }
  for (const [a, b] of edges) {
    const rootA = find(a);
    const rootB = find(b);
    if (rootA === rootB) return [a, b];          // already connected: this edge closes the cycle
    parent[rootB] = rootA;                       // join the two groups
  }
}
```
```python
def findRedundantConnection(edges):
    n = len(edges)                               # nodes are 1..n
    parent = []
    for i in range(n + 1):
        parent.append(i)                         # every node starts as its own root

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]        # path halving
            x = parent[x]
        return x

    for a, b in edges:
        rootA = find(a)
        rootB = find(b)
        if rootA == rootB:
            return [a, b]                        # already connected: this edge closes the cycle
        parent[rootB] = rootA                    # join the two groups
```

</details>

<details id="lc-721">
<summary><b>721. Accounts Merge</b> (Medium, extra practice)</summary>

**[721. Accounts Merge](https://leetcode.com/problems/accounts-merge/)** (Medium, extra practice). `accounts = [["John", "j1@m", "j2@m"], ["John", "j3@m"], ["Mary", "m1@m"], ["John", "j2@m", "j3@m"]]`.

Comparing every pair of accounts for a shared email is O(n²) and misses chains (A shares with C, C with B). **Key idea:** union-find over account indexes. Remember the first account that owned each email, then union every account with the owner of each of its emails (the first time, the owner is the account itself, so the union changes nothing). Then group emails by their account's root, sort them, and put the name in front. Never merge by name: two Johns can be different people.

| account | email | action | parent after |
|---|---|---|---|
| 0 | `"j1@m"` | first time: owner = 0 | `[0, 1, 2, 3]` |
| 0 | `"j2@m"` | first time: owner = 0 | `[0, 1, 2, 3]` |
| 1 | `"j3@m"` | first time: owner = 1 | `[0, 1, 2, 3]` |
| 2 | `"m1@m"` | first time: owner = 2 | `[0, 1, 2, 3]` |
| 3 | `"j2@m"` | seen in account 0: parent[3] = 0 | `[0, 1, 2, 0]` |
| 3 | `"j3@m"` | seen in account 1: parent[0] = 1 | `[1, 1, 2, 0]` |

Answer `[["John", "j1@m", "j2@m", "j3@m"], ["Mary", "m1@m"]]` (any order). Account `3` shares `j2@m` with account `0` and `j3@m` with account `1`, so it chains all three Johns together. O(E · α(n) + E log E) time for E emails (the sort dominates), O(E) space.

**Solution:**

```js
function accountsMerge(accounts) {
  const parent = [];
  for (let i = 0; i < accounts.length; i++) {
    parent.push(i);
  }
  function find(x) {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];             // path halving
      x = parent[x];
    }
    return x;
  }
  function union(a, b) {
    parent[find(a)] = find(b);                   // already joined: root points to itself, no change
  }
  const owner = new Map();                       // email -> first account index that listed it
  for (let i = 0; i < accounts.length; i++) {
    for (const email of accounts[i].slice(1)) {  // accounts[i][0] is the name
      if (!owner.has(email)) owner.set(email, i);
      union(i, owner.get(email));                // same email -> same person
    }
  }
  const groups = new Map();                      // root account -> its emails
  for (const [email, account] of owner) {
    const root = find(account);
    if (!groups.has(root)) groups.set(root, []);
    groups.get(root).push(email);
  }
  const result = [];
  for (const [root, emails] of groups) {
    emails.sort();             // plain sort() compares UTF-16 code units, which matches ASCII order for emails
    result.push([accounts[root][0], ...emails]);
  }
  return result;
}
```
```python
def accountsMerge(accounts):
    parent = []
    for i in range(len(accounts)):
        parent.append(i)

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]        # path halving
            x = parent[x]
        return x

    def union(a, b):
        parent[find(a)] = find(b)                # already joined: root points to itself, no change

    owner = {}                                   # email -> first account index that listed it
    for i in range(len(accounts)):
        for email in accounts[i][1:]:            # accounts[i][0] is the name
            if email not in owner:
                owner[email] = i
            union(i, owner[email])               # same email -> same person
    groups = {}                                  # root account -> its emails
    for email, account in owner.items():
        root = find(account)
        if root not in groups:
            groups[root] = []
        groups[root].append(email)
    result = []
    for root, emails in groups.items():
        emails.sort()
        result.append([accounts[root][0]] + emails)
    return result
```

</details>
<!-- solved:end -->

## 16. Dijkstra
**Triggers:** shortest path with **different non-negative weights** (time, cost, distance). If all weights are equal, BFS is simpler.

**Worked example: [743. Network Delay Time (shape)](https://leetcode.com/problems/network-delay-time/)**. Edges `A→B 4`, `A→C 1`, `C→B 2`, `C→D 7`, `B→D 1`. Shortest time from A to everyone?

**Key idea:** always settle the closest unsettled node next (min-heap by distance). With no negative weights, once a node is popped its distance is final. Note how B improves from 4 to 3 by going through C, and D from 8 to 4 through B:

| pop (distance) | relax edges | dist after |
|---|---|---|
| A (0) | B: ∞ → 4; C: ∞ → 1 | {"A": 0, "B": 4, "C": 1} |
| C (1) | B: 4 → 3; D: ∞ → 8 | {"A": 0, "B": 3, "C": 1, "D": 8} |
| B (3) | D: 8 → 4 | {"A": 0, "B": 3, "C": 1, "D": 4} |
| B (4) | stale entry: skip | {"A": 0, "B": 3, "C": 1, "D": 4} |
| D (4) | no improvement | {"A": 0, "B": 3, "C": 1, "D": 4} |
| D (8) | stale entry: skip | {"A": 0, "B": 3, "C": 1, "D": 4} |

Answer `4` (the slowest node, D). Stale heap entries are skipped instead of deleted.

**Same pattern, different costume** (say the pattern before reading further):
- "Cheapest flight with at most k stops" → Bellman-Ford style rounds, or Dijkstra with a stops limit ([787](#lc-787)).
- "Path with minimum effort (largest single step)" → Dijkstra where a path costs its max edge ([1631](#lc-1631)).
- "Shortest route when every step costs 1" → plain BFS, no heap needed ([1091](#lc-1091)).

**Template:**
```js
const dist = new Array(n + 1).fill(Infinity);
const pq = new Heap((a, b) => a[0] - b[0]);     // [distance, node]
dist[src] = 0;
pq.push([0, src]);
while (pq.size() > 0) {
  const top = pq.pop();
  const d = top[0];
  const u = top[1];
  if (d > dist[u]) continue;                    // stale entry: skip
  for (const edge of adj[u]) {                  // edge = [neighbor, weight]
    const v = edge[0];
    const w = edge[1];
    if (d + w < dist[v]) {
      dist[v] = d + w;
      pq.push([dist[v], v]);
    }
  }
}
```
```python
import heapq
from math import inf
dist = [inf] * (n + 1)
dist[src] = 0
pq = []
heapq.heappush(pq, (0, src))                 # (distance, node)
while len(pq) > 0:
    top = heapq.heappop(pq)
    d = top[0]
    u = top[1]
    if d > dist[u]:
        continue                             # stale entry: skip
    for edge in adj[u]:                      # edge = (neighbor, weight)
        v = edge[0]
        w = edge[1]
        if d + w < dist[v]:
            dist[v] = d + w
            heapq.heappush(pq, (dist[v], v))
```

<!-- solved:begin -->
### Solved problems for this pattern
Try each one before opening it. Inside: the input, the key idea, a step-by-step trace from running the code, and the solution.

<details id="lc-743">
<summary><b>743. Network Delay Time</b> (Medium)</summary>

**[743. Network Delay Time](https://leetcode.com/problems/network-delay-time/)** (Medium). This is the worked example at the top of this section, so the step-by-step trace is up there. Full solution:

```js
function networkDelayTime(times, n, k) {
  const graph = [];                                // graph[node] = list of [neighbor, time]
  for (let node = 0; node <= n; node++) {          // nodes are 1..n, index 0 is unused
    graph.push([]);
  }
  for (const [source, target, time] of times) {
    graph[source].push([target, time]);
  }
  const dist = new Array(n + 1).fill(Infinity);    // dist[node] = fastest arrival time found so far
  dist[k] = 0;
  const heap = new Heap((a, b) => a[0] - b[0]);    // Heap: toolkit/ds.js   min-heap of [time, node]
  heap.push([0, k]);
  while (heap.size() > 0) {
    const [time, node] = heap.pop();
    if (time > dist[node]) continue;               // stale entry: a faster time was already found
    for (const [neighbor, travel] of graph[node]) {
      const arrival = time + travel;
      if (arrival < dist[neighbor]) {              // faster way in: record it, explore it later
        dist[neighbor] = arrival;
        heap.push([arrival, neighbor]);
      }
    }
  }
  const slowest = Math.max(...dist.slice(1));      // everyone has the signal once the slowest node does
  return slowest === Infinity ? -1 : slowest;      // someone unreachable -> -1
}
```
```python
import heapq
from math import inf


def networkDelayTime(times, n, k):
    graph = []                                   # graph[node] = list of (neighbor, time)
    for node in range(n + 1):                    # nodes are 1..n, index 0 is unused
        graph.append([])
    for source, target, time in times:
        graph[source].append((target, time))
    dist = [inf] * (n + 1)                       # dist[node] = fastest arrival time found so far
    dist[k] = 0
    heap = [(0, k)]                              # min-heap of (time, node)
    while heap:
        time, node = heapq.heappop(heap)
        if time > dist[node]:
            continue                             # stale entry: a faster time was already found
        for neighbor, travel in graph[node]:
            arrival = time + travel
            if arrival < dist[neighbor]:         # faster way in: record it, explore it later
                dist[neighbor] = arrival
                heapq.heappush(heap, (arrival, neighbor))
    slowest = max(dist[1:])                      # everyone has the signal once the slowest node does
    return -1 if slowest == inf else slowest     # someone unreachable -> -1
```

</details>

<details id="lc-787">
<summary><b>787. Cheapest Flights Within K Stops</b> (Medium)</summary>

**[787. Cheapest Flights Within K Stops](https://leetcode.com/problems/cheapest-flights-within-k-stops/)** (Medium). `n = 4`, `flights = [[0, 1, 100], [1, 2, 100], [2, 0, 100], [1, 3, 600], [2, 3, 200]]`, `src = 0`, `dst = 3`, `k = 1`.

Plain Dijkstra settles the cheapest route first, but that route may use too many stops. **Key idea (Bellman-Ford rounds):** `k` stops means at most `k + 1` flights. Run `k + 1` rounds; in each round, read every flight from last round's `prices` and write the improvements into a COPY, `nextPrices`, so a round extends paths by exactly one flight.

| round | flight | check (reads last round's `prices`) | `nextPrices` after |
|---|---|---|---|
| 1 | 0 → 1 (100) | 0 + 100 = 100 beats ∞: update | `[0, 100, ∞, ∞]` |
| 1 | 1 → 2 (100) | `prices[1]` is ∞: skip | `[0, 100, ∞, ∞]` |
| 1 | 2 → 0 (100) | `prices[2]` is ∞: skip | `[0, 100, ∞, ∞]` |
| 1 | 1 → 3 (600) | `prices[1]` is ∞: skip | `[0, 100, ∞, ∞]` |
| 1 | 2 → 3 (200) | `prices[2]` is ∞: skip | `[0, 100, ∞, ∞]` |
| 2 | 0 → 1 (100) | 0 + 100 = 100: no better | `[0, 100, ∞, ∞]` |
| 2 | 1 → 2 (100) | 100 + 100 = 200 beats ∞: update | `[0, 100, 200, ∞]` |
| 2 | 2 → 0 (100) | `prices[2]` is ∞: skip | `[0, 100, 200, ∞]` |
| 2 | 1 → 3 (600) | 100 + 600 = 700 beats ∞: update | `[0, 100, 200, 700]` |
| 2 | 2 → 3 (200) | `prices[2]` is ∞: skip | `[0, 100, 200, 700]` |

Answer `700` (`0 → 1 → 3`). The cheaper `0 → 1 → 2 → 3` costs `400` but needs 3 flights. In round 1 the flight `1 → 2` is skipped because `prices[1]` was still ∞ at the start of the round (the 100 only landed in `nextPrices`): that copy is what limits round r to paths of at most r flights. O(k · E) time, O(n) space.

**Solution:**

```js
function findCheapestPrice(n, flights, src, dst, k) {
  let prices = new Array(n).fill(Infinity);      // cheapest known price to each city
  prices[src] = 0;
  for (let round = 0; round <= k; round++) {     // k stops = at most k + 1 flights
    const nextPrices = prices.slice();           // read last round, write this round
    for (const [fromCity, toCity, cost] of flights) {
      nextPrices[toCity] = Math.min(nextPrices[toCity], prices[fromCity] + cost);
    }
    prices = nextPrices;
  }
  return prices[dst] === Infinity ? -1 : prices[dst];
}
```
```python
from math import inf


def findCheapestPrice(n, flights, src, dst, k):
    prices = [inf] * n                           # cheapest known price to each city
    prices[src] = 0
    for _ in range(k + 1):                       # k stops = at most k + 1 flights
        nextPrices = prices.copy()               # read last round, write this round
        for fromCity, toCity, cost in flights:
            nextPrices[toCity] = min(nextPrices[toCity], prices[fromCity] + cost)
        prices = nextPrices
    return -1 if prices[dst] == inf else prices[dst]
```

</details>

<details id="lc-1631">
<summary><b>1631. Path With Minimum Effort</b> (Medium, extra practice)</summary>

**[1631. Path With Minimum Effort](https://leetcode.com/problems/path-with-minimum-effort/)** (Medium, extra practice). `heights`, go from top left to bottom right in 4 directions:
```
1 2 2
3 8 2
5 3 5
```

Trying every path is exponential, and plain BFS ignores how steep each step is. **Key idea:** Dijkstra where a path's cost is the LARGEST single step on it instead of the sum. Pop the cell with the smallest effort so far; moving to a neighbor costs `max(effort, |height difference|)`. The first time the target is popped, its effort is the answer.

| pop (effort) | relax neighbors | heap after (effort, cell) |
|---|---|---|
| (0, 0) [0] | (1, 0): ∞ → 2; (0, 1): ∞ → 1 | `[(1, (0, 1)), (2, (1, 0))]` |
| (0, 1) [1] | (1, 1): ∞ → 6; (0, 2): ∞ → 1 | `[(1, (0, 2)), (2, (1, 0)), (6, (1, 1))]` |
| (0, 2) [1] | (1, 2): ∞ → 1 | `[(1, (1, 2)), (2, (1, 0)), (6, (1, 1))]` |
| (1, 2) [1] | (2, 2): ∞ → 3 | `[(2, (1, 0)), (3, (2, 2)), (6, (1, 1))]` |
| (1, 0) [2] | (2, 0): ∞ → 2; (1, 1): 6 → 5 | `[(2, (2, 0)), (3, (2, 2)), (5, (1, 1)), (6, (1, 1))]` |
| (2, 0) [2] | (2, 1): ∞ → 2 | `[(2, (2, 1)), (3, (2, 2)), (5, (1, 1)), (6, (1, 1))]` |
| (2, 1) [2] | (2, 2): 3 → 2 | `[(2, (2, 2)), (3, (2, 2)), (5, (1, 1)), (6, (1, 1))]` |
| (2, 2) [2] | target popped: stop | - |

Answer `2`. A path's cost is its largest single step, and `max` never decreases along a path, so Dijkstra's "first pop is final" rule still holds. The route `1 → 3 → 5 → 3 → 5` (down the left, across the bottom) never steps more than 2. O(R·C · log(R·C)) time, O(R·C) space.

**Solution:**

```js
function minimumEffortPath(heights) {
  const rows = heights.length;
  const cols = heights[0].length;
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const bestEffort = [];                         // bestEffort[r][c] = smallest effort found so far to reach (r, c)
  for (let r = 0; r < rows; r++) {
    bestEffort.push(new Array(cols).fill(Infinity));
  }
  bestEffort[0][0] = 0;
  const pq = new Heap((a, b) => a[0] - b[0]);    // Heap: toolkit/ds.js   [effort, row, col]
  pq.push([0, 0, 0]);
  while (pq.size() > 0) {
    const [effort, r, c] = pq.pop();
    if (r === rows - 1 && c === cols - 1) return effort;   // first pop of the target is final
    if (effort > bestEffort[r][c]) continue;               // stale entry: skip
    for (const [dr, dc] of DIRS) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nc < 0 || nr >= rows || nc >= cols) continue;
      const step = Math.abs(heights[nr][nc] - heights[r][c]);
      const newEffort = Math.max(effort, step);            // path cost = its BIGGEST step, not the sum
      if (newEffort < bestEffort[nr][nc]) {
        bestEffort[nr][nc] = newEffort;
        pq.push([newEffort, nr, nc]);
      }
    }
  }
}
```
```python
import heapq
from math import inf


def minimumEffortPath(heights):
    rows = len(heights)
    cols = len(heights[0])
    DIRS = [(1, 0), (-1, 0), (0, 1), (0, -1)]
    bestEffort = []                              # bestEffort[r][c] = smallest effort found so far to reach (r, c)
    for r in range(rows):
        bestEffort.append([inf] * cols)
    bestEffort[0][0] = 0
    pq = [(0, 0, 0)]                             # (effort, row, col)
    while pq:
        effort, r, c = heapq.heappop(pq)
        if r == rows - 1 and c == cols - 1:
            return effort                        # first pop of the target is final
        if effort > bestEffort[r][c]:
            continue                             # stale entry: skip
        for dr, dc in DIRS:
            nr = r + dr
            nc = c + dc
            if nr < 0 or nc < 0 or nr >= rows or nc >= cols:
                continue
            step = abs(heights[nr][nc] - heights[r][c])
            newEffort = max(effort, step)        # path cost = its BIGGEST step, not the sum
            if newEffort < bestEffort[nr][nc]:
                bestEffort[nr][nc] = newEffort
                heapq.heappush(pq, (newEffort, nr, nc))
```

</details>
<!-- solved:end -->

## 17. Design / OOP (build, then extend)
**Triggers:** "Design a …", "implement a class with methods", multi-part problems where Part 2 adds a feature to Part 1. **Shopify, Stripe, Wealthsimple, Faire, DoorDash, Microsoft.**

**Worked example: [146. LRU Cache](https://leetcode.com/problems/lru-cache/)**. Capacity 2.

**Key idea:** you need O(1) lookup (hashmap) AND O(1) "which key is least recently used" (an order). A JS `Map` and a plain Python `dict` both keep insertion order, so: on every touch, move the key to the end; evict from the front.

| call | result | keys, least → most recent |
|---|---|---|
| put(1, 1) | - | [1] |
| put(2, 2) | - | [1, 2] |
| get(1) | 1 (now most recent) | [2, 1] |
| put(3, 3) | evict 2 | [1, 3] |
| get(2) | -1 (missing) | [1, 3] |
| put(4, 4) | evict 1 | [3, 4] |
| get(1) | -1 (missing) | [3, 4] |
| get(3) | 3 (now most recent) | [4, 3] |

Notice `get(1)` at step 3 saved key 1 from eviction; key 2 went instead.

**Same pattern, different costume** (say the pattern before reading further):
- "Time-based key-value store: get the value at timestamp t" → map from key to a sorted list of (time, value), then binary search ([981](#lc-981)).
- "Insert, delete, getRandom in O(1)" → array + map from value to index; delete by swapping with the last element ([380](#lc-380)).
- "Design a hit counter for the last 5 minutes" → a queue of timestamps; drop old ones on every call ([362](https://leetcode.com/problems/design-hit-counter/) (Premium)).
- Every CodeSignal multi-level task (P1-P3): build a small class, then extend it level by level.

**Template:**
Rules that score points in these rounds:
1. **Pick the data structures out loud first**: "get by key in O(1) → Map; ordered by time → array + binary search; recency → Map's insertion order".
2. **Small methods with clear names.** The interviewer reads your code as you go. Part 2 is easier if Part 1 was clean.
3. **Validate inputs and handle the unhappy path** (missing key, duplicate, expired). Say what you'd do in production.
4. **Write a quick test per method** as you finish it. Stripe and Shopify graders look at this.
```js
// LRU with Map: Map keeps insertion order; delete + set moves a key to "most recent"
class LRUCache {
  constructor(capacity) {
    this.cap = capacity;
    this.m = new Map();
  }
  get(key) {
    if (!this.m.has(key)) return -1;
    const v = this.m.get(key);
    this.m.delete(key);                // re-insert: now the most recent
    this.m.set(key, v);
    return v;
  }
  put(key, value) {
    if (this.m.has(key)) {
      this.m.delete(key);
    }
    this.m.set(key, value);
    if (this.m.size > this.cap) {
      let oldest = null;
      for (const k of this.m.keys()) { // the first key is the oldest
        oldest = k;
        break;
      }
      this.m.delete(oldest);
    }
  }
}
```
```python
# a plain dict also keeps insertion order (Python 3.7+)
class LRUCache:
    def __init__(self, capacity):
        self.cap = capacity
        self.m = {}

    def get(self, key):
        if key not in self.m:
            return -1
        v = self.m[key]
        del self.m[key]                          # re-insert: now the most recent
        self.m[key] = v
        return v

    def put(self, key, value):
        if key in self.m:
            del self.m[key]
        self.m[key] = value
        if len(self.m) > self.cap:
            oldest = None
            for k in self.m:                     # the first key is the oldest
                oldest = k
                break
            del self.m[oldest]
```
Be ready to say: *"In an interview without Map ordering, I'd use a hashmap of key → node plus a doubly linked list with head/tail sentinels."*

<!-- solved:begin -->
### Solved problems for this pattern
Try each one before opening it. Inside: the input, the key idea, a step-by-step trace from running the code, and the solution.

<details id="lc-146">
<summary><b>146. LRU Cache</b> (Medium)</summary>

**[146. LRU Cache](https://leetcode.com/problems/lru-cache/)** (Medium). This is the worked example at the top of this section, so the step-by-step trace is up there. Full solution:

```js
class LRUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.cache = new Map();                    // Map keeps insertion order: front = least recent
  }
  get(key) {
    if (!this.cache.has(key)) return -1;
    const value = this.cache.get(key);
    this.put(key, value);                      // re-put moves it to the back (most recent)
    return value;
  }
  put(key, value) {
    this.cache.delete(key);                    // safe even if missing
    this.cache.set(key, value);                // (re)insert at the back
    if (this.cache.size > this.capacity) {
      const oldest = this.cache.keys().next().value;   // first key = least recent
      this.cache.delete(oldest);
    }
  }
}
```
```python
class LRUCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.cache = {}                        # dict keeps insertion order: front = least recent

    def get(self, key):
        if key not in self.cache:
            return -1
        value = self.cache[key]
        self.put(key, value)                   # re-put moves it to the back (most recent)
        return value

    def put(self, key, value):
        self.cache.pop(key, None)              # safe even if missing
        self.cache[key] = value                # (re)insert at the back
        if len(self.cache) > self.capacity:
            oldest = next(iter(self.cache))    # first key = least recent
            del self.cache[oldest]
```

</details>

<details id="lc-380">
<summary><b>380. Insert Delete GetRandom O(1)</b> (Medium)</summary>

**[380. Insert Delete GetRandom O(1)](https://leetcode.com/problems/insert-delete-getrandom-o1/)** (Medium). Calls: `insert(1)`, `insert(2)`, `insert(3)`, `remove(1)`, `insert(2)`, `getRandom()`, `remove(5)`.

A set gives O(1) insert and remove but no O(1) random pick; an array gives the pick but O(n) removal. **Key idea:** use both. Keep values in an array and a map from value to its index. To remove, move the LAST value into the removed slot and pop the end, so the array stays gap-free.

| call | returns | arr | pos (value → index) |
|---|---|---|---|
| insert(1) | `true` | `[1]` | `{1: 0}` |
| insert(2) | `true` | `[1, 2]` | `{1: 0, 2: 1}` |
| insert(3) | `true` | `[1, 2, 3]` | `{1: 0, 2: 1, 3: 2}` |
| remove(1) | `true` | `[3, 2]` | `{2: 1, 3: 0}` |
| insert(2) | `false` | `[3, 2]` | `{2: 1, 3: 0}` |
| getRandom() | `3` (any of `[3, 2]`) | `[3, 2]` | `{2: 1, 3: 0}` |
| remove(5) | `false` | `[3, 2]` | `{2: 1, 3: 0}` |

Every call is O(1). `remove(1)` moved the last value `3` into the hole at index 0, so the array never has gaps and `getRandom` can pick a uniform index.

**Solution:**

```js
class RandomizedSet {
  constructor() {
    this.arr = [];                             // values
    this.pos = new Map();                      // value -> index in arr
  }
  insert(val) {
    if (this.pos.has(val)) return false;
    this.pos.set(val, this.arr.length);
    this.arr.push(val);
    return true;
  }
  remove(val) {
    if (!this.pos.has(val)) return false;
    const i = this.pos.get(val);
    const last = this.arr[this.arr.length - 1];
    this.arr[i] = last;                        // move the last value into the hole
    this.pos.set(last, i);
    this.arr.pop();
    this.pos.delete(val);
    return true;
  }
  getRandom() {
    const i = Math.floor(Math.random() * this.arr.length);
    return this.arr[i];
  }
}
```
```python
import random


class RandomizedSet:
    def __init__(self):
        self.arr = []                          # values
        self.pos = {}                          # value -> index in arr

    def insert(self, val):
        if val in self.pos:
            return False
        self.pos[val] = len(self.arr)
        self.arr.append(val)
        return True

    def remove(self, val):
        if val not in self.pos:
            return False
        i = self.pos[val]
        last = self.arr[-1]
        self.arr[i] = last                     # move the last value into the hole
        self.pos[last] = i
        self.arr.pop()
        del self.pos[val]
        return True

    def getRandom(self):
        return random.choice(self.arr)
```

</details>

<details id="lc-981">
<summary><b>981. Time Based Key-Value Store</b> (Medium)</summary>

**[981. Time Based Key-Value Store](https://leetcode.com/problems/time-based-key-value-store/)** (Medium). Calls: `set("foo", "bar", 1)`, `get("foo", 1)`, `get("foo", 3)`, `set("foo", "bar2", 4)`, `get("foo", 4)`, `get("foo", 5)`, `get("foo", 0)`.

Scanning all of a key's history on every `get` is O(n). **Key idea:** timestamps for a key arrive in increasing order, so appending `(time, value)` keeps each key's history sorted for free. A `get` is then a binary search for the LAST entry with time ≤ t.

| call | history for "foo" (time, value) | returns |
|---|---|---|
| set("foo", "bar", 1) | `[(1, "bar")]` | - |
| get("foo", 1) | `[(1, "bar")]` | `"bar"` |
| get("foo", 3) | `[(1, "bar")]` | `"bar"` |
| set("foo", "bar2", 4) | `[(1, "bar"), (4, "bar2")]` | - |
| get("foo", 4) | `[(1, "bar"), (4, "bar2")]` | `"bar2"` |
| get("foo", 5) | `[(1, "bar"), (4, "bar2")]` | `"bar2"` |
| get("foo", 0) | `[(1, "bar"), (4, "bar2")]` | `""` |

`set` is O(1) and `get` is O(log n) per key. The search starts with `answer = ""`; every time `mid` is early enough, save its value and look right for a later one. If nothing is early enough (or the key is missing, so history is empty), `answer` is still `""`.

**Solution:**

```js
class TimeMap {
  constructor() {
    this.store = new Map();                    // key -> [[timestamp, value], ...], oldest first
  }
  set(key, value, timestamp) {
    if (!this.store.has(key)) this.store.set(key, []);
    this.store.get(key).push([timestamp, value]); // timestamps only increase: stays sorted
  }
  get(key, timestamp) {
    const history = this.store.get(key) || [];
    let answer = "";                           // stays "" if nothing is early enough
    let lo = 0;
    let hi = history.length - 1;
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      const [time, value] = history[mid];
      if (time <= timestamp) {
        answer = value;                        // valid; try for a later one on the right
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    return answer;
  }
}
```
```python
from collections import defaultdict


class TimeMap:
    def __init__(self):
        self.store = defaultdict(list)         # key -> [(timestamp, value), ...], oldest first

    def set(self, key, value, timestamp):
        self.store[key].append((timestamp, value))  # timestamps only increase: stays sorted

    def get(self, key, timestamp):
        history = self.store.get(key, [])
        answer = ""                            # stays "" if nothing is early enough
        lo = 0
        hi = len(history) - 1
        while lo <= hi:
            mid = (lo + hi) // 2
            time, value = history[mid]
            if time <= timestamp:
                answer = value                 # valid; try for a later one on the right
                lo = mid + 1
            else:
                hi = mid - 1
        return answer
```

</details>

<details id="lc-1396">
<summary><b>1396. Design Underground System</b> (Medium)</summary>

**[1396. Design Underground System](https://leetcode.com/problems/design-underground-system/)** (Medium).

**Key idea:** Keep two hashmaps: `active` (`id -> [station, t]`) and `stats` (`"start->end" -> [totalTime, count]`). On check-out, delete from `active` and update `stats` in O(1).

**Complexity:** O(1) time per operation, O(P + S²) space.

```js
class UndergroundSystem {
  constructor() {
    this.active = new Map();
    this.stats = new Map();
  }
  checkIn(id, stationName, t) {
    this.active.set(id, [stationName, t]);
  }
  checkOut(id, stationName, t) {
    const [start, t0] = this.active.get(id);
    this.active.delete(id);
    const key = start + '->' + stationName;
    const [sum, cnt] = this.stats.get(key) || [0, 0];
    this.stats.set(key, [sum + (t - t0), cnt + 1]);
  }
  getAverageTime(startStation, endStation) {
    const [sum, cnt] = this.stats.get(startStation + '->' + endStation);
    return sum / cnt;
  }
}
```
```python
class UndergroundSystem:
    def __init__(self):
        self.active = {}
        self.stats = {}

    def checkIn(self, id: int, stationName: str, t: int) -> None:
        self.active[id] = (stationName, t)

    def checkOut(self, id: int, stationName: str, t: int) -> None:
        start, t0 = self.active.pop(id)
        total, cnt = self.stats.get((start, stationName), (0, 0))
        self.stats[(start, stationName)] = (total + t - t0, cnt + 1)

    def getAverageTime(self, startStation: str, endStation: str) -> float:
        total, cnt = self.stats[(startStation, endStation)]
        return total / cnt
```
</details>

<details id="lc-1146">
<summary><b>1146. Snapshot Array</b> (Medium)</summary>

**[1146. Snapshot Array](https://leetcode.com/problems/snapshot-array/)** (Medium).

**Key idea:** Instead of copying the full array on every `snap()`, store a list of `[snapId, val]` change records per index. On `get(index, snapId)`, binary-search for the rightmost entry with `id <= snapId`.

**Complexity:** O(1) `set` and `snap`, O(log S) `get`, O(total sets) space.

```js
class SnapshotArray {
  constructor(length) {
    this.snapId = 0;
    this.hist = Array.from({ length }, () => [[0, 0]]);
  }
  set(index, val) {
    const h = this.hist[index];
    if (h[h.length - 1][0] === this.snapId) h[h.length - 1][1] = val;
    else h.push([this.snapId, val]);
  }
  snap() { return this.snapId++; }
  get(index, snapId) {
    const h = this.hist[index];
    let l = 0, r = h.length - 1;
    while (l < r) {
      const m = (l + r + 1) >> 1;
      if (h[m][0] <= snapId) l = m;
      else r = m - 1;
    }
    return h[l][1];
  }
}
```
```python
import bisect

class SnapshotArray:
    def __init__(self, length: int):
        self.snap_id = 0
        self.hist = [[[0, 0]] for _ in range(length)]

    def set(self, index: int, val: int) -> None:
        h = self.hist[index]
        if h[-1][0] == self.snap_id:
            h[-1][1] = val
        else:
            h.append([self.snap_id, val])

    def snap(self) -> int:
        self.snap_id += 1
        return self.snap_id - 1

    def get(self, index: int, snap_id: int) -> int:
        h = self.hist[index]
        i = bisect.bisect_right(h, [snap_id, float('inf')]) - 1
        return h[i][1]
```
</details>

<details id="lc-933">
<summary><b>933. Number of Recent Calls</b> (Easy)</summary>

**[933. Number of Recent Calls](https://leetcode.com/problems/number-of-recent-calls/)** (Easy).

**Key idea:** Timestamps arrive in strictly increasing order. Push `t` to a queue and advance the head pointer past all timestamps `< t - 3000`.

**Complexity:** Amortized O(1) per `ping`, O(W) space.

```js
class RecentCounter {
  constructor() { this.q = []; this.head = 0; }
  ping(t) {
    this.q.push(t);
    while (this.q[this.head] < t - 3000) this.head++;
    return this.q.length - this.head;
  }
}
```
```python
from collections import deque

class RecentCounter:
    def __init__(self):
        self.q = deque()

    def ping(self, t: int) -> int:
        self.q.append(t)
        while self.q[0] < t - 3000:
            self.q.popleft()
        return len(self.q)
```
</details>

<details id="lc-2043">
<summary><b>2043. Simple Bank System</b> (Medium)</summary>

**[2043. Simple Bank System](https://leetcode.com/problems/simple-bank-system/)** (Medium).

**Key idea:** Validate 1-indexed account bounds with a helper `_valid(acc)` and check sufficient balance before mutating state. Clean warm-up for multi-level practical banking assessments (P3).

**Complexity:** O(1) time per operation, O(n) space.

```js
class Bank {
  constructor(balance) { this.bal = balance; }
  _ok(a) { return a >= 1 && a <= this.bal.length; }
  transfer(a1, a2, money) {
    if (!this._ok(a1) || !this._ok(a2) || this.bal[a1 - 1] < money) return false;
    this.bal[a1 - 1] -= money;
    this.bal[a2 - 1] += money;
    return true;
  }
  deposit(a, money) {
    if (!this._ok(a)) return false;
    this.bal[a - 1] += money;
    return true;
  }
  withdraw(a, money) {
    if (!this._ok(a) || this.bal[a - 1] < money) return false;
    this.bal[a - 1] -= money;
    return true;
  }
}
```
```python
class Bank:
    def __init__(self, balance: list[int]):
        self.bal = balance

    def _ok(self, a: int) -> bool:
        return 1 <= a <= len(self.bal)

    def transfer(self, a1: int, a2: int, money: int) -> bool:
        if not (self._ok(a1) and self._ok(a2)) or self.bal[a1 - 1] < money:
            return False
        self.bal[a1 - 1] -= money
        self.bal[a2 - 1] += money
        return True

    def deposit(self, a: int, money: int) -> bool:
        if not self._ok(a):
            return False
        self.bal[a - 1] += money
        return True

    def withdraw(self, a: int, money: int) -> bool:
        if not self._ok(a) or self.bal[a - 1] < money:
            return False
        self.bal[a - 1] -= money
        return True
```
</details>

<details id="lc-355">
<summary><b>355. Design Twitter</b> (Medium)</summary>

**[355. Design Twitter](https://leetcode.com/problems/design-twitter/)** (Medium).

**Key idea:** Store each user's tweets with a global monotonic timestamp and a set of followees. `getNewsFeed` performs a k-way merge (or max-heap over the latest tweet of each followee + self) to extract the top 10.

**Complexity:** O(1) post/follow/unfollow, O(F log F) `getNewsFeed` where F = followee count.

```js
class Twitter {
  constructor() {
    this.time = 0;
    this.tweets = new Map();
    this.follows = new Map();
  }
  postTweet(userId, tweetId) {
    if (!this.tweets.has(userId)) this.tweets.set(userId, []);
    this.tweets.get(userId).push([++this.time, tweetId]);
  }
  getNewsFeed(userId) {
    const users = new Set(this.follows.get(userId) || []);
    users.add(userId);
    const recent = [];
    for (const u of users) {
      const list = this.tweets.get(u) || [];
      for (let i = Math.max(0, list.length - 10); i < list.length; i++) recent.push(list[i]);
    }
    recent.sort((a, b) => b[0] - a[0]);
    return recent.slice(0, 10).map((x) => x[1]);
  }
  follow(followerId, followeeId) {
    if (followerId === followeeId) return;
    if (!this.follows.has(followerId)) this.follows.set(followerId, new Set());
    this.follows.get(followerId).add(followeeId);
  }
  unfollow(followerId, followeeId) {
    this.follows.get(followerId)?.delete(followeeId);
  }
}
```
```python
import heapq
from collections import defaultdict

class Twitter:
    def __init__(self):
        self.time = 0
        self.tweets = defaultdict(list)
        self.follows = defaultdict(set)

    def postTweet(self, userId: int, tweetId: int) -> None:
        self.time += 1
        self.tweets[userId].append((self.time, tweetId))

    def getNewsFeed(self, userId: int) -> list[int]:
        users = self.follows[userId] | {userId}
        pq = []
        for u in users:
            if self.tweets[u]:
                idx = len(self.tweets[u]) - 1
                t, tid = self.tweets[u][idx]
                heapq.heappush(pq, (-t, tid, u, idx))
        res = []
        while pq and len(res) < 10:
            _, tid, u, idx = heapq.heappop(pq)
            res.append(tid)
            if idx > 0:
                t, prev_tid = self.tweets[u][idx - 1]
                heapq.heappush(pq, (-t, prev_tid, u, idx - 1))
        return res

    def follow(self, followerId: int, followeeId: int) -> None:
        if followerId != followeeId:
            self.follows[followerId].add(followeeId)

    def unfollow(self, followerId: int, followeeId: int) -> None:
        self.follows[followerId].discard(followeeId)
```
</details>

<!-- solved:end -->

## 18. Matrix simulation
**Triggers:** "rotate", "spiral", "game of life", "gravity / falling blocks", "move pieces on a board". Not clever, just careful. Some CodeSignal tests have asked one (mostly Capital One), but it is one topic among many there.

**Worked example: [48. Rotate Image](https://leetcode.com/problems/rotate-image/)** (90° clockwise). Do it in two easy-to-check steps instead of one clever index formula:

| start | 1. transpose (rows become columns) | 2. reverse each row |
|---|---|---|
| 1 2 3 | 1 4 7 | 7 4 1 |
| 4 5 6 | 2 5 8 | 8 5 2 |
| 7 8 9 | 3 6 9 | 9 6 3 |

**Spiral order** (54) on the same start matrix: keep four walls `top, bottom, left, right`. Walk the top row, then move `top` down; walk the right column, then move `right` in; and so on: `1 2 3 → 6 9 → 8 7 → 4 → 5`. Check `top <= bottom` and `left <= right` before EACH of the four walks.

**Same pattern, different costume:**
- "Game of Life: update every cell at once" → compute from a copy, or encode old and new state in one cell ([289](#lc-289)).
- "Is this 9×9 Sudoku board valid?" → one set per row, per column and per box (`(r // 3, c // 3)`) ([36](#lc-36)).
- "Robot on a grid follows commands and avoids obstacles" → direction index + `DIRS` array + a set of obstacles ([874](#lc-874), Shopify's #1).

**How:**
- Write a helper `inBounds(r, c)`.
- Use a **copy** when the update must use old values (Game of Life), or encode two states in one cell.
- Rotate 90° clockwise = transpose, then reverse each row.
- Walk through a 3×3 example by hand BEFORE coding. Off-by-one is the whole difficulty.

<!-- solved:begin -->
### Solved problems for this pattern
Try each one before opening it. Inside: the input, the key idea, a step-by-step trace from running the code, and the solution.

<details id="lc-54">
<summary><b>54. Spiral Matrix</b> (Medium)</summary>

**[54. Spiral Matrix](https://leetcode.com/problems/spiral-matrix/)** (Medium). `matrix = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]` (3 rows, 4 columns).

There is no shortcut: every cell is visited once. The trap is off-by-one on non-square matrices. **Key idea:** keep four walls `top, bottom, left, right`. Walk along one wall, move that wall inward, and check the walls have not crossed before the next walk.

| walk | cells taken | walls after the walk | check |
|---|---|---|---|
| top row → | `[1, 2, 3, 4]` | `top=1 bottom=2 left=0 right=3` | `top <= bottom` → continue |
| right column ↓ | `[8, 12]` | `top=1 bottom=2 left=0 right=2` | `left <= right` → continue |
| bottom row ← | `[11, 10, 9]` | `top=1 bottom=1 left=0 right=2` | `top <= bottom` → continue |
| left column ↑ | `[5]` | `top=1 bottom=1 left=1 right=2` | `left <= right` → continue |
| top row → | `[6, 7]` | `top=2 bottom=1 left=1 right=2` | `top <= bottom` → **stop** |

Answer `[1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7]`. O(m · n) time, O(1) extra space. The last check is the one that matters: without it the next bottom-row walk would add `7, 6` a second time.

**Solution:**

```js
function spiralOrder(matrix) {
  const result = [];
  let top = 0;
  let bottom = matrix.length - 1;
  let left = 0;
  let right = matrix[0].length - 1;
  // Each walk: take one wall's cells, move that wall inward, stop if walls crossed.
  while (true) {
    // top row, left → right
    for (let c = left; c <= right; c++) {
      result.push(matrix[top][c]);
    }
    top++;
    if (top > bottom) break;
    // right column, top → bottom
    for (let r = top; r <= bottom; r++) {
      result.push(matrix[r][right]);
    }
    right--;
    if (left > right) break;
    // bottom row, right → left
    for (let c = right; c >= left; c--) {
      result.push(matrix[bottom][c]);
    }
    bottom--;
    if (top > bottom) break;
    // left column, bottom → top
    for (let r = bottom; r >= top; r--) {
      result.push(matrix[r][left]);
    }
    left++;
    if (left > right) break;
  }
  return result;
}
```
```python
def spiralOrder(matrix):
    result = []
    top = 0
    bottom = len(matrix) - 1
    left = 0
    right = len(matrix[0]) - 1
    # Each walk: take one wall's cells, move that wall inward, stop if walls crossed.
    while True:
        # top row, left → right
        for c in range(left, right + 1):
            result.append(matrix[top][c])
        top += 1
        if top > bottom:
            break
        # right column, top → bottom
        for r in range(top, bottom + 1):
            result.append(matrix[r][right])
        right -= 1
        if left > right:
            break
        # bottom row, right → left
        for c in reversed(range(left, right + 1)):
            result.append(matrix[bottom][c])
        bottom -= 1
        if top > bottom:
            break
        # left column, bottom → top
        for r in reversed(range(top, bottom + 1)):
            result.append(matrix[r][left])
        left += 1
        if left > right:
            break
    return result
```

</details>

<details id="lc-48">
<summary><b>48. Rotate Image</b> (Medium)</summary>

**[48. Rotate Image](https://leetcode.com/problems/rotate-image/)** (Medium). This is the worked example at the top of this section, so the step-by-step trace is up there. Full solution:

```js
function rotate(matrix) {
  const n = matrix.length;
  for (let r = 0; r < n; r++) {
    for (let c = r + 1; c < n; c++) {          // transpose: swap across the main diagonal
      const temp = matrix[r][c];
      matrix[r][c] = matrix[c][r];
      matrix[c][r] = temp;
    }
  }
  for (const row of matrix) {
    row.reverse();
  }
}
```
```python
def rotate(matrix):
    n = len(matrix)
    for r in range(n):
        for c in range(r + 1, n):              # transpose: swap across the main diagonal
            temp = matrix[r][c]
            matrix[r][c] = matrix[c][r]
            matrix[c][r] = temp
    for row in matrix:
        row.reverse()
```

</details>

<details id="lc-289">
<summary><b>289. Game of Life</b> (Medium)</summary>

**[289. Game of Life](https://leetcode.com/problems/game-of-life/)** (Medium). `board = [[0, 1, 0], [0, 0, 1], [1, 1, 1], [0, 0, 0]]` (4 rows, 3 columns), updated in place.

Updating cells one by one is wrong: a cell already flipped would corrupt its neighbours' counts. A full copy fixes that with O(m · n) extra space. **Key idea:** mark the cells that change with two extra values instead of flipping them. `DYING = 2` (alive now, dead next round) and `BORN = 3` (dead now, alive next round). While counting, `1` and `DYING` both count as alive, so the old state is never lost. A second pass turns `DYING` into `0` and `BORN` into `1`.

| cell | old | live neighbours (old state) | rule | cell after pass 1 |
|---|---|---|---|---|
| `(0, 0)` | 0 | 1 | stays dead | `0` |
| `(0, 1)` | 1 | 1 | live, under/overcrowded: dies | `DYING` |
| `(0, 2)` | 0 | 2 | stays dead | `0` |
| `(1, 0)` | 0 | 3 | dead, exactly 3: born | `BORN` |
| `(1, 1)` | 0 | 5 | stays dead | `0` |
| `(1, 2)` | 1 | 3 | live, 2 or 3 neighbours: survives | `1` |
| `(2, 0)` | 1 | 1 | live, under/overcrowded: dies | `DYING` |
| `(2, 1)` | 1 | 3 | live, 2 or 3 neighbours: survives | `1` |
| `(2, 2)` | 1 | 2 | live, 2 or 3 neighbours: survives | `1` |
| `(3, 0)` | 0 | 2 | stays dead | `0` |
| `(3, 1)` | 0 | 3 | dead, exactly 3: born | `BORN` |
| `(3, 2)` | 0 | 2 | stays dead | `0` |

After the second pass the board is `[[0, 0, 0], [1, 0, 1], [0, 1, 1], [0, 1, 0]]`. O(m · n) time, O(1) extra space: `wasAlive` reads `1` or `DYING` as alive, so neighbours still to be counted see the old state.

**Solution:**

```js
function gameOfLife(board) {
  const rows = board.length;
  const cols = board[0].length;
  const DYING = 2;                                    // alive now, dead next round
  const BORN = 3;                                     // dead now, alive next round

  // Reads the OLD state: 1 and DYING were both alive at the start.
  function wasAlive(r, c) {
    if (r < 0 || r >= rows || c < 0 || c >= cols) return false;
    return board[r][c] === 1 || board[r][c] === DYING;
  }

  function countLiveNeighbours(r, c) {
    let count = 0;
    for (const dr of [-1, 0, 1]) {
      for (const dc of [-1, 0, 1]) {
        if (dr === 0 && dc === 0) continue;           // skip the cell itself
        if (wasAlive(r + dr, c + dc)) count++;
      }
    }
    return count;
  }

  // Pass 1: mark the cells that change.
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const live = countLiveNeighbours(r, c);
      if (board[r][c] === 1 && (live < 2 || live > 3)) board[r][c] = DYING;
      if (board[r][c] === 0 && live === 3) board[r][c] = BORN;
    }
  }

  // Pass 2: turn the marks into the new state.
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (board[r][c] === DYING) board[r][c] = 0;
      if (board[r][c] === BORN) board[r][c] = 1;
    }
  }
}
```
```python
def gameOfLife(board):
    rows = len(board)
    cols = len(board[0])
    DYING = 2                                         # alive now, dead next round
    BORN = 3                                          # dead now, alive next round

    # Reads the OLD state: 1 and DYING were both alive at the start.
    def wasAlive(r, c):
        if r < 0 or r >= rows or c < 0 or c >= cols:
            return False
        return board[r][c] == 1 or board[r][c] == DYING

    def countLiveNeighbours(r, c):
        count = 0
        for dr in [-1, 0, 1]:
            for dc in [-1, 0, 1]:
                if dr == 0 and dc == 0:
                    continue                          # skip the cell itself
                if wasAlive(r + dr, c + dc):
                    count += 1
        return count

    # Pass 1: mark the cells that change.
    for r in range(rows):
        for c in range(cols):
            live = countLiveNeighbours(r, c)
            if board[r][c] == 1 and (live < 2 or live > 3):
                board[r][c] = DYING
            if board[r][c] == 0 and live == 3:
                board[r][c] = BORN

    # Pass 2: turn the marks into the new state.
    for r in range(rows):
        for c in range(cols):
            if board[r][c] == DYING:
                board[r][c] = 0
            if board[r][c] == BORN:
                board[r][c] = 1
```

</details>

<details id="lc-68">
<summary><b>68. Text Justification</b> (Hard)</summary>

**[68. Text Justification](https://leetcode.com/problems/text-justification/)** (Hard). `words = ["Text", "is", "a", "justification", "test", "case"]`, `maxWidth = 14`.

Nothing to optimise: the difficulty is getting every rule right. **Key idea:** pack words greedily while `letters + (words - 1)` fits. Then split the free spaces: `spaces // gaps` each, and give the remainder to the leftmost gaps. The last line, and any line with one word, is left-justified instead.

| words packed | letters | spacing | line |
|---|---|---|---|
| `["Text", "is", "a"]` | 7 | 7 spaces over 2 gaps: 3 each, 1 extra on the left | `"Text    is   a"` |
| `["justification"]` | 13 | one word: left-justify, pad right | `"justification "` |
| `["test", "case"]` | 8 | last line: left-justify, pad right | `"test case     "` |

Answer `["Text    is   a", "justification ", "test case     "]`. O(total characters) time. Pack greedily, then the only real work is splitting the spaces: `spaces // gaps` each, and the first `spaces % gaps` gaps get one extra.

**Solution:**

```js
function fullJustify(words, maxWidth) {
  const res = [];
  let line = [];
  let letters = 0;
  for (const word of words) {
    // one space per word already on the line: does the new word still fit?
    if (letters + line.length + word.length > maxWidth) {
      res.push(justify(line, letters, maxWidth));
      line = [];
      letters = 0;
    }
    line.push(word);
    letters += word.length;
  }
  res.push(padRight(line.join(' '), maxWidth));       // last line: left-justify
  return res;
}

function justify(line, letters, maxWidth) {
  const gaps = line.length - 1;
  if (gaps === 0) return padRight(line[0], maxWidth); // one word: left-justify
  const spaces = maxWidth - letters;
  const each = Math.floor(spaces / gaps);
  const extra = spaces % gaps;                        // the first `extra` gaps get one more
  let text = line[0];
  for (let g = 1; g <= gaps; g++) {
    const width = g <= extra ? each + 1 : each;
    text += ' '.repeat(width) + line[g];
  }
  return text;
}

function padRight(text, maxWidth) {
  return text + ' '.repeat(maxWidth - text.length);
}
```
```python
def fullJustify(words, maxWidth):
    res = []
    line = []
    letters = 0
    for word in words:
        # one space per word already on the line: does the new word still fit?
        if letters + len(line) + len(word) > maxWidth:
            res.append(justify(line, letters, maxWidth))
            line = []
            letters = 0
        line.append(word)
        letters += len(word)
    res.append(padRight(" ".join(line), maxWidth))    # last line: left-justify
    return res

def justify(line, letters, maxWidth):
    gaps = len(line) - 1
    if gaps == 0:
        return padRight(line[0], maxWidth)            # one word: left-justify
    spaces = maxWidth - letters
    each = spaces // gaps
    extra = spaces % gaps                             # the first `extra` gaps get one more
    text = line[0]
    for g in range(1, gaps + 1):
        width = each + 1 if g <= extra else each
        text += " " * width + line[g]
    return text

def padRight(text, maxWidth):
    return text + " " * (maxWidth - len(text))
```

</details>

<details id="lc-874">
<summary><b>874. Walking Robot Simulation</b> (Medium, extra practice)</summary>

**[874. Walking Robot Simulation](https://leetcode.com/problems/walking-robot-simulation/)** (Medium, extra practice). `commands = [4, -1, 4, -2, 4]`, `obstacles = [[2, 4]]`. The robot starts at `(0, 0)` facing north; `-1` turns right, `-2` turns left, `k` walks `k` steps.

Checking every obstacle on each step is O(steps · obstacles). **Key idea:** put obstacles in a set of `(x, y)` pairs for O(1) lookups, keep a direction index `facing` into `DIRS = [N, E, S, W]` (right turn is `+1`, left turn is `+3`, both mod 4), and walk one cell at a time so you stop right before an obstacle.

| command | action | position | max x² + y² |
|---|---|---|---|
| 4 | move north 4 of 4 | `(0, 4)` | 16 |
| -1 | turn right, now facing east | `(0, 4)` | 16 |
| 4 | move east 1 of 4 (obstacle at `(2, 4)`) | `(1, 4)` | 17 |
| -2 | turn left, now facing north | `(1, 4)` | 17 |
| 4 | move north 4 of 4 | `(1, 8)` | 65 |

Answer `65`. O(total steps) time, O(#obstacles) space for the obstacle set. The obstacle stops the robot one cell early; it does not end the command list.

**Solution:**

```js
function robotSim(commands, obstacles) {
  const blocked = new Set(obstacles.map(([x, y]) => `${x},${y}`));
  const dirs = [[0, 1], [1, 0], [0, -1], [-1, 0]];    // N, E, S, W: clockwise order
  let x = 0;
  let y = 0;
  let facing = 0;                                     // index into dirs, starts north
  let best = 0;
  for (const cmd of commands) {
    if (cmd === -1) {
      facing = (facing + 1) % 4;                      // turn right = one step clockwise
      continue;
    }
    if (cmd === -2) {
      facing = (facing + 3) % 4;                      // turn left = three steps clockwise
      continue;
    }
    const [dx, dy] = dirs[facing];
    for (let step = 0; step < cmd; step++) {
      if (blocked.has(`${x + dx},${y + dy}`)) break;  // stop right before an obstacle
      x += dx;
      y += dy;
    }
    best = Math.max(best, x * x + y * y);
  }
  return best;
}
```
```python
def robotSim(commands, obstacles):
    blocked = {(x, y) for x, y in obstacles}
    dirs = [[0, 1], [1, 0], [0, -1], [-1, 0]]          # N, E, S, W: clockwise order
    x = 0
    y = 0
    facing = 0                                         # index into dirs, starts north
    best = 0
    for cmd in commands:
        if cmd == -1:
            facing = (facing + 1) % 4                  # turn right = one step clockwise
            continue
        if cmd == -2:
            facing = (facing + 3) % 4                  # turn left = three steps clockwise
            continue
        dx, dy = dirs[facing]
        for step in range(cmd):
            if (x + dx, y + dy) in blocked:            # stop right before an obstacle
                break
            x += dx
            y += dy
        best = max(best, x * x + y * y)
    return best
```

</details>
<!-- solved:end -->

## 19. Dynamic programming (1-D first)
**Triggers:** "number of ways", "minimum/maximum cost to reach", "can you reach/form", choices at each step where greedy fails.

**Worked example: [322. Coin Change](https://leetcode.com/problems/coin-change/)**. `coins = [1, 3, 4]`, `amount = 6`.

**Why not greedy?** Greedy grabs the biggest coin first: 4 + 1 + 1 = **3 coins**. The real answer is 3 + 3 = **2 coins**. When greedy can be fooled, reach for DP. **State:** `dp[a]` = fewest coins that make amount `a`. **Transition:** try each coin as the LAST coin: `dp[a] = min(dp[a - c] + 1)`. **Base:** `dp[0] = 0`.

| a | options (last coin c → dp[a-c] + 1) | dp[a] | best choice |
|---|---|---|---|
| 0 | - | 0 | base case |
| 1 | coin 1: dp[0]+1 = 1 | 1 | last coin 1 |
| 2 | coin 1: dp[1]+1 = 2 | 2 | last coin 1 |
| 3 | coin 1: dp[2]+1 = 3; coin 3: dp[0]+1 = 1 | 1 | last coin 3 |
| 4 | coin 1: dp[3]+1 = 2; coin 3: dp[1]+1 = 2; coin 4: dp[0]+1 = 1 | 1 | last coin 4 |
| 5 | coin 1: dp[4]+1 = 2; coin 3: dp[2]+1 = 3; coin 4: dp[1]+1 = 2 | 2 | last coin 1 |
| 6 | coin 1: dp[5]+1 = 3; coin 3: dp[3]+1 = 2; coin 4: dp[2]+1 = 3 | 2 | last coin 3 |

Answer `2`. Each cell only looks at smaller cells, so filling left to right works.

**Same pattern, different costume** (say the pattern before reading further):
- "Ways to climb n stairs taking 1 or 2 steps" → `dp[i] = dp[i-1] + dp[i-2]` ([70](#lc-70)).
- "Rob houses, never two neighbours" → `dp[i] = max(dp[i-1], dp[i-2] + nums[i])` ([198](#lc-198)).
- "The same houses in a circle" → solve twice: without the last house, then without the first ([213](#lc-213)).
- "Can the string be split into dictionary words?" → `dp[i]` = some word ends at i and `dp[start]` is true ([139](#lc-139)).
- "Largest-sum subarray" → Kadane: `cur = max(x, cur + x)` is a 1-D DP with one variable ([53](#lc-53)).

**The recipe (say it out loud in interviews):**
1. **State:** `dp[i]` = the answer for the first i items / ending at i.
2. **Transition:** how `dp[i]` comes from smaller states (`dp[i] = dp[i-1] + dp[i-2]`).
3. **Base case(s).**
4. **Order:** fill from small to large. Answer at `dp[n]`.

**Pick the state from this menu:**

| State | `dp` is the answer for | Example |
|---|---|---|
| prefix `dp[i]` | the first i items, or ending at i | [198](#lc-198), [300](#lc-300) |
| prefix + capacity `dp[i][s]`, often kept as `dp[s]` | the first i items with s of room or sum | [416](#lc-416) |
| two prefixes `dp[i][j]` | first i of one string, first j of the other | [1143](#lc-1143), [§25](#25-dynamic-programming-2-d-grids-and-strings) |
| cell `dp[r][c]` | reaching, or starting at, one grid cell | [62](#lc-62), [§25](#25-dynamic-programming-2-d-grids-and-strings) |
| range `dp[i][j]` | items i to j; fill short ranges first | rare, see [Not on the list](#not-on-the-list-on-purpose) |

**Template:**
```js
// Coin change: fewest coins to make amount
const dp = new Array(amount + 1).fill(Infinity);   // dp[a] = fewest coins for amount a
dp[0] = 0;                                         // base case: 0 coins make 0
for (let a = 1; a <= amount; a++) {
  for (const c of coins) {
    if (c <= a) {
      dp[a] = Math.min(dp[a], dp[a - c] + 1);      // use coin c last
    }
  }
}
if (dp[amount] === Infinity) {
  return -1;
}
return dp[amount];
```
```python
dp = [inf] * (amount + 1)                    # dp[a] = fewest coins for amount a
dp[0] = 0                                    # base case: 0 coins make 0
for a in range(1, amount + 1):
    for c in coins:
        if c <= a:
            dp[a] = min(dp[a], dp[a - c] + 1)   # use coin c last
if dp[amount] == inf:
    return -1
return dp[amount]

# Memoized recursion (top-down) is also a valid DP in interviews:
memo = {}
def best(i):
    if i in memo:
        return memo[i]
    result = ...                             # compute from smaller calls: best(i - 1), best(i - 2)...
    memo[i] = result
    return result
```
If you can't see the table: write the brute-force recursion, then add a `memo` Map. That is a valid DP and fully acceptable in interviews.

**Knapsack loop order** (items are positive, and all different for the two counts; `target` ≥ 0). With the item loop outside, amounts going **down** = use each item once; **up** = reuse it.
With reuse, item loop outside counts **combinations** (1+2 and 2+1 are one way), amount loop outside counts **ordered ways**
(they are two). For a minimum or a yes/no with reuse, as in coin change, either nesting works.
Counting combinations is [518](#lc-518).

<!-- code: knapsack-loops -->
```js
const once = new Array(target + 1).fill(false);     // can some items add up to s? each ONCE
const combos = new Array(target + 1).fill(0);       // ways to make s with reuse, order ignored
const ordered = new Array(target + 1).fill(0);      // ways to make s with reuse, order counts
once[0] = true;
combos[0] = 1;
ordered[0] = 1;
for (const x of items) {                            // item loop outside
  for (let s = target; s >= x; s--) {               // DOWN: once[s - x] does not use x yet
    once[s] = once[s] || once[s - x];
  }
  for (let s = x; s <= target; s++) {               // UP: combos[s - x] may already use x
    combos[s] += combos[s - x];
  }
}
for (let s = 1; s <= target; s++) {                 // amount loop outside: any item can be last
  for (const x of items) {
    if (x <= s) {
      ordered[s] += ordered[s - x];
    }
  }
}
return [once[target], combos[target], ordered[target]];
```
```python
once = [False] * (target + 1)                # can some items add up to s? each ONCE
combos = [0] * (target + 1)                  # ways to make s with reuse, order ignored
ordered = [0] * (target + 1)                 # ways to make s with reuse, order counts
once[0] = True
combos[0] = 1
ordered[0] = 1
for x in items:                              # item loop outside
    for s in range(target, x - 1, -1):       # DOWN: once[s - x] does not use x yet
        once[s] = once[s] or once[s - x]
    for s in range(x, target + 1):           # UP: combos[s - x] may already use x
        combos[s] += combos[s - x]
for s in range(1, target + 1):               # amount loop outside: any item can be last
    for x in items:
        if x <= s:
            ordered[s] += ordered[s - x]
return [once[target], combos[target], ordered[target]]
```

<!-- solved:begin -->
### Solved problems for this pattern
Try each one before opening it. Inside: the input, the key idea, a step-by-step trace from running the code, and the solution.

<details id="lc-70">
<summary><b>70. Climbing Stairs</b> (Easy)</summary>

**[70. Climbing Stairs](https://leetcode.com/problems/climbing-stairs/)** (Easy). `n = 5` (each move climbs 1 or 2 steps).

Listing every sequence of moves is exponential. **Key idea:** the last move onto step `i` was either a 1-step (from `i - 1`) or a 2-step (from `i - 2`), so `ways(i) = ways(i - 1) + ways(i - 2)` with `ways(0) = ways(1) = 1`.

| step i | ways(i-1): last move 1 | ways(i-2): last move 2 | ways(i) |
|---|---|---|---|
| 0 | - | - | 1 (base: already there) |
| 1 | - | - | 1 (base: one 1-step) |
| 2 | 1 | 1 | 1 + 1 = 2 |
| 3 | 2 | 1 | 2 + 1 = 3 |
| 4 | 3 | 2 | 3 + 2 = 5 |
| 5 | 5 | 3 | 5 + 3 = 8 |

Answer `8`. O(n) time, O(1) space: only the last two values are ever needed, so two variables (`prev2` = ways(i-2), `prev1` = ways(i-1)) replace the table, the same trick as House Robber. It is the Fibonacci sequence.

**Solution:**

```js
function climbStairs(n) {
  let prev2 = 1;                     // ways(i - 2), starts as ways(0)
  let prev1 = 1;                     // ways(i - 1), starts as ways(1)
  for (let i = 2; i <= n; i++) {
    const ways = prev1 + prev2;      // last move was a 1-step (from i - 1) or a 2-step (from i - 2)
    prev2 = prev1;
    prev1 = ways;
  }
  return prev1;
}
```
```python
def climbStairs(n):
    prev2 = 1                        # ways(i - 2), starts as ways(0)
    prev1 = 1                        # ways(i - 1), starts as ways(1)
    for i in range(2, n + 1):
        ways = prev1 + prev2         # last move was a 1-step (from i - 1) or a 2-step (from i - 2)
        prev2 = prev1
        prev1 = ways
    return prev1
```

</details>

<details id="lc-198">
<summary><b>198. House Robber</b> (Medium)</summary>

**[198. House Robber](https://leetcode.com/problems/house-robber/)** (Medium). `nums = [2, 7, 9, 3, 1]`.

Trying every set of non-adjacent houses is O(2ⁿ). Greedy (take the biggest house) fails because it blocks its neighbours. **Key idea:** at house `i` either skip it (`dp[i-1]`) or rob it and add the best up to two houses back (`dp[i-2] + nums[i]`). Keep the larger.

| i | nums[i] | skip: dp[i-1] | rob: dp[i-2] + nums[i] | dp[i] | best choice |
|---|---|---|---|---|---|
| 0 | 2 | 0 | 0 + 2 = 2 | 2 | rob |
| 1 | 7 | 2 | 0 + 7 = 7 | 7 | rob |
| 2 | 9 | 7 | 2 + 9 = 11 | 11 | rob |
| 3 | 3 | 11 | 7 + 3 = 10 | 11 | skip |
| 4 | 1 | 11 | 11 + 1 = 12 | 12 | rob |

Answer `12` (rob houses 0, 2 and 4: `2 + 9 + 1`). O(n) time, O(1) space: two variables hold `dp[i-2]` and `dp[i-1]`.

**Solution:**

```js
function rob(nums) {
  let prev2 = 0;                     // best total up to house i - 2
  let prev1 = 0;                     // best total up to house i - 1
  for (const money of nums) {
    const best = Math.max(prev1, prev2 + money);   // skip this house, or rob it
    prev2 = prev1;
    prev1 = best;
  }
  return prev1;
}
```
```python
def rob(nums):
    prev2 = 0                          # best total up to house i - 2
    prev1 = 0                          # best total up to house i - 1
    for money in nums:
        best = max(prev1, prev2 + money)   # skip this house, or rob it
        prev2 = prev1
        prev1 = best
    return prev1
```

</details>

<details id="lc-322">
<summary><b>322. Coin Change</b> (Medium)</summary>

**[322. Coin Change](https://leetcode.com/problems/coin-change/)** (Medium). This is the worked example at the top of this section, so the step-by-step trace is up there. Full solution:

```js
function coinChange(coins, amount) {
  const dp = new Array(amount + 1).fill(Infinity);   // dp[a] = fewest coins that make amount a
  dp[0] = 0;
  for (let a = 1; a <= amount; a++) {
    for (const c of coins) {
      if (c <= a) {
        dp[a] = Math.min(dp[a], dp[a - c] + 1);       // c is the last coin
      }
    }
  }
  if (dp[amount] === Infinity) return -1;
  return dp[amount];
}
```
```python
def coinChange(coins, amount):
    dp = [inf] * (amount + 1)          # dp[a] = fewest coins that make amount a
    dp[0] = 0
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                dp[a] = min(dp[a], dp[a - c] + 1)   # c is the last coin
    if dp[amount] == inf:
        return -1
    return dp[amount]
```

</details>

<details id="lc-139">
<summary><b>139. Word Break</b> (Medium)</summary>

**[139. Word Break](https://leetcode.com/problems/word-break/)** (Medium). `s = "catsandog"`, `wordDict = ["cats", "dog", "sand", "and", "cat"]`.

Trying every way to cut the string is O(2ⁿ). **Key idea:** `dp[i]` is true when the prefix `s[:i]` can be split into words. It is true if some earlier `dp[j]` is true and `s[j:i]` is a word. Only `j` within the longest word length of `i` can work.

| i | prefix s[:i] | split found | dp[i] |
|---|---|---|---|
| 0 | `""` | base: empty prefix | `True` |
| 1 | `"c"` | no word ends here with a reachable start | `False` |
| 2 | `"ca"` | no word ends here with a reachable start | `False` |
| 3 | `"cat"` | dp[0] is true and `"cat"` is a word | `True` |
| 4 | `"cats"` | dp[0] is true and `"cats"` is a word | `True` |
| 5 | `"catsa"` | no word ends here with a reachable start | `False` |
| 6 | `"catsan"` | no word ends here with a reachable start | `False` |
| 7 | `"catsand"` | dp[3] is true and `"sand"` is a word | `True` |
| 8 | `"catsando"` | no word ends here with a reachable start | `False` |
| 9 | `"catsandog"` | no word ends here with a reachable start | `False` |

Answer `False`. Both `cat|sand` and `cats|and` reach `i = 7`, but `og` is not a word, so nothing reaches the end. O(n · L²) time for words up to length L (L slice checks per position), O(n) space.

**Solution:**

```js
function wordBreak(s, wordDict) {
  const words = new Set(wordDict);
  const longest = Math.max(...wordDict.map(word => word.length));
  const dp = new Array(s.length + 1).fill(false);   // dp[i]: s.slice(0, i) splits into words
  dp[0] = true;                                     // base case: empty prefix
  for (let i = 1; i <= s.length; i++) {
    for (let j = Math.max(0, i - longest); j < i; j++) {
      if (dp[j] && words.has(s.slice(j, i))) {     // last word s[j:i], and the part before it splits
        dp[i] = true;
        break;
      }
    }
  }
  return dp[s.length];
}
```
```python
def wordBreak(s, wordDict):
    words = set(wordDict)
    longest = max(len(word) for word in wordDict)
    dp = [False] * (len(s) + 1)        # dp[i]: s[:i] splits into words
    dp[0] = True                       # base case: empty prefix
    for i in range(1, len(s) + 1):
        for j in range(max(0, i - longest), i):
            if dp[j] and s[j:i] in words:   # last word s[j:i], and the part before it splits
                dp[i] = True
                break
    return dp[len(s)]
```

</details>

<details id="lc-53">
<summary><b>53. Maximum Subarray</b> (Medium)</summary>

**[53. Maximum Subarray](https://leetcode.com/problems/maximum-subarray/)** (Medium). `nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]`.

Summing every subarray is O(n²). **Key idea (Kadane):** `cur` is the best sum of a subarray that ends at the current element. Either extend the previous run (`cur + x`) or start fresh at `x`, whichever is bigger. The answer is the largest `cur` seen.

| i | x | extend: cur + x | choice | cur (best ending here) | best |
|---|---|---|---|---|---|
| 0 | -2 | - | start | -2 | -2 |
| 1 | 1 | -2 + 1 = -1 | start fresh | 1 | 1 |
| 2 | -3 | 1 + (-3) = -2 | extend | -2 | 1 |
| 3 | 4 | -2 + 4 = 2 | start fresh | 4 | 4 |
| 4 | -1 | 4 + (-1) = 3 | extend | 3 | 4 |
| 5 | 2 | 3 + 2 = 5 | extend | 5 | 5 |
| 6 | 1 | 5 + 1 = 6 | extend | 6 | 6 |
| 7 | -5 | 6 + (-5) = 1 | extend | 1 | 6 |
| 8 | 4 | 1 + 4 = 5 | extend | 5 | 6 |

Answer `6` (subarray `[4, -1, 2, 1]`). O(n) time, O(1) space. A negative running sum only hurts what comes next, so drop it and start fresh.

**Solution:**

```js
function maxSubArray(nums) {
  let best = nums[0];
  let cur = nums[0];
  for (let i = 1; i < nums.length; i++) {
    const x = nums[i];
    cur = Math.max(x, cur + x);      // start fresh at x, or extend the run ending before x
    best = Math.max(best, cur);
  }
  return best;
}
```
```python
def maxSubArray(nums):
    best = nums[0]
    cur = nums[0]
    for i in range(1, len(nums)):
        x = nums[i]
        cur = max(x, cur + x)          # start fresh at x, or extend the run ending before x
        best = max(best, cur)
    return best
```

</details>

<details id="lc-300">
<summary><b>300. Longest Increasing Subsequence</b> (Medium)</summary>

**[300. Longest Increasing Subsequence](https://leetcode.com/problems/longest-increasing-subsequence/)** (Medium). `nums = [10, 9, 2, 5, 3, 7, 101, 18]`.

Checking every subsequence is O(2ⁿ). **Key idea:** `dp[i]` = length of the longest increasing subsequence that ENDS at `i`. It is `1 + max(dp[j])` over earlier `j` with `nums[j] < nums[i]`. The answer is `max(dp)`, not `dp[-1]`.

| i | nums[i] | smaller earlier value → dp[j] + 1 | dp[i] |
|---|---|---|---|
| 0 | 10 | none: starts alone | 1 |
| 1 | 9 | none: starts alone | 1 |
| 2 | 2 | none: starts alone | 1 |
| 3 | 5 | `2`→2 | 2 |
| 4 | 3 | `2`→2 | 2 |
| 5 | 7 | `2`→2, `5`→3, `3`→3 | 3 |
| 6 | 101 | `10`→2, `9`→2, `2`→2, `5`→3, `3`→3, `7`→4 | 4 |
| 7 | 18 | `10`→2, `9`→2, `2`→2, `5`→3, `3`→3, `7`→4 | 4 |

Answer `4` (for example `2, 3, 7, 18`). O(n²) time, O(n) space. Faster: keep `tails[k]` = smallest tail of any increasing run of length `k + 1` and place each number with binary search, O(n log n).

**Solution:**

```js
function lengthOfLIS(nums) {
  const dp = new Array(nums.length).fill(1);   // dp[i] = longest increasing subsequence ending at i
  let best = 0;
  for (let i = 0; i < nums.length; i++) {
    for (let j = 0; j < i; j++) {
      if (nums[j] < nums[i]) {                 // nums[i] can extend the run ending at j
        dp[i] = Math.max(dp[i], dp[j] + 1);
      }
    }
    best = Math.max(best, dp[i]);              // the answer can end anywhere, not just at the last index
  }
  return best;
}
```
```python
def lengthOfLIS(nums):
    dp = [1] * len(nums)               # dp[i] = longest increasing subsequence ending at i
    best = 0
    for i in range(len(nums)):
        for j in range(i):
            if nums[j] < nums[i]:      # nums[i] can extend the run ending at j
                dp[i] = max(dp[i], dp[j] + 1)
        best = max(best, dp[i])        # the answer can end anywhere, not just at the last index
    return best
```

</details>

<details id="lc-62">
<summary><b>62. Unique Paths</b> (Medium)</summary>

**[62. Unique Paths](https://leetcode.com/problems/unique-paths/)** (Medium). `m = 3`, `n = 4`: a 3-row, 4-column grid, moving only right or down from the top-left to the bottom-right corner.

Enumerating every path is exponential. **Key idea:** a cell is entered from above or from the left, so `paths(r, c) = paths(r - 1, c) + paths(r, c - 1)`. The first row and column have exactly one path. One row of the table is enough.

| cell | from above (old dp[c]) | from left (dp[c-1]) | paths | dp row |
|---|---|---|---|---|
| row 0 | - | - | 1 each (only moves right) | `[1, 1, 1, 1]` |
| `(1, 1)` | 1 | 1 | 2 | `[1, 2, 1, 1]` |
| `(1, 2)` | 1 | 2 | 3 | `[1, 2, 3, 1]` |
| `(1, 3)` | 1 | 3 | 4 | `[1, 2, 3, 4]` |
| `(2, 1)` | 2 | 1 | 3 | `[1, 3, 3, 4]` |
| `(2, 2)` | 3 | 3 | 6 | `[1, 3, 6, 4]` |
| `(2, 3)` | 4 | 6 | 10 | `[1, 3, 6, 10]` |

Answer `10`. O(m · n) time, O(n) space: one row is enough, because `dp[c]` still holds the value from the row above until it is overwritten. Column 0 is always `1`.

**Solution:**

```js
function uniquePaths(m, n) {
  const dp = new Array(n).fill(1);   // row 0: one path to each cell (only moves right)
  for (let r = 1; r < m; r++) {
    for (let c = 1; c < n; c++) {
      dp[c] += dp[c - 1];            // old dp[c] = from above, dp[c - 1] = from the left
    }
  }
  return dp[n - 1];
}
```
```python
def uniquePaths(m, n):
    dp = [1] * n                       # row 0: one path to each cell (only moves right)
    for _ in range(1, m):
        for c in range(1, n):
            dp[c] += dp[c - 1]         # old dp[c] = from above, dp[c - 1] = from the left
    return dp[n - 1]
```

</details>

<details id="lc-152">
<summary><b>152. Maximum Product Subarray</b> (Medium)</summary>

**[152. Maximum Product Subarray](https://leetcode.com/problems/maximum-product-subarray/)** (Medium).

**Key idea:** A negative number turns the smallest (most negative) product into the largest. Track BOTH `curMax` and `curMin` ending at index `i`, updating `best = max(best, curMax)`.

**Complexity:** O(n) time, O(1) space.

```js
function maxProduct(nums) {
  let curMax = nums[0], curMin = nums[0], best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    const x = nums[i];
    const nextMax = Math.max(x, curMax * x, curMin * x);
    curMin = Math.min(x, curMax * x, curMin * x);
    curMax = nextMax;
    best = Math.max(best, curMax);
  }
  return best;
}
```
```python
def maxProduct(nums: list[int]) -> int:
    cur_max = cur_min = best = nums[0]
    for x in nums[1:]:
        cur_max, cur_min = max(x, cur_max * x, cur_min * x), min(x, cur_max * x, cur_min * x)
        best = max(best, cur_max)
    return best
```
</details>


<details id="lc-416">
<summary><b>416. Partition Equal Subset Sum</b> (Medium)</summary>

**[416. Partition Equal Subset Sum](https://leetcode.com/problems/partition-equal-subset-sum/)** (Medium).

**Key idea:** If total sum is odd, return `false`. Otherwise run 0/1 knapsack reachability for `target = sum / 2`: iterate `s` backwards from `target` down to `x` so each number is used at most once.

**Complexity:** O(n * target) time, O(target) space.

```js
function canPartition(nums) {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % 2 !== 0) return false;
  const target = total / 2;
  const dp = new Array(target + 1).fill(false);
  dp[0] = true;
  for (const x of nums) {
    for (let s = target; s >= x; s--) {
      if (dp[s - x]) dp[s] = true;
    }
  }
  return dp[target];
}
```
```python
def canPartition(nums: list[int]) -> bool:
    total = sum(nums)
    if total % 2:
        return False
    target = total // 2
    dp = [False] * (target + 1)
    dp[0] = True
    for x in nums:
        for s in range(target, x - 1, -1):
            if dp[s - x]:
                dp[s] = True
    return dp[target]
```
</details>

<details id="lc-91">
<summary><b>91. Decode Ways</b> (Medium)</summary>

**[91. Decode Ways](https://leetcode.com/problems/decode-ways/)** (Medium).

**Key idea:** Let `dp[i]` be ways to decode `s[0..i-1]`. Add `dp[i-1]` if `s[i-1] !== "0"`, and add `dp[i-2]` if the 2-digit number `s[i-2..i-1]` is in `10..26`.

**Complexity:** O(n) time, O(1) space.

```js
function numDecodings(s) {
  if (!s || s[0] === '0') return 0;
  let prev2 = 1, prev1 = 1;
  for (let i = 1; i < s.length; i++) {
    let cur = 0;
    if (s[i] !== '0') cur += prev1;
    const two = Number(s.slice(i - 1, i + 1));
    if (two >= 10 && two <= 26) cur += prev2;
    prev2 = prev1;
    prev1 = cur;
  }
  return prev1;
}
```
```python
def numDecodings(s: str) -> int:
    if not s or s[0] == '0':
        return 0
    prev2, prev1 = 1, 1
    for i in range(1, len(s)):
        cur = 0
        if s[i] != '0':
            cur += prev1
        if 10 <= int(s[i - 1:i + 1]) <= 26:
            cur += prev2
        prev2, prev1 = prev1, cur
    return prev1
```
</details>

<details id="lc-213">
<summary><b>213. House Robber II</b> (Medium)</summary>

**[213. House Robber II](https://leetcode.com/problems/house-robber-ii/)** (Medium). `nums = [5, 1, 2, 8]`.

The houses of [198](#lc-198), now in a circle: the first and the last are neighbours too. Take the most money without robbing two neighbours.

Running 198 on the whole row would answer 13 here (`5 + 8`), which robs two neighbours. **Key idea:** no plan can use both the first and the last house, so every plan fits into "all but the last" or "all but the first". Solve those two straight rows and keep the larger. With one house there is no row left after removing it, so return it directly.

| row | house money | skip: best so far | rob: two back + money | best |
|---|---|---|---|---|
| without the last, `[5, 1, 2]` | 5 | 0 | 0 + 5 | 5 |
| | 1 | 5 | 0 + 1 | 5 |
| | 2 | 5 | 5 + 2 | **7** |
| without the first, `[1, 2, 8]` | 1 | 0 | 0 + 1 | 1 |
| | 2 | 1 | 0 + 2 | 2 |
| | 8 | 2 | 1 + 8 | **9** |

Answer `9` (`1 + 8`). O(n) time. The two copies of the row make it O(n) space; loop over index ranges for O(1).

**Solution:**

```js
function rob(nums) {
  if (nums.length === 1) return nums[0];
  function straight(houses) {                  // House Robber on a row
    let prev2 = 0;
    let prev1 = 0;
    for (const money of houses) {
      const best = Math.max(prev1, prev2 + money);   // skip this house, or rob it
      prev2 = prev1;
      prev1 = best;
    }
    return prev1;
  }
  return Math.max(straight(nums.slice(0, -1)), straight(nums.slice(1)));  // drop the last, or the first
}
```
```python
def rob(nums):
    if len(nums) == 1:
        return nums[0]

    def straight(houses):                      # House Robber on a row
        prev2 = prev1 = 0
        for money in houses:
            prev2, prev1 = prev1, max(prev1, prev2 + money)   # skip this house, or rob it
        return prev1

    return max(straight(nums[:-1]), straight(nums[1:]))   # drop the last, or the first
```

</details>

<details id="lc-518">
<summary><b>518. Coin Change II</b> (Medium)</summary>

**[518. Coin Change II](https://leetcode.com/problems/coin-change-ii/)** (Medium). `amount = 6`, `coins = [1, 2, 3]`.

Count the ways to make `amount` from coins of the given values, each usable any number of times. The order does not matter: `1 + 2` and `2 + 1` are one way.

Trying every mix of coins is exponential. **Key idea:** `ways[a]` is the number of ways to make `a`, and `ways[0] = 1` (take nothing). Add one kind of coin at a time: `ways[a] += ways[a - c]`. The coin loop has to be the outer one and the amounts go up, as in the knapsack loop order above.

| after coin | ways[0] | [1] | [2] | [3] | [4] | [5] | [6] |
|---|---|---|---|---|---|---|---|
| none | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| 2 | 1 | 1 | 2 | 2 | 3 | 3 | 4 |
| 3 | 1 | 1 | 2 | 3 | 4 | 5 | **7** |

Answer `7`. O(amount · number of coins) time, O(amount) space.

**Solution:**

```js
function change(amount, coins) {
  const ways = new Array(amount + 1).fill(0);
  ways[0] = 1;                                 // one way to make 0: take nothing
  for (const c of coins) {                     // coins OUTSIDE, so each mix is counted once
    for (let a = c; a <= amount; a++) {        // upwards, so c can be used again
      ways[a] += ways[a - c];
    }
  }
  return ways[amount];
}
```
```python
def change(amount, coins):
    ways = [1] + [0] * amount                  # one way to make 0: take nothing
    for c in coins:                            # coins OUTSIDE, so each mix is counted once
        for a in range(c, amount + 1):         # upwards, so c can be used again
            ways[a] += ways[a - c]
    return ways[amount]
```

</details>

<!-- solved:end -->

## 20. Backtracking
**Triggers:** "all combinations / subsets / permutations", "generate all", n ≤ ~20.

**Worked example: [78. Subsets](https://leetcode.com/problems/subsets/)**. `nums = [1, 2, 3]`.

**Key idea:** build answers one choice at a time: choose, explore, un-choose. Every node of the recursion is a subset. `start` stops you reusing earlier numbers, so `[2, 1]` is never produced as a duplicate of `[1, 2]`. Here is the order subsets are recorded, with the recursion tree:

```
[]
├─ [1]
│  ├─ [1, 2]
│  │  └─ [1, 2, 3]
│  └─ [1, 3]
├─ [2]
│  └─ [2, 3]
└─ [3]
```


Answer (in that order): `[[], [1], [1, 2], [1, 2, 3], [1, 3], [2], [2, 3], [3]]`. 2ⁿ subsets, so this is only fine for n ≤ ~20 (check the constraints).

**Same pattern, different costume** (say the pattern before reading further):
- "All permutations" → no `start`; use a `used[]` array instead ([46](#lc-46)).
- "Combinations of candidates that sum to target, reuse allowed" → recurse with `i` instead of `i + 1` ([39](#lc-39)).
- "Letter combinations of a phone number" → one level of recursion per digit ([17](#lc-17)).
- "Does the word exist in the grid?" → DFS with backtracking: mark the cell, recurse, unmark ([79](#lc-79)).

**Two questions** to answer before the code: *Am I done?* (when to record the path) and *What are my choices here?* (what the loop runs over). For subsets: every path counts, and the choices are the numbers from `start` on.

**Template:**
```js
const res = [];
const path = [];
function bt(start) {
  res.push(path.slice());               // COPY the path (classic bug: pushing the same array)
  for (let i = start; i < nums.length; i++) {
    path.push(nums[i]);                 // choose
    bt(i + 1);                          // explore
    path.pop();                         // un-choose
  }
}
bt(0);
```
```python
res = []
path = []
def bt(start):
    res.append(path.copy())                  # COPY the path (classic bug: appending the same list)
    for i in range(start, len(nums)):
        path.append(nums[i])                 # choose
        bt(i + 1)                            # explore
        path.pop()                           # un-choose
bt(0)
```

**Repeated values** ([90. Subsets II](#lc-90)): sort, then try each value only once **at
each position**. That is why the test is `i > start`, not `i > 0`: at `i === start` you are making the first choice for this
position, and it must be allowed even if it equals the number before it. With `i > 0`, `[2, 2]` is never built.

<!-- code: subsets-duplicates -->
```js
nums.sort((a, b) => a - b);             // equal values become neighbours
const res = [];
const path = [];
function bt(start) {
  res.push(path.slice());
  for (let i = start; i < nums.length; i++) {
    if (i > start && nums[i] === nums[i - 1]) {
      continue;                          // this value was already tried at this position
    }
    path.push(nums[i]);
    bt(i + 1);
    path.pop();
  }
}
bt(0);
return res;
```
```python
nums.sort()                                  # equal values become neighbours
res = []
path = []
def bt(start):
    res.append(path.copy())
    for i in range(start, len(nums)):
        if i > start and nums[i] == nums[i - 1]:
            continue                         # this value was already tried at this position
        path.append(nums[i])
        bt(i + 1)
        path.pop()
bt(0)
return res
```

<!-- solved:begin -->
### Solved problems for this pattern
Try each one before opening it. Inside: the input, the key idea, a step-by-step trace from running the code, and the solution.

<details id="lc-79">
<summary><b>79. Word Search</b> (Medium)</summary>

**[79. Word Search](https://leetcode.com/problems/word-search/)** (Medium). `word = "ABCB"` on this board (directions tried in the order down, up, right, left):
```
A B C E
S F C S
A D E E
```

Each start cell could branch four ways per letter, and a cell may not be used twice in one path. **Key idea:** DFS from every cell with backtracking: if the cell matches `word[i]`, mark it `#` so the path cannot reuse it, try the four neighbours for `word[i + 1]`, then restore the letter.

| cell | need | cell holds | then |
|---|---|---|---|
| `(0, 0)` | `A` (i=0) | match, mark `#` | try 4 neighbours |
| `(1, 0)` | `B` (i=1) | `S` mismatch | back up |
| `(0, 1)` | `B` (i=1) | match, mark `#` | try 4 neighbours |
| `(1, 1)` | `C` (i=2) | `F` mismatch | back up |
| `(0, 2)` | `C` (i=2) | match, mark `#` | try 4 neighbours |
| `(1, 2)` | `B` (i=3) | `C` mismatch | back up |
| `(0, 3)` | `B` (i=3) | `E` mismatch | back up |
| `(0, 1)` | `B` (i=3) | already in path | back up |
| `(0, 2)` | `C` (i=2) | no neighbour continues | restore `C`, back up |
| `(0, 0)` | `C` (i=2) | already in path | back up |
| `(0, 1)` | `B` (i=1) | no neighbour continues | restore `B`, back up |
| `(0, 0)` | `A` (i=0) | no neighbour continues | restore `A`, back up |
| `(2, 0)` | `A` (i=0) | match, mark `#` | try 4 neighbours |
| `(1, 0)` | `B` (i=1) | `S` mismatch | back up |
| `(2, 1)` | `B` (i=1) | `D` mismatch | back up |
| `(2, 0)` | `A` (i=0) | no neighbour continues | restore `A`, back up |

Answer `False`. Without the `#` mark, `(0, 2)` would step back onto the `B` it came from and wrongly return `True`. O(R · C · 3^L) time for a word of length L (each step has at most 3 new directions), O(L) recursion depth.

**Solution:**


```js
function exist(board, word) {
  const rows = board.length;
  const cols = board[0].length;
  function dfs(r, c, i) {
    if (i === word.length) return true;                            // matched every letter
    if (r < 0 || c < 0 || r >= rows || c >= cols) return false;    // off the board
    if (board[r][c] !== word[i]) return false;                     // wrong letter, or already in the path ("#")
    board[r][c] = '#';                                             // choose: mark as in the current path
    const found = dfs(r + 1, c, i + 1) || dfs(r - 1, c, i + 1) ||  // explore: down, up,
                  dfs(r, c + 1, i + 1) || dfs(r, c - 1, i + 1);    //          right, left
    board[r][c] = word[i];                                         // un-choose: restore the letter
    return found;
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (dfs(r, c, 0)) return true;
    }
  }
  return false;
}
```
```python
def exist(board, word):
    rows = len(board)
    cols = len(board[0])

    def dfs(r, c, i):
        if i == len(word):
            return True                    # matched every letter
        if r < 0 or c < 0 or r >= rows or c >= cols:
            return False                   # off the board
        if board[r][c] != word[i]:
            return False                   # wrong letter, or already in the path ("#")
        board[r][c] = "#"                  # choose: mark as in the current path
        found = (dfs(r + 1, c, i + 1) or dfs(r - 1, c, i + 1) or   # explore: down, up,
                 dfs(r, c + 1, i + 1) or dfs(r, c - 1, i + 1))     #          right, left
        board[r][c] = word[i]              # un-choose: restore the letter
        return found

    for r in range(rows):
        for c in range(cols):
            if dfs(r, c, 0):
                return True
    return False
```

</details>

<details id="lc-78">
<summary><b>78. Subsets</b> (Medium)</summary>

**[78. Subsets](https://leetcode.com/problems/subsets/)** (Medium). This is the worked example at the top of this section, so the step-by-step trace is up there. Full solution:

```js
function subsets(nums) {
  const res = [];
  const path = [];
  function bt(start) {
    res.push(path.slice());              // every node of the recursion is a subset: COPY it
    for (let i = start; i < nums.length; i++) {
      path.push(nums[i]);                // choose
      bt(i + 1);                         // explore (only later numbers, so no duplicates)
      path.pop();                        // un-choose
    }
  }
  bt(0);
  return res;
}
```
```python
def subsets(nums):
    res = []
    path = []

    def bt(start):
        res.append(path[:])                # every node of the recursion is a subset: COPY it
        for i in range(start, len(nums)):
            path.append(nums[i])           # choose
            bt(i + 1)                      # explore (only later numbers, so no duplicates)
            path.pop()                     # un-choose

    bt(0)
    return res
```

</details>

<details id="lc-17">
<summary><b>17. Letter Combinations of a Phone Number</b> (Medium)</summary>

**[17. Letter Combinations of a Phone Number](https://leetcode.com/problems/letter-combinations-of-a-phone-number/)** (Medium). `digits = "23"` (`2` → `"abc"`, `3` → `"def"`).

The number of loops depends on the input length, so plain nested loops do not work. **Key idea:** one recursion level per digit. At level `i`, try each letter of `digits[i]`, recurse, then remove it. When the path has one letter per digit, record it. Empty input returns `[]`, not `[""]`.

| digit (letters) | choose | path | then |
|---|---|---|---|
| `2` (`"abc"`) | `"a"` | `"a"` | go to next digit |
| `3` (`"def"`) | `"d"` | `"ad"` | record `"ad"` |
| `3` (`"def"`) | `"e"` | `"ae"` | record `"ae"` |
| `3` (`"def"`) | `"f"` | `"af"` | record `"af"` |
| `2` (`"abc"`) | `"b"` | `"b"` | go to next digit |
| `3` (`"def"`) | `"d"` | `"bd"` | record `"bd"` |
| `3` (`"def"`) | `"e"` | `"be"` | record `"be"` |
| `3` (`"def"`) | `"f"` | `"bf"` | record `"bf"` |
| `2` (`"abc"`) | `"c"` | `"c"` | go to next digit |
| `3` (`"def"`) | `"d"` | `"cd"` | record `"cd"` |
| `3` (`"def"`) | `"e"` | `"ce"` | record `"ce"` |
| `3` (`"def"`) | `"f"` | `"cf"` | record `"cf"` |

Answer `["ad", "ae", "af", "bd", "be", "bf", "cd", "ce", "cf"]`. O(4ⁿ · n) time for n digits (at most 4 letters per digit, n to build each string), O(n) recursion depth. One recursion level per digit.

**Solution:**

```js
function letterCombinations(digits) {
  if (digits.length === 0) return [];
  const phone = { '2': 'abc', '3': 'def', '4': 'ghi', '5': 'jkl',
                  '6': 'mno', '7': 'pqrs', '8': 'tuv', '9': 'wxyz' };
  const res = [];
  const path = [];
  function bt(i) {
    if (i === digits.length) {
      res.push(path.join(''));
      return;
    }
    for (const ch of phone[digits[i]]) {
      path.push(ch);                     // choose
      bt(i + 1);                         // explore the next digit
      path.pop();                        // un-choose
    }
  }
  bt(0);
  return res;
}
```
```python
def letterCombinations(digits):
    if len(digits) == 0:
        return []
    phone = {"2": "abc", "3": "def", "4": "ghi", "5": "jkl",
             "6": "mno", "7": "pqrs", "8": "tuv", "9": "wxyz"}
    res = []
    path = []

    def bt(i):
        if i == len(digits):
            res.append("".join(path))
            return
        for ch in phone[digits[i]]:
            path.append(ch)                # choose
            bt(i + 1)                      # explore the next digit
            path.pop()                     # un-choose

    bt(0)
    return res
```

</details>

<details id="lc-46">
<summary><b>46. Permutations</b> (Medium)</summary>

**[46. Permutations](https://leetcode.com/problems/permutations/)** (Medium). `nums = [1, 2, 3]`.

All n! orderings must be produced, so the goal is just to generate each exactly once. **Key idea:** unlike subsets, order matters, so every position may take any unused number. Keep a `used[]` array instead of a `start` index; record when the path holds all n numbers.

| depth | choose | path | recorded |
|---|---|---|---|
| 1 | 1 | `[1]` | - |
| 2 | 2 | `[1, 2]` | - |
| 3 | 3 | `[1, 2, 3]` | record `[1, 2, 3]` |
| 2 | 3 | `[1, 3]` | - |
| 3 | 2 | `[1, 3, 2]` | record `[1, 3, 2]` |
| 1 | 2 | `[2]` | - |
| 2 | 1 | `[2, 1]` | - |
| 3 | 3 | `[2, 1, 3]` | record `[2, 1, 3]` |
| 2 | 3 | `[2, 3]` | - |
| 3 | 1 | `[2, 3, 1]` | record `[2, 3, 1]` |
| 1 | 3 | `[3]` | - |
| 2 | 1 | `[3, 1]` | - |
| 3 | 2 | `[3, 1, 2]` | record `[3, 1, 2]` |
| 2 | 2 | `[3, 2]` | - |
| 3 | 1 | `[3, 2, 1]` | record `[3, 2, 1]` |

Answer `[[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]`. n! permutations, each copied in O(n), so O(n · n!) time. `used[i]` skips numbers already in the path; there is no `start` index because order matters.

**Solution:**

```js
function permute(nums) {
  const res = [];
  const path = [];
  const used = new Array(nums.length).fill(false);
  function bt() {
    if (path.length === nums.length) {
      res.push(path.slice());                  // COPY the full path
      return;
    }
    for (let i = 0; i < nums.length; i++) {
      if (used[i]) continue;
      used[i] = true;                          // choose
      path.push(nums[i]);
      bt();                                    // explore
      path.pop();                              // un-choose
      used[i] = false;
    }
  }
  bt();
  return res;
}
```
```python
def permute(nums):
    res = []
    path = []
    used = [False] * len(nums)

    def bt():
        if len(path) == len(nums):
            res.append(path[:])            # COPY the full path
            return
        for i in range(len(nums)):
            if used[i]:
                continue
            used[i] = True                     # choose
            path.append(nums[i])
            bt()                               # explore
            path.pop()                         # un-choose
            used[i] = False

    bt()
    return res
```

</details>

<details id="lc-39">
<summary><b>39. Combination Sum</b> (Medium, extra practice)</summary>

**[39. Combination Sum](https://leetcode.com/problems/combination-sum/)** (Medium, extra practice). `candidates = [2, 3, 6, 7]`, `target = 7` (each candidate may be used any number of times).

Trying all multisets blindly never ends without a bound. **Key idea:** backtrack on the remaining amount. Recurse with the same index `i` (reuse allowed) so combinations come out in non-decreasing order with no duplicates. Sort first: once a candidate is bigger than what remains, every later one is too, so `break`.

| path | remaining | try | result |
|---|---|---|---|
| `[]` | 7 | 2 | choose, remaining `5` |
| `[2]` | 5 | 2 | choose, remaining `3` |
| `[2, 2]` | 3 | 2 | choose, remaining `1` |
| `[2, 2, 2]` | 1 | 2 | `2 > 1`: stop, later ones are bigger |
| `[2, 2]` | 3 | 3 | choose, remaining `0`: record `[2, 2, 3]` |
| `[2, 2]` | 3 | 6 | `6 > 3`: stop, later ones are bigger |
| `[2]` | 5 | 3 | choose, remaining `2` |
| `[2, 3]` | 2 | 3 | `3 > 2`: stop, later ones are bigger |
| `[2]` | 5 | 6 | `6 > 5`: stop, later ones are bigger |
| `[]` | 7 | 3 | choose, remaining `4` |
| `[3]` | 4 | 3 | choose, remaining `1` |
| `[3, 3]` | 1 | 3 | `3 > 1`: stop, later ones are bigger |
| `[3]` | 4 | 6 | `6 > 4`: stop, later ones are bigger |
| `[]` | 7 | 6 | choose, remaining `1` |
| `[6]` | 1 | 6 | `6 > 1`: stop, later ones are bigger |
| `[]` | 7 | 7 | choose, remaining `0`: record `[7]` |

Answer `[[2, 2, 3], [7]]`. Exponential in `target / min(candidates)`. Recursing with `i` (not `i + 1`) allows reuse; sorting first lets one `break` prune the rest of the loop.

**Solution:**

```js
function combinationSum(candidates, target) {
  const nums = candidates.slice().sort((a, b) => a - b);
  const res = [];
  const path = [];
  function bt(start, remaining) {
    if (remaining === 0) {
      res.push(path.slice());            // COPY the path
      return;
    }
    for (let i = start; i < nums.length; i++) {
      if (nums[i] > remaining) break;    // sorted: every later candidate is too big as well
      path.push(nums[i]);                // choose
      bt(i, remaining - nums[i]);        // explore with i, not i + 1: the same number may be reused
      path.pop();                        // un-choose
    }
  }
  bt(0, target);
  return res;
}
```
```python
def combinationSum(candidates, target):
    nums = sorted(candidates)
    res = []
    path = []

    def bt(start, remaining):
        if remaining == 0:
            res.append(path[:])            # COPY the path
            return
        for i in range(start, len(nums)):
            if nums[i] > remaining:        # sorted: every later candidate is too big as well
                break
            path.append(nums[i])           # choose
            bt(i, remaining - nums[i])     # explore with i, not i + 1: the same number may be reused
            path.pop()                     # un-choose

    bt(0, target)
    return res
```

</details>

<details id="lc-22">
<summary><b>22. Generate Parentheses</b> (Medium)</summary>

**[22. Generate Parentheses](https://leetcode.com/problems/generate-parentheses/)** (Medium).

**Key idea:** Track how many `(` (`open`) and `)` (`close`) have been placed. We can add `(` whenever `open < n`, and add `)` whenever `close < open`.

**Complexity:** O(4^n / sqrt(n)) Catalan output size, O(n) recursion depth.

```js
function generateParenthesis(n) {
  const res = [];
  function dfs(cur, open, close) {
    if (cur.length === 2 * n) { res.push(cur); return; }
    if (open < n) dfs(cur + '(', open + 1, close);
    if (close < open) dfs(cur + ')', open, close + 1);
  }
  dfs('', 0, 0);
  return res;
}
```
```python
def generateParenthesis(n: int) -> list[str]:
    res = []
    def dfs(cur: str, open_c: int, close_c: int):
        if len(cur) == 2 * n:
            res.append(cur)
            return
        if open_c < n:
            dfs(cur + '(', open_c + 1, close_c)
        if close_c < open_c:
            dfs(cur + ')', open_c, close_c + 1)
    dfs('', 0, 0)
    return res
```
</details>

<details id="lc-90">
<summary><b>90. Subsets II</b> (Medium)</summary>

**[90. Subsets II](https://leetcode.com/problems/subsets-ii/)** (Medium). `nums = [2, 1, 2]`.

Return every subset of `nums`, which may hold repeated values. No subset may appear twice, and the order of the answer is free.

Building all subsets and removing repeats with a set does work, but it does the repeated work first. **Key idea:** sort, then skip a value that was already tried at this position (`i > start`), the rule explained [at the top of this section](#20-backtracking). Sorted: `[1, 2, 2]`.

| path | start | choices from here |
|---|---|---|
| `[]` | 0 | take `1`, take `2` (i=1), skip `2` (i=2) |
| `[1]` | 1 | take `2` (i=1), skip `2` (i=2) |
| `[1, 2]` | 2 | take `2` (i=2): allowed, it is the first choice here |
| `[1, 2, 2]` | 3 | none |
| `[2]` | 2 | take `2` (i=2) |
| `[2, 2]` | 3 | none |

Each row is one recorded subset, in the order the code reaches it. Answer `[[], [1], [1, 2], [1, 2, 2], [2], [2, 2]]`. O(n · 2ⁿ) time, O(n) space besides the result.

**Solution:**

```js
function subsetsWithDup(nums) {
  nums.sort((a, b) => a - b);                  // equal values become neighbours
  const res = [];
  const path = [];
  function bt(start) {
    res.push(path.slice());                    // COPY the path
    for (let i = start; i < nums.length; i++) {
      if (i > start && nums[i] === nums[i - 1]) continue;   // already tried at this position
      path.push(nums[i]);                      // choose
      bt(i + 1);                               // explore
      path.pop();                              // un-choose
    }
  }
  bt(0);
  return res;
}
```
```python
def subsetsWithDup(nums):
    nums.sort()                                # equal values become neighbours
    res = []
    path = []

    def bt(start):
        res.append(path.copy())                # COPY the path
        for i in range(start, len(nums)):
            if i > start and nums[i] == nums[i - 1]:
                continue                       # already tried at this position
            path.append(nums[i])               # choose
            bt(i + 1)                          # explore
            path.pop()                         # un-choose

    bt(0)
    return res
```

</details>

<!-- solved:end -->

## 21. Trie (prefix tree)
**Triggers:** "prefix", "starts with", autocomplete / search suggestions (Amazon 1268), word dictionary, many string lookups sharing prefixes.

**Worked example: [208. Implement Trie](https://leetcode.com/problems/implement-trie-prefix-tree/)**. Insert `["car", "cat", "cart", "dog"]`.

**Key idea:** words that share a prefix share a path, so a prefix check costs O(length of the prefix), no matter how many words are stored. Mark where a word ENDS, because `car` being stored doesn't mean `ca` is a word:

```
(root)
├─ c
│  └─ a
│     ├─ r  (end of word)
│     │  └─ t  (end of word)
│     └─ t  (end of word)
└─ d
   └─ o
      └─ g  (end of word)
```

| call | result |
|---|---|
| search("car") | true |
| search("ca") | false |
| search("cart") | true |
| search("do") | false |
| startsWith("ca") | true |
| startsWith("do") | true |
| startsWith("x") | false |

`search` needs the end marker; `startsWith` only needs the path to exist.

**Same pattern, different costume** (say the pattern before reading further):
- "Autocomplete: suggest up to 3 products for each typed prefix" → trie, or sort + binary search ([1268](#lc-1268)).
- "Find all dictionary words on a letter board" → trie + grid backtracking ([212](#lc-212)).
- "Add words, then search with `.` wildcards" → trie + DFS at each `.` ([211](#lc-211)).

**Template:**
```js
class Trie {
  constructor() {
    this.root = {};                     // each node: { char: childNode, end: true }
  }
  insert(word) {
    let node = this.root;
    for (const ch of word) {
      if (node[ch] === undefined) {
        node[ch] = {};                  // create the missing child
      }
      node = node[ch];
    }
    node.end = true;
  }
  _walk(s) {                            // the node at the end of s, or null
    let node = this.root;
    for (const ch of s) {
      if (node[ch] === undefined) return null;
      node = node[ch];
    }
    return node;
  }
  search(word) {
    const node = this._walk(word);
    if (node === null) return false;
    return node.end === true;           // the path exists AND a word ends here
  }
  startsWith(prefix) {
    return this._walk(prefix) !== null;
  }
}
```
```python
class Trie:
    def __init__(self):
        self.root = {}                       # each node: { char: childNode, "$": True }

    def insert(self, word):
        node = self.root
        for ch in word:
            if ch not in node:
                node[ch] = {}                # create the missing child
            node = node[ch]
        node["$"] = True                     # end marker ("$" is never a letter)

    def _walk(self, s):                      # the node at the end of s, or None
        node = self.root
        for ch in s:
            if ch not in node:
                return None
            node = node[ch]
        return node

    def search(self, word):
        node = self._walk(word)
        if node is None:
            return False
        return "$" in node                   # the path exists AND a word ends here

    def startsWith(self, prefix):
        return self._walk(prefix) is not None
```
**Traps:** a word key like `"end"` collides with the `end` flag if you use plain objects and the alphabet isn't just
single letters. Use `Map` children or a `Symbol` for the flag if keys can be words. Single characters are safe.

<!-- solved:begin -->
### Solved problems for this pattern
Try each one before opening it. Inside: the input, the key idea, a step-by-step trace from running the code, and the solution.

<details id="lc-208">
<summary><b>208. Implement Trie (Prefix Tree)</b> (Medium)</summary>

**[208. Implement Trie (Prefix Tree)](https://leetcode.com/problems/implement-trie-prefix-tree/)** (Medium). This is the worked example at the top of this section, so the step-by-step trace is up there. Full solution:

```js
class Trie {
  constructor() {
    this.root = {};                            // each node: { char: child, end: true }
  }
  insert(word) {
    let node = this.root;
    for (const ch of word) {
      if (!(ch in node)) {
        node[ch] = {};
      }
      node = node[ch];
    }
    node.end = true;
  }
  _walk(s) {
    let node = this.root;
    for (const ch of s) {
      if (!(ch in node)) return null;
      node = node[ch];
    }
    return node;
  }
  search(word) {
    const node = this._walk(word);
    return node !== null && node.end === true;
  }
  startsWith(prefix) {
    return this._walk(prefix) !== null;
  }
}
```
```python
class Trie:
    def __init__(self):
        self.root = {}                         # each node: {char: child, "$": True at a word end}

    def insert(self, word):
        node = self.root
        for ch in word:
            if ch not in node:
                node[ch] = {}
            node = node[ch]
        node["$"] = True                       # end marker ("$" is never a letter)

    def _walk(self, s):
        node = self.root
        for ch in s:
            if ch not in node:
                return None
            node = node[ch]
        return node

    def search(self, word):
        node = self._walk(word)
        return node is not None and "$" in node

    def startsWith(self, prefix):
        return self._walk(prefix) is not None
```

</details>

<details id="lc-211">
<summary><b>211. Design Add and Search Words Data Structure</b> (Medium, extra practice)</summary>

**[211. Design Add and Search Words Data Structure](https://leetcode.com/problems/design-add-and-search-words-data-structure/)** (Medium, extra practice). Calls: `addWord("bad")`, `addWord("dad")`, `addWord("mad")`, then `search` for `"pad"`, `"bad"`, `".ad"`, `"b.."` and `".."`.

Checking every stored word against the pattern is O(total letters) per search. **Key idea:** store the words in a trie. A normal letter follows one child; a `.` tries every child (DFS), and only the end marker at the last position counts as a match.

| call | returns | dfs calls | letters under root |
|---|---|---|---|
| addWord("bad") | - | - | `["b"]` |
| addWord("dad") | - | - | `["b", "d"]` |
| addWord("mad") | - | - | `["b", "d", "m"]` |
| search("pad") | `false` | 1 | `["b", "d", "m"]` |
| search("bad") | `true` | 4 | `["b", "d", "m"]` |
| search(".ad") | `true` | 4 | `["b", "d", "m"]` |
| search("b..") | `true` | 4 | `["b", "d", "m"]` |
| search("..") | `false` | 7 | `["b", "d", "m"]` |

`addWord` is O(L). A search without dots is O(L); each `.` branches into every child, so the worst case is O(26^dots · L). `search("..")` reaches depth 2 but no word ends there.

**Solution:**

```js
class WordDictionary {
  constructor() {
    this.root = {};
  }
  addWord(word) {
    let node = this.root;
    for (const ch of word) {
      if (!(ch in node)) {
        node[ch] = {};
      }
      node = node[ch];
    }
    node.end = true;                           // end of a word
  }
  search(word) {
    function dfs(i, node) {
      if (i === word.length) return node.end === true;
      const ch = word[i];
      if (ch === '.') {                        // wildcard: try every child
        for (const key in node) {
          if (key !== 'end' && dfs(i + 1, node[key])) return true;
        }
        return false;
      }
      if (!(ch in node)) return false;
      return dfs(i + 1, node[ch]);
    }
    return dfs(0, this.root);
  }
}
```
```python
class WordDictionary:
    def __init__(self):
        self.root = {}

    def addWord(self, word):
        node = self.root
        for ch in word:
            if ch not in node:
                node[ch] = {}
            node = node[ch]
        node["$"] = True                       # end of a word

    def search(self, word):
        def dfs(i, node):
            if i == len(word):
                return "$" in node
            ch = word[i]
            if ch == ".":                      # wildcard: try every child
                for key in node:
                    if key != "$" and dfs(i + 1, node[key]):
                        return True
                return False
            if ch not in node:
                return False
            return dfs(i + 1, node[ch])
        return dfs(0, self.root)
```

</details>

<details id="lc-212">
<summary><b>212. Word Search II</b> (Hard, extra practice)</summary>

**[212. Word Search II](https://leetcode.com/problems/word-search-ii/)** (Hard, extra practice). `words = ["oath", "pea", "eat", "rain"]` on this board:

```
o a a n
e t a e
i h k r
i f l v
```

Running Word Search (79) once per word repeats the same grid walks for every word. **Key idea:** put all the words in a trie and do ONE backtracking walk per cell, stepping only onto letters that continue some word. The walk is the Word Search (79) DFS with one change: instead of "does this cell match `word[i]`?" it asks "is this letter a child of my trie node?". Remove a word from the trie once found, and prune branches that become empty.

| start cell | letter | cells visited | words found | first letters left in trie |
|---|---|---|---|---|
| (0, 0) | `"o"` | 4 | `["oath"]` | `["e", "p", "r"]` |
| (1, 0) | `"e"` | 1 | - | `["e", "p", "r"]` |
| (1, 3) | `"e"` | 3 | `["eat"]` | `["p", "r"]` |
| (2, 3) | `"r"` | 1 | - | `["p", "r"]` |

Answer `["oath", "eat"]` (any order). DFS is called from all 16 cells, but only these 4 get past the "letter in trie" guard, because the walk only steps onto letters that continue some word. Found words are removed and empty branches pruned, so `o` and `e` drop out of the trie.

**Solution:**

```js
function findWords(board, words) {
  const root = {};                             // build the trie, same insert as 208
  for (const word of words) {
    let node = root;
    for (const ch of word) {
      if (!(ch in node)) {
        node[ch] = {};
      }
      node = node[ch];
    }
    node['$'] = word;                          // store the whole word at its end node
  }
  const rows = board.length;
  const cols = board[0].length;
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];   // down, up, right, left
  const found = [];

  function dfs(r, c, parent) {
    if (r < 0 || c < 0 || r >= rows || c >= cols) return;   // off the board
    const ch = board[r][c];
    if (!(ch in parent)) return;               // no word continues with this letter (or "#" = already in the path)
    const node = parent[ch];
    if ('$' in node) {                         // a word ends here: report it once
      found.push(node['$']);
      delete node['$'];
    }
    board[r][c] = '#';                         // mark: in the current path
    for (const d of dirs) {
      dfs(r + d[0], c + d[1], node);
    }
    board[r][c] = ch;                          // un-mark
    if (Object.keys(node).length === 0) {
      delete parent[ch];                       // prune a branch with no words left
    }
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      dfs(r, c, root);
    }
  }
  return found;
}
```
```python
def findWords(board, words):
    root = {}                                  # build the trie, same insert as 208
    for word in words:
        node = root
        for ch in word:
            if ch not in node:
                node[ch] = {}
            node = node[ch]
        node["$"] = word                       # store the whole word at its end node
    rows = len(board)
    cols = len(board[0])
    dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]]  # down, up, right, left
    found = []

    def dfs(r, c, parent):
        if r < 0 or c < 0 or r >= rows or c >= cols:
            return                             # off the board
        ch = board[r][c]
        if ch not in parent:
            return                             # no word continues with this letter (or "#" = already in the path)
        node = parent[ch]
        if "$" in node:                        # a word ends here: report it once
            found.append(node.pop("$"))
        board[r][c] = "#"                      # mark: in the current path
        for d in dirs:
            dfs(r + d[0], c + d[1], node)
        board[r][c] = ch                       # un-mark
        if len(node) == 0:
            parent.pop(ch)                     # prune a branch with no words left

    for r in range(rows):
        for c in range(cols):
            dfs(r, c, root)
    return found
```

</details>

<details id="lc-1268">
<summary><b>1268. Search Suggestions System</b> (Medium, extra practice)</summary>

**[1268. Search Suggestions System](https://leetcode.com/problems/search-suggestions-system/)** (Medium, extra practice). `products = ["bags", "baggage", "banner", "box", "cloths"]`, `searchWord = "bags"`.

Filtering every product for every typed letter is O(n · L) string checks per letter. **Key idea:** sort the products, then insert them into a trie (the template's `insert`), and let every node keep a `top3` list of the first 3 words that pass through it. Because the words arrive in sorted order, those first 3 are exactly the answer for that prefix. Typing is then just walking one node per letter and reading its `top3`. (Sort + binary search on the prefix also works.)

| prefix | node exists? | node.top3 (the answer) |
|---|---|---|
| `"b"` | yes | `["baggage", "bags", "banner"]` |
| `"ba"` | yes | `["baggage", "bags", "banner"]` |
| `"bag"` | yes | `["baggage", "bags"]` |
| `"bags"` | yes | `["bags"]` |

Sorted products: `["baggage", "bags", "banner", "box", "cloths"]`. O(n log n) to sort plus O(total letters) to build the trie, then O(1) per typed letter. `box` never reaches the `ba` node, so it is never suggested. If a prefix leaves the trie (e.g. typing `"bx"`), the walk falls into `deadEnd`, whose `top3` is empty and which has no children, so every later letter also gets `[]` with no extra `if`.

**Solution:**

```js
function suggestedProducts(products, searchWord) {
  products.sort();                             // sorted, so the first 3 words to reach a node are its best 3
  const root = {};
  for (const product of products) {
    let node = root;
    for (const ch of product) {
      if (!(ch in node)) {
        node[ch] = { top3: [] };
      }
      node = node[ch];
      if (node.top3.length < 3) {
        node.top3.push(product);               // every word passing this node starts with its prefix
      }
    }
  }

  const deadEnd = { top3: [] };                // no product has this prefix, so no longer prefix matches either
  const result = [];
  let node = root;
  for (const ch of searchWord) {
    node = node[ch] || deadEnd;
    result.push(node.top3);
  }
  return result;
}
```
```python
def suggestedProducts(products, searchWord):
    products.sort()                            # sorted, so the first 3 words to reach a node are its best 3
    root = {}
    for product in products:
        node = root
        for ch in product:
            if ch not in node:
                node[ch] = {"top3": []}
            node = node[ch]
            if len(node["top3"]) < 3:
                node["top3"].append(product)   # every word passing this node starts with its prefix

    deadEnd = {"top3": []}                     # no product has this prefix, so no longer prefix matches either
    result = []
    node = root
    for ch in searchWord:
        node = node.get(ch, deadEnd)
        result.append(node["top3"])
    return result
```

</details>
<!-- solved:end -->

## 22. Greedy (sort, then take the best option each step)
**Triggers:** "minimum number of …", "maximum you can …", scheduling, "rearrange so no two adjacent…". This is the shape
of the **2026 Amazon OA story problems** (sort + greedy + heap, tie-break rules hidden in the text).

**Worked example: [767. Reorganize String](https://leetcode.com/problems/reorganize-string/)**. `s = "aaabbc"`.

**Key idea:** at every step, place the most frequent character that isn't the one you just placed. A max-heap gives the most frequent; the character you just used sits out (`held`) for exactly one turn.

| place | output | released back to heap | held (sits out one turn) | heap after |
|---|---|---|---|---|
| a | a | - | a ×2 | b×2, c×1 |
| b | ab | a | b ×1 | a×2, c×1 |
| a | aba | b | a ×1 | b×1, c×1 |
| b | abab | a | - | a×1, c×1 |
| a | ababa | - | - | c×1 |
| c | ababac | - | - |  |

Answer `"ababac"`. If something is still held when the heap is empty (`"aaab"`), it's impossible: return `""`.

**Same pattern, different costume** (say the pattern before reading further):
- "Max profit buying and selling a stock once" → track the lowest price so far ([121](#lc-121)).
- "Can you reach the last index?" → track the furthest reachable index ([55](#lc-55)).
- "Fewest intervals to remove so none overlap" → sort by end, keep the earliest-ending ([435](#lc-435)).
- Amazon 2026 story problems: "run all these tasks, with a cooldown, in the least time" → greedy, often with a heap ([621](#lc-621)-style).

**The recipe:**
1. Find the order that makes a local choice safe: sort by end time, by value, by deadline, or take the largest from a heap.
2. Make the choice; never revisit it.
3. **Try to break it** with tiny cases before coding. One failure kills the rule (find another, or use DP). Passing examples prove nothing.
4. **Say why it is safe**, one of two ways. **Never behind:** after every step, your choices have done at least as well as any
   other way could (55: nothing reaches further). **Swap it in:** take a best answer that chose differently, swap your choice
   in, and show it gets no worse (435: the interval that ends first leaves the most room).

**Template:**
```js
// Reorganize String (767): always place the most frequent char that isn't the last one placed
const cnt = new Map();
for (const c of s) {
  if (cnt.has(c)) {
    cnt.set(c, cnt.get(c) + 1);
  } else {
    cnt.set(c, 1);
  }
}
const h = new Heap((a, b) => b[0] - a[0]);          // max-heap of [count, char]
for (const c of cnt.keys()) {
  h.push([cnt.get(c), c]);
}
let out = '';
let held = null;                                    // held = char we just used, waiting one turn
while (h.size() > 0) {
  const top = h.pop();
  const n = top[0];
  const c = top[1];
  out += c;
  if (held !== null) {
    h.push(held);                                   // its turn is over: back in the heap
  }
  if (n - 1 > 0) {
    held = [n - 1, c];
  } else {
    held = null;
  }
}
if (held !== null) {
  return '';                                        // something left over -> impossible
}
return out;
```
```python
cnt = {}
for c in s:
    cnt[c] = cnt.get(c, 0) + 1
h = []                                       # max-heap via negative counts: (-count, char)
for c in cnt:
    heapq.heappush(h, (-cnt[c], c))
out = []
held = None                                  # held = char we just used, waiting one turn
while len(h) > 0:
    top = heapq.heappop(h)
    n = -top[0]                              # flip back to a positive count
    c = top[1]
    out.append(c)
    if held is not None:
        heapq.heappush(h, held)              # its turn is over: back in the heap
    if n - 1 > 0:
        held = (-(n - 1), c)
    else:
        held = None
if held is not None:
    return ""                                # something left over -> impossible
return "".join(out)
# tie-breaks go in the sort key: items.sort(key=lambda x: (-x.score, x.id))
```
**Traps:** story problems hide tie-breaks ("if equal, pick the smaller id"). Write each rule as a comment before coding,
and put every tie-break into the comparator:
```js
items.sort((a, b) => {
  if (a.score !== b.score) {
    return b.score - a.score;     // higher score first
  }
  return a.id - b.id;             // tie: smaller id first
});
```

<!-- solved:begin -->
### Solved problems for this pattern
Try each one before opening it. Inside: the input, the key idea, a step-by-step trace from running the code, and the solution.

<details id="lc-121">
<summary><b>121. Best Time to Buy and Sell Stock</b> (Easy)</summary>

**[121. Best Time to Buy and Sell Stock](https://leetcode.com/problems/best-time-to-buy-and-sell-stock/)** (Easy). `prices = [7, 1, 5, 3, 6, 4]`.

Trying every buy day with every later sell day is O(n²). **Key idea:** the best sale today uses the lowest price seen so far as the buy. Track that minimum in one pass and keep the best `price - lowest`.

| day | price | lowest so far | profit if sold today | best |
|---|---|---|---|---|
| 0 | 7 | 7 | 0 | 0 |
| 1 | 1 | 1 | 0 | 0 |
| 2 | 5 | 1 | 4 | 4 |
| 3 | 3 | 1 | 2 | 4 |
| 4 | 6 | 1 | 5 | 5 |
| 5 | 4 | 1 | 3 | 5 |

Answer `5` (buy at 1, sell at 6). O(n) time, O(1) space.

**Solution:**

```js
function maxProfit(prices) {
  let lowest = Infinity;
  let best = 0;
  for (const price of prices) {
    lowest = Math.min(lowest, price);          // cheapest buy so far
    best = Math.max(best, price - lowest);     // sell today
  }
  return best;
}
```
```python
def maxProfit(prices):
    lowest = float("inf")
    best = 0
    for price in prices:
        lowest = min(lowest, price)            # cheapest buy so far
        best = max(best, price - lowest)       # sell today
    return best
```

</details>

<details id="lc-55">
<summary><b>55. Jump Game</b> (Medium, extra practice)</summary>

**[55. Jump Game](https://leetcode.com/problems/jump-game/)** (Medium, extra practice). `nums = [3, 2, 1, 0, 4]`.

Trying every jump length from every index is exponential, or O(n²) with DP. **Key idea:** you never need the exact path, only the furthest index you can reach. Walk left to right extending it with `i + nums[i]`; if you ever stand on an index beyond it, you're stuck.

| i | nums[i] | step | furthest reachable |
|---|---|---|---|
| 0 | 3 | reach = max(0, 0 + 3) | 3 |
| 1 | 2 | reach = max(3, 1 + 2) | 3 |
| 2 | 1 | reach = max(3, 2 + 1) | 3 |
| 3 | 0 | reach = max(3, 3 + 0) | 3 |
| 4 | 4 | 4 > reach 3: can't get here | 3 |

Answer `false`. Every path runs into the `0` at index 3. O(n) time, O(1) space.

**Solution:**

```js
function canJump(nums) {
  let reach = 0;                               // furthest index reachable so far
  for (let i = 0; i < nums.length; i++) {
    if (i > reach) return false;               // can't even get to i
    reach = Math.max(reach, i + nums[i]);
  }
  return true;
}
```
```python
def canJump(nums):
    reach = 0                                  # furthest index reachable so far
    for i in range(len(nums)):
        if i > reach:                          # can't even get to i
            return False
        reach = max(reach, i + nums[i])
    return True
```

</details>

<details id="lc-767">
<summary><b>767. Reorganize String</b> (Medium)</summary>

**[767. Reorganize String](https://leetcode.com/problems/reorganize-string/)** (Medium).

**Key idea:** If any character appears more than `ceil(n / 2)` times, return `""`. Otherwise fill even indices `0, 2, 4...` starting with the most frequent character, then wrap to odd indices `1, 3, 5...` — guaranteed no adjacent duplicates.

**Complexity:** O(n) time (fixed 26-char alphabet), O(n) space.

```js
function reorganizeString(s) {
  const counts = new Map();
  let maxCh = '', maxCnt = 0;
  for (const ch of s) {
    const c = (counts.get(ch) || 0) + 1;
    counts.set(ch, c);
    if (c > maxCnt) { maxCnt = c; maxCh = ch; }
  }
  if (maxCnt > Math.ceil(s.length / 2)) return '';
  const res = new Array(s.length);
  let idx = 0;
  const place = (ch, cnt) => {
    for (let k = 0; k < cnt; k++) {
      if (idx >= s.length) idx = 1;
      res[idx] = ch;
      idx += 2;
    }
  };
  place(maxCh, maxCnt);
  counts.delete(maxCh);
  for (const [ch, cnt] of counts) place(ch, cnt);
  return res.join('');
}
```
```python
from collections import Counter

def reorganizeString(s: str) -> str:
    counts = Counter(s)
    max_ch, max_cnt = counts.most_common(1)[0]
    if max_cnt > (len(s) + 1) // 2:
        return ""
    res = [""] * len(s)
    idx = 0
    for ch, cnt in [(max_ch, max_cnt)] + [(k, v) for k, v in counts.items() if k != max_ch]:
        for _ in range(cnt):
            if idx >= len(s):
                idx = 1
            res[idx] = ch
            idx += 2
    return "".join(res)
```
</details>

<details id="lc-763">
<summary><b>763. Partition Labels</b> (Medium)</summary>

**[763. Partition Labels](https://leetcode.com/problems/partition-labels/)** (Medium).

**Key idea:** Record the last index of each character. Sweep left to right, extending `end = max(end, last[s[i]])`. Whenever `i === end`, close the current partition and start the next.

**Complexity:** O(n) time, O(1) space (26 chars).

```js
function partitionLabels(s) {
  const last = new Map();
  for (let i = 0; i < s.length; i++) last.set(s[i], i);
  const res = [];
  let start = 0, end = 0;
  for (let i = 0; i < s.length; i++) {
    end = Math.max(end, last.get(s[i]));
    if (i === end) { res.push(end - start + 1); start = i + 1; }
  }
  return res;
}
```
```python
def partitionLabels(s: str) -> list[int]:
    last = {ch: i for i, ch in enumerate(s)}
    res, start, end = [], 0, 0
    for i, ch in enumerate(s):
        end = max(end, last[ch])
        if i == end:
            res.append(end - start + 1)
            start = i + 1
    return res
```
</details>

<details id="lc-846">
<summary><b>846. Hand of Straights</b> (Medium)</summary>

**[846. Hand of Straights](https://leetcode.com/problems/hand-of-straights/)** (Medium).

**Key idea:** Count card frequencies and sort unique keys. For the smallest remaining card `x` with count `c > 0`, it MUST start `c` consecutive straights `x .. x + groupSize - 1`; subtract `c` from each or return `false`.

**Complexity:** O(n log n) time, O(n) space.

```js
function isNStraightHand(hand, groupSize) {
  if (hand.length % groupSize !== 0) return false;
  const count = new Map();
  for (const x of hand) count.set(x, (count.get(x) || 0) + 1);
  const keys = [...count.keys()].sort((a, b) => a - b);
  for (const x of keys) {
    const c = count.get(x);
    if (c === 0) continue;
    for (let k = 0; k < groupSize; k++) {
      const next = count.get(x + k) || 0;
      if (next < c) return false;
      count.set(x + k, next - c);
    }
  }
  return true;
}
```
```python
from collections import Counter

def isNStraightHand(hand: list[int], groupSize: int) -> bool:
    if len(hand) % groupSize != 0:
        return False
    count = Counter(hand)
    for x in sorted(count):
        c = count[x]
        if c == 0:
            continue
        for k in range(groupSize):
            if count[x + k] < c:
                return False
            count[x + k] -= c
    return True
```
</details>


<details id="lc-134">
<summary><b>134. Gas Station</b> (Medium)</summary>

**[134. Gas Station](https://leetcode.com/problems/gas-station/)** (Medium).

**Key idea:** If `sum(gas) < sum(cost)`, no circuit is possible. Otherwise a unique solution exists: sweep stations accumulating `tank += gas[i] - cost[i]`; whenever `tank < 0`, no station from `start..i` can work, so reset `start = i + 1` and `tank = 0`.

**Complexity:** O(n) time, O(1) space.

```js
function canCompleteCircuit(gas, cost) {
  let total = 0, tank = 0, start = 0;
  for (let i = 0; i < gas.length; i++) {
    const diff = gas[i] - cost[i];
    total += diff;
    tank += diff;
    if (tank < 0) { start = i + 1; tank = 0; }
  }
  return total >= 0 ? start : -1;
}
```
```python
def canCompleteCircuit(gas: list[int], cost: list[int]) -> int:
    total = tank = start = 0
    for i, (g, c) in enumerate(zip(gas, cost)):
        diff = g - c
        total += diff
        tank += diff
        if tank < 0:
            start = i + 1
            tank = 0
    return start if total >= 0 else -1
```
</details>

<!-- solved:end -->

## 23. Line sweep / difference array
**Triggers:** "how many at the same time", "minimum rooms / platforms / servers", "is capacity ever exceeded",
"add v to every element in a range" many times. **Reported in 2026 OAs** (Amazon, Google, Meta, Uber: "meeting rooms" /
"maximum concurrent processes"); Car Pooling is **Lyft's #8**.

**Worked example: [253. Meeting Rooms II](https://leetcode.com/problems/meeting-rooms-ii/)**. `intervals = [[0, 30], [5, 10], [15, 20], [10, 15]]`. How many rooms are needed? (LC 253 is Premium; the free copy is [NeetCode's Meeting Schedule II](https://neetcode.io/problems/meeting-schedule-ii).)

**Key idea:** turn every interval into two events: `+1` at its start and `-1` at its end. Sort the events by time and walk them with a running count. The largest count is the most meetings happening at once. **Tie rule:** at the same time, process ends before starts, so a meeting ending at 10 frees its room for one starting at 10.

| time | event | rooms in use | max so far |
|---|---|---|---|
| 0 | start +1 | 1 | 1 |
| 5 | start +1 | 2 | 2 |
| 10 | end -1 | 1 | 2 |
| 10 | start +1 | 2 | 2 |
| 15 | end -1 | 1 | 2 |
| 15 | start +1 | 2 | 2 |
| 20 | end -1 | 1 | 2 |
| 30 | end -1 | 0 | 2 |

Answer `2`.

**Same pattern, different costume** (say the pattern before reading further):
- "Car pooling: can the car carry every trip with this capacity?" → `+passengers` at pickup, `-passengers` at drop-off; fail if the count ever exceeds capacity ([1094](#lc-1094), **Lyft #8**).
- "Maximum number of processes running at the same time" → the exact same sweep (reported in 2026 Amazon / Google OAs).
- "Add v to every element in ranges [l, r], then report the array" → difference array: `diff[l] += v; diff[r+1] -= v`, then a prefix sum ([1109](#lc-1109)).
- "Busiest hour of the day from login/logout logs" → sweep over login/logout events.

**Template** (events version, then the difference-array version for small integer coordinates):
```js
function maxOverlap(intervals) {
  const events = [];
  for (const iv of intervals) {
    events.push([iv[0], 1]);                                // start: +1
    events.push([iv[1], -1]);                               // end: -1
  }
  events.sort((a, b) => {
    if (a[0] !== b[0]) {
      return a[0] - b[0];                                   // earlier time first
    }
    return a[1] - b[1];                                     // same time: end (-1) before start (+1)
  });
  let cur = 0;
  let best = 0;
  for (const ev of events) {
    cur += ev[1];
    best = Math.max(best, cur);
  }
  return best;
}

function carPooling(trips, capacity) {
  const diff = new Array(1002).fill(0);                     // size from the constraints (to <= 1000)
  for (const trip of trips) {
    const p = trip[0];
    const from = trip[1];
    const to = trip[2];
    diff[from] += p;
    diff[to] -= p;                                          // drop-off at `to`: seat free at `to`
  }
  let cur = 0;
  for (const d of diff) {
    cur += d;
    if (cur > capacity) return false;
  }
  return true;
}
```
```python
def max_overlap(intervals):
    events = []
    for iv in intervals:
        events.append((iv[0], 1))              # start: +1
        events.append((iv[1], -1))             # end: -1
    events.sort()                              # by time; same time: -1 sorts before +1
    cur = 0
    best = 0
    for ev in events:
        cur += ev[1]
        best = max(best, cur)
    return best


def car_pooling(trips, capacity):
    diff = [0] * 1002                          # size from the constraints (to <= 1000)
    for trip in trips:
        p = trip[0]
        frm = trip[1]
        to = trip[2]
        diff[frm] += p
        diff[to] -= p                          # seat is free again AT the drop-off point
    cur = 0
    for d in diff:
        cur += d
        if cur > capacity:
            return False
    return True
```
**Traps:** the tie rule. Decide whether an interval ending at t and one starting at t overlap (usually NOT: process
ends first). Sorting pairs `[time, delta]` with `-1 < +1` does this for you. The heap version of Meeting Rooms II (sort by
start, min-heap of end times) is also fine: say both, code the one you trust.

<!-- solved:begin -->
### Solved problems for this pattern
Try each one before opening it. Inside: the input, the key idea, a step-by-step trace from running the code, and the solution.

<details id="lc-1094">
<summary><b>1094. Car Pooling</b> (Medium)</summary>

**[1094. Car Pooling](https://leetcode.com/problems/car-pooling/)** (Medium). `trips = [[2, 1, 5], [3, 3, 7], [2, 5, 8]]` (passengers, from, to), `capacity = 5`.

Adding every trip's passengers to every stop it covers is O(trips · stops). **Key idea:** a difference array. Record `+passengers` at the pickup and `-passengers` at the drop-off, then one running sum (`inCar`) gives the load at every stop. The drop-off goes AT `to`, because those seats are free again there.

| stop | diff[stop] (on - off) | inCar | check |
|---|---|---|---|
| 1 | +2 | 2 | ok |
| 3 | +3 | 5 | ok |
| 5 | 0 (2 off, 2 on) | 5 | ok |
| 7 | -3 | 2 | ok |
| 8 | -2 | 0 | ok |

Answer `true`. At stop 5 the drop-off and the pickup cancel out in `diff`, so the load stays at 5. O(n + S) for S stops, O(S) space.

**Solution:**

```js
function carPooling(trips, capacity) {
  const diff = new Array(1001).fill(0);        // stops 0..1000 (from the constraints)
  for (const [passengers, pickup, dropoff] of trips) {
    diff[pickup] += passengers;                // they get on here
    diff[dropoff] -= passengers;               // seats are free again AT the drop-off
  }
  let inCar = 0;
  for (const change of diff) {
    inCar += change;                           // running sum = passengers in the car right now
    if (inCar > capacity) return false;
  }
  return true;
}
```
```python
def carPooling(trips, capacity):
    diff = [0] * 1001                          # stops 0..1000 (from the constraints)
    for passengers, pickup, dropoff in trips:
        diff[pickup] += passengers             # they get on here
        diff[dropoff] -= passengers            # seats are free again AT the drop-off
    inCar = 0
    for change in diff:
        inCar += change                        # running sum = passengers in the car right now
        if inCar > capacity:
            return False
    return True
```

</details>

<details id="lc-253">
<summary><b>253. Meeting Rooms II</b> (Medium, Premium on LeetCode)</summary>

**[253. Meeting Rooms II](https://leetcode.com/problems/meeting-rooms-ii/)** (Medium, Premium on LeetCode). This is the worked example at the top of this section, so the step-by-step trace is up there. Full solution:

```js
function minMeetingRooms(intervals) {
  const events = [];
  for (const [start, end] of intervals) {
    events.push([start, 1]);                   // a meeting starts: +1 room
    events.push([end, -1]);                    // a meeting ends:   -1 room
  }
  events.sort((a, b) => {
    if (a[0] !== b[0]) {
      return a[0] - b[0];                      // earlier time first
    }
    return a[1] - b[1];                        // same time: end (-1) before start (+1)
  });
  let rooms = 0;
  let maxRooms = 0;
  for (const [time, change] of events) {
    rooms += change;
    maxRooms = Math.max(maxRooms, rooms);
  }
  return maxRooms;
}
```
```python
def minMeetingRooms(intervals):
    events = []
    for start, end in intervals:
        events.append((start, 1))              # a meeting starts: +1 room
        events.append((end, -1))               # a meeting ends:   -1 room
    events.sort()                              # by time; same time: end (-1) sorts before start (+1)
    rooms = 0
    maxRooms = 0
    for time, change in events:
        rooms += change
        maxRooms = max(maxRooms, rooms)
    return maxRooms
```

</details>

<details id="lc-1109">
<summary><b>1109. Corporate Flight Bookings</b> (Medium, extra practice)</summary>

**[1109. Corporate Flight Bookings](https://leetcode.com/problems/corporate-flight-bookings/)** (Medium, extra practice). `bookings = [[1, 2, 10], [2, 3, 20], [2, 5, 25]]` (first, last, seats), `n = 5`.

Adding seats to every flight in every booking's range is O(n · b). **Key idea:** a difference array. Each booking touches only two cells: `+seats` at `first` and `-seats` at `last + 1` (just after the range). A running sum over `diff` then gives each flight's total.

| step | action | diff | totals so far |
|---|---|---|---|
| book `[1, 2, 10]` | diff[1] += 10, diff[3] -= 10 | `[0, 10, 0, -10, 0, 0, 0]` | - |
| book `[2, 3, 20]` | diff[2] += 20, diff[4] -= 20 | `[0, 10, 20, -10, -20, 0, 0]` | - |
| book `[2, 5, 25]` | diff[2] += 25, diff[6] -= 25 | `[0, 10, 45, -10, -20, 0, -25]` | - |
| flight 1 | running += diff[1] (10) | `[0, 10, 45, -10, -20, 0, -25]` | `[10]` |
| flight 2 | running += diff[2] (45) | `[0, 10, 45, -10, -20, 0, -25]` | `[10, 55]` |
| flight 3 | running += diff[3] (-10) | `[0, 10, 45, -10, -20, 0, -25]` | `[10, 55, 45]` |
| flight 4 | running += diff[4] (-20) | `[0, 10, 45, -10, -20, 0, -25]` | `[10, 55, 45, 25]` |
| flight 5 | running += diff[5] (0) | `[0, 10, 45, -10, -20, 0, -25]` | `[10, 55, 45, 25, 25]` |

Answer `[10, 55, 45, 25, 25]`. O(n + b) for b bookings instead of O(n · b). `diff` has `n + 2` cells so the 1-indexed flight numbers are the indices directly: no `- 1` shifting, just the textbook rule `diff[first] += v; diff[last + 1] -= v`. Cell 0 is unused; cell `n + 1` catches ranges that end at flight `n`.

**Solution:**

```js
function corpFlightBookings(bookings, n) {
  const diff = new Array(n + 2).fill(0);       // flights 1..n, plus a spare cell after flight n
  for (const [first, last, seats] of bookings) {
    diff[first] += seats;                      // start adding at flight `first`
    diff[last + 1] -= seats;                   // stop adding after flight `last`
  }
  const totals = [];
  let running = 0;
  for (let flight = 1; flight <= n; flight++) {
    running += diff[flight];                   // running sum = seats on this flight
    totals.push(running);
  }
  return totals;
}
```
```python
def corpFlightBookings(bookings, n):
    diff = [0] * (n + 2)                       # flights 1..n, plus a spare cell after flight n
    for first, last, seats in bookings:
        diff[first] += seats                   # start adding at flight `first`
        diff[last + 1] -= seats                # stop adding after flight `last`
    totals = []
    running = 0
    for flight in range(1, n + 1):
        running += diff[flight]                # running sum = seats on this flight
        totals.append(running)
    return totals
```

</details>
<!-- solved:end -->

## 24. Bit tricks (XOR and n & (n - 1))
**Triggers:** "every element appears twice except one", "missing number", "power of two", "count the 1 bits",
"O(1) extra memory". Small topic: learn the four tricks below and stop. Meta's list has Single Number at #8.

**Worked example: [136. Single Number](https://leetcode.com/problems/single-number/)**. `nums = [4, 1, 2, 1, 2]`: every number appears twice except one.

**Key idea:** XOR cancels pairs (`a ^ a = 0`, `a ^ 0 = a`) and the order doesn't matter. XOR everything and the pairs vanish. O(n) time, O(1) memory, which a hashmap can't match.

| x | x in binary | running XOR (binary) | running XOR |
|---|---|---|---|
| 4 | 100 | 100 | 4 |
| 1 | 001 | 101 | 5 |
| 2 | 010 | 111 | 7 |
| 1 | 001 | 110 | 6 |
| 2 | 010 | 100 | 4 |

Answer `4`.

**Same pattern, different costume** (say the pattern before reading further):
- "Find the missing number in 0..n" → XOR all indexes and values, or `n(n+1)/2 - sum` ([268](#lc-268)).
- "Count the 1 bits" → `n & (n - 1)` clears the lowest 1 bit; count how many times until 0 ([191](#lc-191)).
- "Is n a power of two?" → `n > 0 and n & (n - 1) == 0` ([231](#lc-231)).
- "Generate every subset of a small set" → loop `mask` from 0 to 2ⁿ - 1; bit i says whether item i is in ([78](#lc-78)).

**Template:**
```js
function singleNumber(nums) {
  let x = 0;
  for (const v of nums) {
    x ^= v;                              // pairs cancel out: a ^ a = 0
  }
  return x;
}

function countBits(n) {
  let c = 0;
  while (n !== 0) {
    n &= n - 1;                          // clears the lowest 1 bit
    c++;
  }
  return c;
}

function isPowerOfTwo(n) {
  return n > 0 && (n & (n - 1)) === 0;   // exactly one 1 bit
}
```
```python
def single_number(nums):
    x = 0
    for v in nums:
        x ^= v                                 # pairs cancel out: a ^ a = 0
    return x


def count_bits(n):
    c = 0
    while n != 0:
        n &= n - 1                             # clears the lowest 1 bit
        c += 1
    return c


def is_power_of_two(n):
    return n > 0 and (n & (n - 1)) == 0      # exactly one 1 bit
```
**Traps:** JS bit operators work on **32-bit signed** integers: `(1 << 31)` is negative and `x & y` on numbers above
2³¹ is wrong. Use them only on small ints (or `BigInt`). In JS, `&` binds looser than `===`, so write `(n & (n - 1)) === 0`
with the parentheses. Python ints are unbounded; `~x` is `-x - 1`, not a 32-bit flip.

<!-- solved:begin -->
### Solved problems for this pattern
Try each one before opening it. Inside: the input, the key idea, a step-by-step trace from running the code, and the solution.

<details id="lc-136">
<summary><b>136. Single Number</b> (Easy)</summary>

**[136. Single Number](https://leetcode.com/problems/single-number/)** (Easy). This is the worked example at the top of this section, so the step-by-step trace is up there. Full solution:

```js
function singleNumber(nums) {
  let result = 0;
  for (const num of nums) {
    result ^= num;                             // pairs cancel: a ^ a = 0, a ^ 0 = a
  }
  return result;
}
```
```python
def singleNumber(nums):
    result = 0
    for num in nums:
        result ^= num                          # pairs cancel: a ^ a = 0, a ^ 0 = a
    return result
```

</details>

<details id="lc-268">
<summary><b>268. Missing Number</b> (Easy, extra practice)</summary>

**[268. Missing Number](https://leetcode.com/problems/missing-number/)** (Easy, extra practice). `nums = [4, 2, 0, 1]` (n = 4, so the values should be `0..4`).

Sorting is O(n log n) and a set costs O(n) space. **Key idea:** XOR together every index `0..n` and every value. Each present value cancels against its matching index, so only the missing one is left. Start with `missing = n` because the indexes only go up to `n - 1`.

| i | nums[i] | step | missing (binary) | missing |
|---|---|---|---|---|
| start | - | missing = n = 4 | `100` | 4 |
| 0 | 4 | missing ^= 0 ^ 4 | `000` | 0 |
| 1 | 2 | missing ^= 1 ^ 2 | `011` | 3 |
| 2 | 0 | missing ^= 2 ^ 0 | `001` | 1 |
| 3 | 1 | missing ^= 3 ^ 1 | `011` | 3 |

Answer `3`. Every index `0..n` and every value meets its twin and cancels, except the missing value, which has only its index. O(n) time, O(1) space. (`n(n + 1) / 2 - sum` also works.)

**Solution:**

```js
function missingNumber(nums) {
  let missing = nums.length;                   // index n has no slot, so start with it
  for (let i = 0; i < nums.length; i++) {
    missing ^= i ^ nums[i];                    // index and value cancel when they match
  }
  return missing;
}
```
```python
def missingNumber(nums):
    missing = len(nums)                        # index n has no slot, so start with it
    for i in range(len(nums)):
        missing ^= i ^ nums[i]                 # index and value cancel when they match
    return missing
```

</details>

<details id="lc-191">
<summary><b>191. Number of 1 Bits</b> (Easy, extra practice)</summary>

**[191. Number of 1 Bits](https://leetcode.com/problems/number-of-1-bits/)** (Easy, extra practice). `n = 44` (binary `101100`).

Checking all 32 bits with `n & 1` and a shift works. **Key idea:** `n & (n - 1)` clears the lowest 1 bit, so count how many times you can do it before `n` is 0. The zeros are skipped for free.

| n | n - 1 | n & (n - 1) | count |
|---|---|---|---|
| `101100` (44) | `101011` | `101000` (40) | 1 |
| `101000` (40) | `100111` | `100000` (32) | 2 |
| `100000` (32) | `011111` | `000000` (0) | 3 |

Answer `3`. The loop runs once per 1 bit, not once per bit: O(number of 1 bits), O(1) space.

**Solution:**

```js
function hammingWeight(n) {
  let count = 0;
  while (n !== 0) {
    n &= n - 1;                                // clears the lowest 1 bit (32-bit, may go negative: still fine)
    count++;
  }
  return count;
}
```
```python
def hammingWeight(n):
    count = 0
    while n != 0:
        n &= n - 1                            # clears the lowest 1 bit
        count += 1
    return count
```

</details>

<details id="lc-231">
<summary><b>231. Power of Two</b> (Easy, extra practice)</summary>

**[231. Power of Two](https://leetcode.com/problems/power-of-two/)** (Easy, extra practice). `n = 16`. The trace also runs `n = 12` and `n = 0` for contrast.

Dividing by 2 until you reach 1 is O(log n). **Key idea:** a power of two has exactly one 1 bit, and `n & (n - 1)` clears the lowest 1 bit. So `n` is a power of two when `n > 0` and `n & (n - 1) == 0`. The `n > 0` check is the trap: `0 & (0 - 1)` is 0 too.

| n | n - 1 | n & (n - 1) | n > 0? | result |
|---|---|---|---|---|
| 16 = `10000` | `01111` | `00000` | yes | `true` |
| 12 = `01100` | `01011` | `01000` | yes | `false` |
| 0 = `00000` | `-1` (all 1 bits) | `00000` | no | `false` |

Answer `true` for `16`. A power of two has exactly one 1 bit, and `n & (n - 1)` clears it to 0. `12` keeps a bit, and `0` is rejected by the `n > 0` check. O(1) time and space.

**Solution:**

```js
function isPowerOfTwo(n) {
  return n > 0 && (n & (n - 1)) === 0;        // parentheses needed: === binds tighter than &
}
```
```python
def isPowerOfTwo(n):
    return n > 0 and n & (n - 1) == 0         # exactly one 1 bit
```

</details>
<!-- solved:end -->

## 25. Dynamic programming (2-D: grids and strings)

**Triggers:** "two strings" (longest common subsequence, edit distance, interleaving), "2D grid paths" (unique paths, minimum path sum), or "2-state decision" (index + remaining capacity/state).

**How to build 2-D DP cleanly:**
1. Define `dp[i][j]` in one plain English sentence (e.g., "answer for prefix `s1[0..i-1]` and `s2[0..j-1]`").
2. Set base cases for row `0` and column `0` (empty prefix).
3. Write the transition from `(i-1, j-1)`, `(i-1, j)`, `(i, j-1)`.
4. Mention space optimization (`O(min(m, n))` rolling 1-D row) as the follow-up.

**Template, two strings:**

<!-- code: dp-two-strings -->
```js
// longest common subsequence: dp[i][j] = answer for the first i chars of a and the first j of b
const dp = [];
for (let i = 0; i <= a.length; i++) {
  dp.push(new Array(b.length + 1).fill(0));          // row 0 and column 0: an empty prefix
}
for (let i = 1; i <= a.length; i++) {
  for (let j = 1; j <= b.length; j++) {
    if (a[i - 1] === b[j - 1]) {                     // last chars match: use both
      dp[i][j] = dp[i - 1][j - 1] + 1;
    } else {                                         // drop one of them
      dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
}
return dp[a.length][b.length];
```
```python
# longest common subsequence: dp[i][j] = answer for the first i chars of a and the first j of b
dp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]   # row 0 and column 0: an empty prefix
for i in range(1, len(a) + 1):
    for j in range(1, len(b) + 1):
        if a[i - 1] == b[j - 1]:             # last chars match: use both
            dp[i][j] = dp[i - 1][j - 1] + 1
        else:                                # drop one of them
            dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
return dp[len(a)][len(b)]
```

**Template, grid:**

<!-- code: dp-grid -->
```js
// cheapest path from top left to bottom right, moving right or down
if (grid.length === 0 || grid[0].length === 0) {
  return 0;
}
const dp = grid.map((row) => row.slice());           // dp[r][c] = cheapest cost to reach (r, c)
for (let r = 0; r < dp.length; r++) {
  for (let c = 0; c < dp[0].length; c++) {
    if (r === 0 && c === 0) {
      continue;                                      // the start costs just itself
    }
    const up = r > 0 ? dp[r - 1][c] : Infinity;
    const left = c > 0 ? dp[r][c - 1] : Infinity;
    dp[r][c] += Math.min(up, left);
  }
}
return dp[dp.length - 1][dp[0].length - 1];
```
```python
# cheapest path from top left to bottom right, moving right or down
if not grid or not grid[0]:
    return 0
dp = [row[:] for row in grid]                # dp[r][c] = cheapest cost to reach (r, c)
for r in range(len(dp)):
    for c in range(len(dp[0])):
        if r == 0 and c == 0:
            continue                         # the start costs just itself
        up = dp[r - 1][c] if r > 0 else inf  # from math import inf
        left = dp[r][c - 1] if c > 0 else inf
        dp[r][c] += min(up, left)
return dp[-1][-1]
```

<!-- solved:begin -->
### Solved problems for this pattern

<details id="lc-1143">
<summary><b>1143. Longest Common Subsequence</b> (Medium)</summary>

**[1143. Longest Common Subsequence](https://leetcode.com/problems/longest-common-subsequence/)** (Medium).

**Key idea:** Let `dp[i][j]` be the LCS length of `text1[0..i-1]` and `text2[0..j-1]`. If `text1[i-1] === text2[j-1]`, take `1 + dp[i-1][j-1]`; otherwise take `max(dp[i-1][j], dp[i][j-1])`.

**Complexity:** O(m * n) time, O(m * n) space (reducible to O(min(m, n))).

```js
function longestCommonSubsequence(text1, text2) {
  const m = text1.length, n = text2.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (text1[i - 1] === text2[j - 1]) dp[i][j] = 1 + dp[i - 1][j - 1];
      else dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  return dp[m][n];
}
```
```python
def longestCommonSubsequence(text1: str, text2: str) -> int:
    m, n = len(text1), len(text2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if text1[i - 1] == text2[j - 1]:
                dp[i][j] = 1 + dp[i - 1][j - 1]
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[m][n]
```
</details>

<details id="lc-72">
<summary><b>72. Edit Distance</b> (Medium)</summary>

**[72. Edit Distance](https://leetcode.com/problems/edit-distance/)** (Medium).

**Key idea:** Let `dp[i][j]` be min edits to turn `word1[0..i-1]` into `word2[0..j-1]`. Base cases: `dp[i][0] = i` (delete all), `dp[0][j] = j` (insert all). If chars match, `dp[i-1][j-1]`; else `1 + min(delete dp[i-1][j], insert dp[i][j-1], replace dp[i-1][j-1])`.

**Complexity:** O(m * n) time, O(m * n) space.

```js
function minDistance(word1, word2) {
  const m = word1.length, n = word2.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (word1[i - 1] === word2[j - 1]) dp[i][j] = dp[i - 1][j - 1];
      else dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}
```
```python
def minDistance(word1: str, word2: str) -> int:
    m, n = len(word1), len(word2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        dp[i][0] = i
    for j in range(n + 1):
        dp[0][j] = j
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if word1[i - 1] == word2[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]
            else:
                dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
    return dp[m][n]
```
</details>


<details id="lc-329">
<summary><b>329. Longest Increasing Path in a Matrix</b> (Hard)</summary>

**[329. Longest Increasing Path in a Matrix](https://leetcode.com/problems/longest-increasing-path-in-a-matrix/)** (Hard).

**Key idea:** Strictly increasing edges form a DAG (no cycles, so no visited set needed). Run memoized DFS from every cell: `memo[r][c] = 1 + max(dfs(nr, nc))` over all 4 neighbors with `matrix[nr][nc] > matrix[r][c]`.

**Complexity:** O(m * n) time, O(m * n) space.

```js
function longestIncreasingPath(matrix) {
  const m = matrix.length, n = matrix[0].length;
  const memo = Array.from({ length: m }, () => new Array(n).fill(0));
  const dirs = [[1,0],[-1,0],[0,1],[0,-1]];
  function dfs(r, c) {
    if (memo[r][c]) return memo[r][c];
    let best = 1;
    for (const [dr, dc] of dirs) {
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < m && nc >= 0 && nc < n && matrix[nr][nc] > matrix[r][c]) {
        best = Math.max(best, 1 + dfs(nr, nc));
      }
    }
    return (memo[r][c] = best);
  }
  let ans = 0;
  for (let r = 0; r < m; r++) for (let c = 0; c < n; c++) ans = Math.max(ans, dfs(r, c));
  return ans;
}
```
```python
def longestIncreasingPath(matrix: list[list[int]]) -> int:
    m, n = len(matrix), len(matrix[0])
    memo = [[0] * n for _ in range(m)]
    def dfs(r: int, c: int) -> int:
        if memo[r][c]:
            return memo[r][c]
        best = 1
        for dr, dc in ((1,0), (-1,0), (0,1), (0,-1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < m and 0 <= nc < n and matrix[nr][nc] > matrix[r][c]:
                best = max(best, 1 + dfs(nr, nc))
        memo[r][c] = best
        return best
    return max(dfs(r, c) for r in range(m) for c in range(n))
```
</details>

<!-- solved:end -->

## Not on the list (on purpose)
These come up in the frequency data but are a bad trade when time is short. If one appears in an interview, say the brute force
clearly, then reason toward the idea; partial credit is real.

| Topic | Seen at | Why it's skipped |
|---|---|---|
| Median of Two Sorted Arrays (binary search on partitions) | Amazon, Google, Microsoft, Meta lists | Hard, and the high frequency is mostly popularity noise |
| Basic Calculator I and III (brackets) | Microsoft | Stack-based and Hard. Do 150, 394 and [Basic Calculator II](#lc-227) first |
| Segment tree / Fenwick (BIT) | rare at intern level | Long to write, almost never required for co-op rounds |
| KMP / rolling hash (string matching) | rare | Built-in `indexOf` / `in` is accepted in interviews |
| Minimum spanning tree, Floyd-Warshall, A* | rare | Dijkstra + BFS + union-find cover the graph questions you'll actually see |
| Bitmask DP, digit DP, interval DP | rare | Beyond 1-D DP and simple 2-D grids, return on time is low |
