// Run: node toolkit/ds.test.js
const assert = require('assert');
const { Heap, Queue, UnionFind, freq, grid, lowerBound } = require('./ds');

// Heap: min-heap sorts random numbers
const nums = Array.from({ length: 2000 }, () => Math.floor(Math.random() * 1000) - 500);
const minH = new Heap();
nums.forEach((n) => minH.push(n));
const out = [];
while (minH.size()) out.push(minH.pop());
assert.deepStrictEqual(out, [...nums].sort((a, b) => a - b), 'min-heap order');

// Heap: max-heap
const maxH = new Heap((a, b) => b - a);
[3, 1, 4, 1, 5, 9, 2, 6].forEach((n) => maxH.push(n));
assert.strictEqual(maxH.pop(), 9);
assert.strictEqual(maxH.pop(), 6);
assert.strictEqual(maxH.peek(), 5);

// Heap: pairs [dist, node]
const pq = new Heap((a, b) => a[0] - b[0]);
pq.push([5, 'a']); pq.push([1, 'b']); pq.push([3, 'c']);
assert.deepStrictEqual(pq.pop(), [1, 'b']);
assert.strictEqual(new Heap().pop(), undefined);

// Queue
const q = new Queue();
q.push(1); q.push(2); q.push(3);
assert.strictEqual(q.shift(), 1);
assert.strictEqual(q.size(), 2);
assert.strictEqual(q.peek(), 2);

// UnionFind
const uf = new UnionFind(5);
assert.strictEqual(uf.union(0, 1), true);
assert.strictEqual(uf.union(1, 2), true);
assert.strictEqual(uf.union(0, 2), false); // cycle
assert.strictEqual(uf.count, 3);
assert.strictEqual(uf.find(2), uf.find(0));

// helpers
assert.strictEqual(freq('banana').get('a'), 3);
const g = grid(2, 3, 0);
g[0][0] = 7;
assert.strictEqual(g[1][0], 0, 'rows must be independent');
assert.strictEqual(lowerBound([1, 3, 3, 5], 3), 1);
assert.strictEqual(lowerBound([1, 3, 3, 5], 6), 4);
assert.strictEqual(lowerBound([], 1), 0);

console.log('toolkit: all tests passed');
