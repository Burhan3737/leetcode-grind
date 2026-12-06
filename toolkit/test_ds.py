# Run: python toolkit/test_ds.py
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ds import DIRS, Heap, UnionFind, deque, freq, grid, heapq, lower_bound  # noqa: E402

# Heap wrapper: min-heap sorts random numbers
nums = [random.randint(-500, 500) for _ in range(2000)]
h = Heap()
for n in nums:
    h.push(n)
out = [h.pop() for _ in range(len(h))]
assert out == sorted(nums), "min-heap order"
assert h.pop() is None and h.peek() is None

# max-heap via key
mh = Heap(key=lambda x: -x)
for n in [3, 1, 4, 1, 5, 9, 2, 6]:
    mh.push(n)
assert mh.pop() == 9 and mh.pop() == 6 and mh.peek() == 5

# payloads that can't be compared (dicts) with equal priority: must not raise TypeError
ph = Heap(key=lambda d: d["p"])
ph.push({"p": 1, "name": "a"})
ph.push({"p": 1, "name": "b"})
ph.push({"p": 0, "name": "c"})
assert ph.pop()["name"] == "c"

# raw heapq patterns from the comments
raw = []
for x in [5, 1, 3]:
    heapq.heappush(raw, -x)
assert -heapq.heappop(raw) == 5

# deque
q = deque([1, 2, 3])
assert q.popleft() == 1 and len(q) == 2

# UnionFind
uf = UnionFind(5)
assert uf.union(0, 1) and uf.union(1, 2)
assert not uf.union(0, 2), "cycle"
assert uf.count == 3 and uf.find(2) == uf.find(0)

# helpers
assert freq("banana")["a"] == 3 and freq("banana").get("z", 0) == 0
g = grid(2, 3, 0)
g[0][0] = 7
assert g[1][0] == 0, "rows must be independent"
assert lower_bound([1, 3, 3, 5], 3) == 1 and lower_bound([1, 3, 3, 5], 6) == 4 and lower_bound([], 1) == 0
assert len(DIRS) == 4

print("toolkit (python): all tests passed")
