# JavaScript survival kit for coding interviews

## Default: you interview in JavaScript
A full **Python track** also exists ([PYTHON_SURVIVAL_KIT.md](PYTHON_SURVIVAL_KIT.md) has the comparison and when
Python is worth it). Pick one by Day 2 and stick with it. With 14 days, learning a second language's syntax under time
pressure usually costs more than JS's quirks do. Every platform your targets use supports
JavaScript: **CodeSignal, HackerRank, Codility, CoderPad, LeetCode, and Google's plain-doc rounds** (any mainstream
language is accepted). The only real JS gaps are the **missing heap / queue / union-find**, and those are solved by
[toolkit/ds.js](toolkit/ds.js) + 10 minutes of typing practice.

Say it once at the start of a live round: *"I'll use JavaScript, if that works."* It always does.

---

## The 12 traps that silently fail OAs

| # | Trap | Wrong | Right |
|---|---|---|---|
| 1 | **Default sort is alphabetical** | `[10, 9, 1].sort()` → `[1, 10, 9]` | `arr.sort((a, b) => a - b)` |
| 2 | Sort strings | `a - b` on strings → `NaN` | `arr.sort()`, or in a comparator `<` / `>`: `arr.sort((a, b) => a < b ? -1 : a > b ? 1 : 0)` |
| 3 | Multi-key sort | sort twice | one comparator with an `if`: compare the first key, and only if equal compare the next (example below) |
| 4 | 2-D array | `new Array(n).fill([])` (every row is the SAME array) | a loop: `const grid = []; for (let i = 0; i < n; i++) { grid.push([]); }` |
| 5 | Queue | `q.shift()` is **O(n)** → TLE on big BFS | index pointer: `const x = q[head]; head++;` |
| 6 | Integer division | `7 / 2` → `3.5` | `Math.floor(7 / 2)` or `Math.trunc` for negatives toward 0 |
| 7 | Map truthiness | `if (map.get(k))` fails when value is `0` | `if (map.has(k))` |
| 8 | Map/Set keys for pairs | `set.add([r, c])` → arrays compare by reference, never found | `set.add(r + ',' + c)` or `r * COLS + c` |
| 9 | Big numbers | values > 2⁵³ lose precision | `BigInt` (`10n`) when the problem says "modulo 1e9+7" with products. For a midpoint always write `Math.floor((lo + hi) / 2)` |
| 10 | Modulo of negatives | `-1 % 5` → `-1` | `((x % m) + m) % m` |
| 11 | Strings are immutable | `s[0] = 'x'` does nothing | `const arr = s.split(''); arr[0] = 'x'; s = arr.join('');` |
| 12 | `for...in` on arrays | gives string indices | `for (const x of arr)` / `for (let i = 0; ...)` |

Do not use `localeCompare` when a judge checks the order: it sorts like a dictionary (`a` before `B`), while judges and Python compare character codes (`B` before `a`).

## Syntax you will type 50 times a day

```js
// Map
const m = new Map();
m.set(k, v);
m.get(k);                               // undefined if missing
m.has(k);                               // check BEFORE get when the value could be 0
m.delete(k);
m.size;
for (const k of m.keys()) {             // keys in insertion order
  const v = m.get(k);
}

// count with a Map
if (m.has(x)) {
  m.set(x, m.get(x) + 1);
} else {
  m.set(x, 1);
}

// sort a Map's keys by value, biggest first
const keys = [];
for (const k of m.keys()) {
  keys.push(k);
}
keys.sort((a, b) => m.get(b) - m.get(a));

// Set
const s = new Set();
s.add(x);
s.has(x);
s.size;

// Arrays
arr[arr.length - 1]                     // last element
arr.slice(i, j)                         // copy of [i, j)
arr.slice()                             // copy of the whole array
arr.splice(i, 1)                        // remove at i (O(n), avoid in loops)
new Array(n).fill(0)                    // 1-D filled with 0 (primitives only: never fill([]))

// max and sum: just loop
let max = -Infinity;
let sum = 0;
for (const x of arr) {
  max = Math.max(max, x);
  sum += x;
}

// multi-key sort: count high to low, then word A to Z
items.sort((a, b) => {
  if (a.count !== b.count) {
    return b.count - a.count;
  }
  if (a.word !== b.word) {
    return a.word < b.word ? -1 : 1;    // plain string order, as judges expect
  }
  return 0;
});

// Strings
s.split('')                             // array of chars
s.charCodeAt(i) - 97                    // 'a' -> 0 ... 'z' -> 25
String.fromCharCode(97 + i)
s.slice(i, j)
s.toLowerCase()
s.split(' ')                            // words (when single spaces)
s.repeat(3)

// is ch a letter or digit?
function isAlnum(ch) {
  const lower = ch.toLowerCase();
  return (lower >= 'a' && lower <= 'z') || (ch >= '0' && ch <= '9');
}

// Numbers
Number.MAX_SAFE_INTEGER; Infinity; -Infinity
parseInt('42', 10)
Number('3.5')
(5).toString(2)                         // binary string "101"

// Swap
const temp = a[i];
a[i] = a[j];
a[j] = temp;
```

## Reading input (HackerRank / Codility style)
Most OAs give you a **function to fill in**, so you never parse input. If a HackerRank problem gives you raw stdin:
```js
const lines = require('fs').readFileSync(0, 'utf8').trim().split('\n');
const n = Number(lines[0]);
const parts = lines[1].split(' ');
const arr = [];
for (const part of parts) {
  arr.push(Number(part));
}
```

## LeetCode-only helpers (do NOT rely on them in OAs)
LeetCode's JS environment pre-loads `@datastructures-js/priority-queue` (`MinPriorityQueue`, `MaxPriorityQueue`,
`PriorityQueue`) and lodash. **Version trap:** the library is on **v6** (2025), but most JS solutions you'll find online
(including NeetCode's) use the **v5** API: `enqueue(x, priority)` and `dequeue().element`. In v6, `dequeue()` returns the
value itself and priority comes from a comparator. Copying an old solution can fail silently. One more reason to use your own `Heap`. **CodeSignal / HackerRank / Codility generally do not.** Practise with your own `Heap`
so the OA never surprises you.

## Recursion depth
Node's default stack handles roughly 10,000 levels deep. A DFS on a 1000×1000 grid or a 10⁵-long linked list
can overflow. If n can be that large, write DFS **iteratively with an explicit stack**, or use BFS.
