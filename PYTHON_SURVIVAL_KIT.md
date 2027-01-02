# Python survival kit for coding interviews

## JavaScript or Python? Pick one by Day 2, then don't switch
Everything in this repo now exists in both languages: pattern templates ([PATTERNS.md](PATTERNS.md), switch language in
the app), the toolkit (`toolkit/ds.py`), the solution template (`node tools/new.js <n> <slug> --py`), and all three
practicals (`solution.py` + `test.py`).

| | JavaScript | Python |
|---|---|---|
| Your fluency today | **High** (daily work language) | Lower: syntax will cost you minutes under time pressure at first |
| Heap / queue / counter in OAs | **Missing**: you type `Heap` yourself | **Built in**: `heapq`, `deque`, `Counter`, `defaultdict`, `bisect` on every platform |
| Code length | Longer | Shorter: less typing, fewer places for bugs |
| Where it's preferred | Accepted everywhere | **Cohere's OA** was reported as Python string parsing. **Databricks'** posting names Python/Java/C++. Every CodeSignal multi-level practice repo is in Python |

**Recommendation:** stay with JavaScript unless an invite specifically requires Python or lists languages without JS.
Fluency beats a nicer standard library when you only have 14 days. If you do choose Python, commit fully: every
problem in Python from that day on, and read this page twice. Switching back and forth costs more than either language does.

Whatever you pick, say it at the start of a live round: *"I'll use Python, if that works."* It always does.

---

## The 14 traps that silently fail OAs

| # | Trap | Wrong | Right |
|---|---|---|---|
| 1 | **2-D list** | `[[0] * m] * n` (every row is the SAME list) | a loop: `grid = []` then `for i in range(n): grid.append([0] * m)` |
| 2 | **Queue** | `q.pop(0)` is **O(n)**, so a big BFS times out | `from collections import deque`; `q.popleft()` |
| 3 | **Recursion limit** | deep DFS on 10⁵ nodes raises `RecursionError` (limit is 1000) | iterative DFS / BFS, or `sys.setrecursionlimit(10**6)` |
| 4 | **Max-heap** | before Python 3.14 `heapq` has no max-heap, and judges often run an older version | push `-x`, negate on pop |
| 5 | **Heap ties** | `heappush(h, (dist, node))` raises `TypeError` when dists tie and nodes aren't comparable | `(dist, i, node)` with a unique index `i` |
| 6 | **Integer division** | `-7 // 2` is `-4` (floors toward −∞) | `int(a / b)` truncates toward 0 (needed in LC 150 Evaluate RPN) |
| 7 | **Modulo** | (opposite of JS) `-1 % 5` is `4` in Python | usually what you want. Just don't port JS's `((x % m) + m) % m` habit blindly |
| 8 | **`.sort()` returns `None`** | `arr = arr.sort()` sets `arr` to `None` | `arr.sort()` in place, or `arr = sorted(arr)` |
| 9 | **Copying** | `res.append(path)` appends the same list you keep mutating | `res.append(path.copy())`; nested lists need `copy.deepcopy` |
| 10 | **Mutable default argument** | `def f(x, memo={})` shares `memo` across calls (and across test cases!) | `def f(x, memo=None):` then `if memo is None: memo = {}` (two lines), or create `memo = {}` outside the function |
| 11 | **Missing dict key** | `d[k] += 1` raises `KeyError` | `d[k] = d.get(k, 0) + 1`, or check `if k in d` first |
| 12 | **Modifying while iterating** | deleting dict keys inside `for k in d` raises `RuntimeError` | `for k in list(d):` |
| 13 | **Assigning outer variables in nested functions** | `best = max(best, x)` inside `dfs` raises `UnboundLocalError` | `nonlocal best` (or store it in a list / on `self`) |
| 14 | **String building in loops** | `s += ch` in a long loop can go quadratic | collect in a list, then `"".join(parts)` |

## Syntax you will type 50 times a day

```python
from collections import deque        # queue: append / popleft
import heapq                         # heap: heappush / heappop
from math import inf

# dict
d = {}
d[k] = v
x = d.get(k, 0)                      # 0 if k is missing (d[k] would raise KeyError)
if k in d:
    del d[k]
for k in d:                          # keys in insertion order
    v = d[k]

# count with a dict
count = {}
for x in arr:
    count[x] = count.get(x, 0) + 1

# group into lists
groups = {}
for word in words:
    key = "".join(sorted(word))
    if key not in groups:
        groups[key] = []
    groups[key].append(word)

# set
seen = set()
seen.add(x)
if x in seen:
    ...

# lists
arr[-1]                              # last element
arr[i:j]                             # copy of [i, j)
arr.copy()                           # copy of the whole list
len(arr)
arr.reverse()                        # reverse in place
for i in range(len(arr)):            # index and value
    x = arr[i]

# max and sum: just loop
best = -inf
total = 0
for x in arr:
    best = max(best, x)
    total += x

# 2-D grid of zeros
grid = []
for r in range(rows):
    grid.append([0] * cols)

# sorting
arr.sort()                                       # in place, returns None
arr.sort(key=lambda x: x[0])                     # by the first item
arr.sort(key=lambda x: (-x[1], x[0]))            # multi-key: desc by [1], then asc by [0]

# strings
chars = list(s)
s = "".join(chars)
s.split()                            # words
s.lower()
s.isalnum()
s.isdigit()
ord(c) - ord("a")                    # 'a' -> 0 ... 'z' -> 25
chr(ord("a") + i)
f"{name}({value})"                   # formatting, e.g. "field(value)"

# numbers
inf
a // b                               # integer division
a % b                                # remainder
abs(x)
10**9 + 7

# swap
temp = a[i]
a[i] = a[j]
a[j] = temp
```

## Classes (design / OOP rounds and the multi-level practicals)
```python
class Bank:
    def __init__(self):
        self.accounts = {}           # account id -> {"balance": ...}

    def deposit(self, timestamp, account_id, amount):
        acct = self.accounts.get(account_id)
        if acct is None:
            return None
        acct["balance"] += amount
        return acct["balance"]
```
CodeSignal's Python multi-level tests call methods by exact name (usually `snake_case`), so copy the signature from the spec.

## Reading input (HackerRank / Codility style)
Most OAs give you a function to fill in. If a problem gives raw stdin:
```python
import sys
data = sys.stdin.read().split()
n = int(data[0])
arr = []
for i in range(1, 1 + n):
    arr.append(int(data[i]))
```

## LeetCode-only helpers (don't rely on them in OAs)
LeetCode pre-imports most of the standard library (you can skip the `import` lines there) and ships the third-party
`sortedcontainers` (`SortedList`). **On CodeSignal / HackerRank / Codility, write your imports and assume only the
standard library.**
