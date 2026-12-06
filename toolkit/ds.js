// ============================================================================
// JS INTERVIEW TOOLKIT
// JavaScript has NO built-in heap, deque, or union-find.
// LeetCode gives you a heap library, but CodeSignal, HackerRank, Codility and
// CoderPad usually do NOT. You must be able to type these from memory in under
// 5 minutes. Practise typing MinHeap from a blank file until it is automatic.
// ============================================================================

// ---------------------------------------------------------------------------
// 1. HEAP (priority queue). Pass a comparator: (a, b) => a - b  = min-heap
//                                              (a, b) => b - a  = max-heap
// For pairs: new Heap((a, b) => a[0] - b[0])  (sort by first element)
// push / pop are O(log n), peek is O(1).
// ---------------------------------------------------------------------------
class Heap {
  constructor(compare) {
    if (compare === undefined) {
      compare = (a, b) => a - b;                  // default: min-heap of numbers
    }
    this.a = [];                                  // the heap, stored as an array
    this.cmp = compare;
  }
  size() {
    return this.a.length;
  }
  peek() {
    return this.a[0];
  }
  push(x) {
    const a = this.a;
    a.push(x);
    let i = a.length - 1;                         // the new item starts at the bottom
    while (i > 0) {
      const p = Math.floor((i - 1) / 2);          // parent index
      if (this.cmp(a[i], a[p]) >= 0) break;       // already in order
      const temp = a[i];                          // swap child and parent
      a[i] = a[p];
      a[p] = temp;
      i = p;
    }
  }
  pop() {
    const a = this.a;
    if (a.length === 0) return undefined;
    const top = a[0];
    const last = a.pop();
    if (a.length > 0) {
      a[0] = last;                                // move the last item to the top
      let i = 0;
      while (true) {                              // sift it down
        const l = 2 * i + 1;                      // left child
        const r = 2 * i + 2;                      // right child
        let best = i;
        if (l < a.length && this.cmp(a[l], a[best]) < 0) {
          best = l;
        }
        if (r < a.length && this.cmp(a[r], a[best]) < 0) {
          best = r;
        }
        if (best === i) break;
        const temp = a[i];                        // swap with the better child
        a[i] = a[best];
        a[best] = temp;
        i = best;
      }
    }
    return top;
  }
}

// ---------------------------------------------------------------------------
// 2. QUEUE for BFS. Array.shift() is O(n), so a BFS on a large grid that uses
// shift() can time out. Use a head pointer instead (O(1) dequeue).
// Simplest version, inline in BFS (memorise THIS one):
//
//   const q = [start];
//   let head = 0;
//   while (head < q.length) {
//     const node = q[head];
//     head++;
//     ...
//     q.push(next);
//   }
//
// Class version if you prefer:
// ---------------------------------------------------------------------------
class Queue {
  constructor() {
    this.items = [];
    this.head = 0;                                // items[head] is the front
  }
  push(x) {
    this.items.push(x);
  }
  shift() {
    if (this.head >= this.items.length) return undefined;
    const x = this.items[this.head];
    this.head++;
    return x;
  }
  peek() {
    return this.items[this.head];
  }
  size() {
    return this.items.length - this.head;
  }
}

// ---------------------------------------------------------------------------
// 3. UNION-FIND (disjoint set) with path compression + union by size.
// Use for: "number of connected components", "redundant connection",
// "are these two in the same group".
// ---------------------------------------------------------------------------
class UnionFind {
  constructor(n) {
    this.parent = [];
    for (let i = 0; i < n; i++) {
      this.parent.push(i);                         // everyone starts as their own root
    }
    this.size = new Array(n).fill(1);
    this.count = n;                                // number of components
  }
  find(x) {
    while (this.parent[x] !== x) {
      this.parent[x] = this.parent[this.parent[x]]; // path compression (halving)
      x = this.parent[x];
    }
    return x;
  }
  union(a, b) {
    let ra = this.find(a);
    let rb = this.find(b);
    if (ra === rb) return false;                   // already connected -> cycle edge
    if (this.size[ra] < this.size[rb]) {           // attach the smaller tree under the bigger one
      const temp = ra;
      ra = rb;
      rb = temp;
    }
    this.parent[rb] = ra;
    this.size[ra] += this.size[rb];
    this.count--;
    return true;
  }
}

// ---------------------------------------------------------------------------
// 4. Small helpers you will type constantly
// ---------------------------------------------------------------------------
// Frequency map of an array or string
function freq(items) {
  const m = new Map();
  for (const x of items) {
    if (m.has(x)) {
      m.set(x, m.get(x) + 1);
    } else {
      m.set(x, 1);
    }
  }
  return m;
}

// 2D grid of size rows x cols filled with v.  NEVER use new Array(r).fill([]):
// every row would be the SAME array.
function grid(rows, cols, v) {
  if (v === undefined) {
    v = 0;
  }
  const g = [];
  for (let r = 0; r < rows; r++) {
    g.push(new Array(cols).fill(v));               // a NEW array for every row
  }
  return g;
}

// 4-directional moves for grid problems
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

// Lower bound: first index i where arr[i] >= target (arr sorted ascending).
// Returns arr.length if every element is < target.
function lowerBound(arr, target) {
  let lo = 0;
  let hi = arr.length;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (arr[mid] < target) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  return lo;
}

module.exports = { Heap, Queue, UnionFind, freq, grid, DIRS, lowerBound };
