"""
PYTHON INTERVIEW TOOLKIT

Good news compared to JavaScript: Python's standard library already has the heap (heapq) and
the queue (collections.deque), and every OA platform (CodeSignal, HackerRank, Codility, CoderPad,
LeetCode) ships the standard library.
So this file is mostly a cheat sheet of HOW to use them, plus UnionFind, which you still type yourself.
"""
import heapq
from collections import deque

# ---------------------------------------------------------------------------
# 1. HEAP: heapq is a MIN-heap on a plain list.
#    h = []
#    heapq.heappush(h, x)
#    smallest = heapq.heappop(h)
#    h[0] is the smallest (peek).
#    MAX-heap: push -x, and negate again when you pop.
#    Pairs: push tuples (priority, tiebreak, payload). Tuples compare element by element,
#    so add a unique tiebreak (an index or a counter) or Python may try to compare payloads
#    and raise TypeError (e.g. two ListNode objects).
#
#    The wrapper below is optional: a heap with a key function, like the JS toolkit's Heap.
# ---------------------------------------------------------------------------
class Heap:
    def __init__(self, key=None):
        self.h = []
        self.key = key               # function that gives the priority; None = the item itself
        self.tie = 0                 # unique tiebreak so payloads are never compared

    def push(self, x):
        if self.key is None:
            priority = x
        else:
            priority = self.key(x)
        heapq.heappush(self.h, (priority, self.tie, x))
        self.tie += 1

    def pop(self):
        if len(self.h) == 0:
            return None
        top = heapq.heappop(self.h)
        return top[2]                # the payload

    def peek(self):
        if len(self.h) == 0:
            return None
        return self.h[0][2]

    def __len__(self):
        return len(self.h)


# ---------------------------------------------------------------------------
# 2. QUEUE for BFS: collections.deque. popleft() is O(1).
#    NEVER use list.pop(0) in BFS: it's O(n) and times out on big grids.
#      q = deque()
#      q.append(start)
#      while len(q) > 0:
#          node = q.popleft()
#          ...
#          q.append(nxt)
# ---------------------------------------------------------------------------


# ---------------------------------------------------------------------------
# 3. UNION-FIND (disjoint set) with path compression + union by size.
# ---------------------------------------------------------------------------
class UnionFind:
    def __init__(self, n):
        self.parent = []
        for i in range(n):
            self.parent.append(i)           # everyone starts as their own root
        self.size = [1] * n
        self.count = n                      # number of components

    def find(self, x):
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]   # path halving
            x = self.parent[x]
        return x

    def union(self, a, b):
        ra = self.find(a)
        rb = self.find(b)
        if ra == rb:
            return False                    # already connected -> this edge makes a cycle
        if self.size[ra] < self.size[rb]:   # attach the smaller tree under the bigger one
            temp = ra
            ra = rb
            rb = temp
        self.parent[rb] = ra
        self.size[ra] += self.size[rb]
        self.count -= 1
        return True


# ---------------------------------------------------------------------------
# 4. Helpers you will type constantly
# ---------------------------------------------------------------------------
def freq(items):
    """Frequency map: freq("banana") -> {'b': 1, 'a': 3, 'n': 2}. Read missing keys with .get(k, 0)."""
    count = {}
    for x in items:
        count[x] = count.get(x, 0) + 1
    return count


def grid(rows, cols, v=0):
    """2-D grid. NEVER write [[v] * cols] * rows: every row would be the SAME list."""
    g = []
    for r in range(rows):
        g.append([v] * cols)               # a NEW list for every row
    return g


DIRS = [(1, 0), (-1, 0), (0, 1), (0, -1)]


def lower_bound(arr, target):
    """First index i where arr[i] >= target (arr sorted ascending). len(arr) if every element is < target."""
    lo = 0
    hi = len(arr)
    while lo < hi:
        mid = (lo + hi) // 2
        if arr[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    return lo


# Group by key:
#   groups = {}
#   if key not in groups:
#       groups[key] = []
#   groups[key].append(x)

__all__ = ["Heap", "UnionFind", "freq", "grid", "DIRS", "lower_bound", "deque", "heapq"]
