// One small drawing per kind of problem, written the way the Agent writes them. The tests run and draw every one.
module.exports = {
  'hashing: two sum': `
draw.title('Two Sum: remember what you have seen');
const nums = draw.input('nums', [2, 7, 11, 15]);
const target = draw.input('target', 9);
draw.code(\`for (let i = 0; i < nums.length; i++) {
  const need = target - nums[i];
  if (seen.has(need)) return [seen.get(need), i];
  seen.set(nums[i], i);
}\`);
const seen = new Map();
const a = draw.array('nums', nums);
const m = draw.map('seen', seen, { key: 'number', value: 'its index' });
for (let i = 0; i < nums.length; i++) {
  const need = target - nums[i];
  a.at({ i });
  draw.step(\`\${nums[i]} needs \${need} to reach \${target}.\`, { need: \`\${target} - \${nums[i]} = \${need}\` }, 'const need');
  if (seen.has(need)) {
    a.mark([seen.get(need), i], 'good'); m.look(need);
    draw.step(\`\${need} is in the map, at index \${seen.get(need)}. Done.\`, {}, 'seen.has');
    return;
  }
  seen.set(nums[i], i);
  draw.step(\`Not seen yet, so remember \${nums[i]} (hash map).\`, {}, 'seen.set');
}
draw.step('No pair adds up to the target.');`,

  'two pointers: container': `
draw.title('Container With Most Water');
const h = draw.input('heights', [1, 8, 6, 2, 5, 4, 8, 3, 7]);
const b = draw.bars('heights', h);
let l = 0, r = h.length - 1, best = 0;
while (l < r) {
  const low = Math.min(h[l], h[r]), area = low * (r - l);
  best = Math.max(best, area);
  b.at({ l, r }).area(l, r, low, area);
  draw.step(\`The shorter side (\${low}) decides the height. Moving the taller one can only lose width.\`, { area: \`\${low} × \${r - l} = \${area}\`, best });
  if (h[l] < h[r]) { b.mark(l, 'done'); l++; } else { b.mark(r, 'done'); r--; }
}`,

  'sliding window: longest substring': `
draw.title('Longest substring without repeats');
const s = draw.input('s', 'abcabcbb');
const a = draw.array('s', s), inside = new Set();
draw.set('letters in the window', inside);
let l = 0, best = 0;
for (let r = 0; r < s.length; r++) {
  while (inside.has(s[r])) {
    a.at({ l, r }).window(l, r, 'repeat').mark(r, 'bad');
    draw.step(\`"\${s[r]}" is already inside, so drop "\${s[l]}" from the left.\`, { best });
    inside.delete(s[l]); l++; a.clear();
  }
  inside.add(s[r]); best = Math.max(best, r - l + 1);
  a.at({ l, r }).window(l, r, 'window');
  draw.step(\`No repeats: the window is \${r - l + 1} long.\`, { best });
}`,

  'prefix sum: subarray sum': `
const nums = draw.input('nums', [1, 2, 3, -2, 5]), k = draw.input('k', 3);
const sums = [0], count = new Map([[0, 1]]);
const a = draw.array('nums', nums), p = draw.array('prefix: the sum so far', sums);
const m = draw.map('prefix sums seen', count, { key: 'sum', value: 'times' });
let total = 0, found = 0;
nums.forEach((x, i) => {
  total += x; sums.push(total);
  const hit = count.get(total - k) || 0;
  found += hit; a.at({ i }); p.look(i + 1); if (hit) m.mark(total - k, 'good');
  draw.step(\`Is there an earlier sum of \${total - k}?\`, { look: \`\${total} - \${k} = \${total - k}\`, found });
  count.set(total, (count.get(total) || 0) + 1); m.clear();
});`,

  'stack: daily temperatures': `
const t = draw.input('temperatures', [73, 74, 71, 69, 76]);
const answer = t.map(() => 0), st = [];
const a = draw.array('temperatures', t), out = draw.array('days to wait', answer);
draw.stack('waiting for a warmer day', st, { show: (i) => \`day \${i}: \${t[i]}\` });
for (let i = 0; i < t.length; i++) {
  a.at({ i });
  while (st.length && t[st[st.length - 1]] < t[i]) {
    const j = st.pop();
    answer[j] = i - j; out.mark(j, 'good');
    draw.step(\`\${t[i]} is warmer than \${t[j]}: day \${j} waited \${i - j}.\`);
  }
  st.push(i);
  draw.step(\`Day \${i} waits on the stack.\`);
}`,

  'binary search': `
const nums = draw.input('nums', [1, 3, 5, 7, 9, 11, 13]), target = draw.input('target', 11);
const a = draw.array('nums (sorted)', nums);
let l = 0, r = nums.length - 1;
while (l <= r) {
  const mid = (l + r) >> 1;
  a.at({ l, mid, r }).look(mid);
  draw.step(\`The middle is \${nums[mid]}.\`, { mid: \`(\${l} + \${r}) / 2 = \${mid}\` });
  if (nums[mid] === target) { a.mark(mid, 'good'); draw.step('Found it.'); return; }
  const cut = [];
  if (nums[mid] < target) { for (let i = l; i <= mid; i++) cut.push(i); l = mid + 1; } else { for (let i = mid; i <= r; i++) cut.push(i); r = mid - 1; }
  a.mark(cut, 'done').at({ l, r });
  draw.step('That half is ruled out.');
}
draw.step('Not in the array.');`,

  'linked list: reverse': `
draw.title('Reverse a linked list');
const head = draw.listFrom(draw.input('list', [1, 2, 3, 4]));
const v = draw.list('list', head);
let prev = null, cur = head;
v.at({ prev, cur });
draw.step('prev starts at null: the first node will be the new tail.');
while (cur) {
  const next = cur.next;
  v.at({ prev, cur, next });
  draw.step(\`Keep hold of what comes after \${cur.val}, or it is lost.\`);
  cur.next = prev; v.look(cur);
  draw.step(\`Turn the arrow of \${cur.val} around.\`);
  prev = cur; cur = next;
}
v.at({ prev, cur });
draw.step('cur ran out, so prev is the new head.');`,

  'linked list: merge two': `
const a = draw.listFrom([1, 2, 4]), b = draw.listFrom([1, 3, 4]);
const v = draw.list('two sorted lists', [a, b]);
let x = a, y = b, tail = null;
while (x && y) {
  v.at({ x, y, tail });
  draw.step(\`Compare \${x.val} and \${y.val}.\`);
  let small;
  if (x.val <= y.val) { small = x; x = x.next; } else { small = y; y = y.next; }
  if (tail) tail.next = small;
  tail = small; v.mark(small, 'good');
}
tail.next = x || y; v.at({ tail });
draw.step('Hang on whatever is left.');`,

  'linked list: cycle': `
const head = draw.listFrom([3, 2, 0, -4], 1);
const v = draw.list('list with a cycle', head);
let slow = head, fast = head;
do { slow = slow.next; fast = fast.next.next; v.at({ slow, fast }); draw.step('slow moves 1, fast moves 2.'); } while (slow !== fast);
v.mark(slow, 'good'); draw.step('They meet, so there is a cycle.');`,

  'tree dfs: depth': `
const root = draw.treeFrom(draw.input('tree', [3, 9, 20, null, null, 15, 7]));
const t = draw.tree('tree: each note is the depth a call returns', root);
function depth(n) {
  if (!n) return 0;
  t.at({ call: n }).mark(n, 'now');
  draw.step(\`Ask both children of \${n.val} how deep they are.\`);
  const l = depth(n.left), r = depth(n.right), d = 1 + Math.max(l, r);
  t.at({ call: n }).mark(n, 'good').note(n, d);
  draw.step(\`\${n.val} returns \${d}.\`, { depth: \`1 + max(\${l}, \${r}) = \${d}\` });
  return d;
}
depth(root);`,

  'tree bfs: level order': `
const root = draw.treeFrom([1, 2, 3, 4, 5, null, 6]);
const t = draw.tree('tree', root), q = [root], out = [];
draw.queue('queue', q); draw.array('levels', out);
while (q.length) {
  const level = [], n = q.length;
  for (let i = 0; i < n; i++) {
    const x = q.shift(); level.push(x.val); t.mark(x, 'done');
    if (x.left) q.push(x.left);
    if (x.right) q.push(x.right);
  }
  out.push(level);
  draw.step(\`One whole level: \${level.join(', ')}.\`);
}`,

  'bst: valid range': `
const t = draw.treeFrom([5, 1, 7, null, null, 4, 8]);
const v = draw.tree('tree: each note is the allowed range', t);
const ok = (n, lo, hi) => {
  if (!n) return true;
  const good = n.val > lo && n.val < hi;
  v.note(n, \`\${lo === -Infinity ? '-∞' : lo} to \${hi === Infinity ? '∞' : hi}\`).mark(n, good ? 'good' : 'bad');
  draw.step(\`\${n.val} is \${good ? 'inside' : 'outside'} its range.\`);
  return good && ok(n.left, lo, n.val) && ok(n.right, n.val, hi);
};
ok(t, -Infinity, Infinity);`,

  'heap: kth largest': `
const nums = draw.input('nums', [3, 2, 1, 5, 6, 4]), k = draw.input('k', 2), h = [];
const a = draw.array('nums', nums), v = draw.heap('min-heap: the k largest so far', h);
const up = (i) => { while (i && h[(i - 1) >> 1] > h[i]) { const p = (i - 1) >> 1; [h[p], h[i]] = [h[i], h[p]]; i = p; } };
const down = (i) => { for (;;) { let s = i; for (const c of [2 * i + 1, 2 * i + 2]) if (c < h.length && h[c] < h[s]) s = c; if (s === i) return; [h[s], h[i]] = [h[i], h[s]]; i = s; } };
nums.forEach((x, i) => {
  a.at({ i }); h.push(x); up(h.length - 1);
  draw.step(\`Add \${x}.\`);
  if (h.length > k) { const out = h[0]; h[0] = h.pop(); down(0); draw.step(\`More than \${k}: drop the smallest (\${out}).\`); }
});
v.mark(0, 'good'); draw.step(\`The top is the answer: \${h[0]}.\`);`,

  'intervals: merge': `
const list = draw.input('intervals', [[1, 3], [2, 6], [8, 10], [15, 18]]).sort((x, y) => x[0] - y[0]);
const v = draw.intervals('sorted by start', list), out = [], w = draw.intervals('merged', out);
list.forEach((x, i) => {
  v.look(i).line(x[0], \`start \${x[0]}\`);
  const last = out[out.length - 1];
  if (last && x[0] <= last[1]) { draw.step(\`\${x[0]} is before \${last[1]}: they overlap.\`); last[1] = Math.max(last[1], x[1]); w.mark(out.length - 1, 'now'); draw.step('Stretch the last one.'); w.clear(); }
  else { out.push([...x]); draw.step('A gap: start a new one.'); }
  v.mark(i, 'done');
});`,

  'graph grid: rotting oranges': `
const g = [[2, 1, 1], [1, 1, 0], [0, 1, 1]];
const v = draw.grid('2 = rotten, 1 = fresh', g), q = [[0, 0]];
draw.queue('rotten, not spread yet', q);
v.mark([0, 0], 'bad'); draw.step('Minute 0.');
for (let min = 1; q.length; min++) {
  const fresh = [];
  for (let n = q.length; n > 0; n--) {
    const [r, c] = q.shift();
    for (const [x, y] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) if (g[x] && g[x][y] === 1) { g[x][y] = 2; q.push([x, y]); fresh.push([x, y]); }
  }
  if (!fresh.length) break;
  v.mark(fresh, 'bad').at({ now: fresh[0] }); draw.step(\`Minute \${min}: \${fresh.length} more.\`, { min });
}`,

  'topological sort': `
const needs = [['maths', 'physics'], ['maths', 'coding'], ['coding', 'algorithms'], ['physics', 'robotics'], ['algorithms', 'robotics']];
const v = draw.graph('course before course', needs, { directed: true });
const deg = {}; for (const [a, b] of needs) { deg[a] = deg[a] || 0; deg[b] = (deg[b] || 0) + 1; }
const note = () => { for (const k in deg) v.note(k, \`waits for \${deg[k]}\`); };
const q = Object.keys(deg).filter((k) => !deg[k]), order = [];
draw.queue('free to take', q); draw.array('order', order);
note(); draw.step('Start with what waits for nothing.');
while (q.length) {
  const c = q.shift(); order.push(c); v.mark(c, 'done').at({ take: c });
  for (const [a, b] of needs) if (a === c) { v.edge(a, b, 'done'); if (!--deg[b]) q.push(b); }
  note(); draw.step(\`Take \${c}: everything behind it waits for one less.\`);
}`,

  'union find': `
const parent = [0, 1, 2, 3, 4, 5];
const links = () => parent.map((p, i) => [i, p]).filter(([a, b]) => a !== b);
const g = draw.graph('who points to whom', links(), { directed: true, nodes: [0, 1, 2, 3, 4, 5] });
const a = draw.array('parent', parent);
const find = (x) => (parent[x] === x ? x : find(parent[x]));
for (const [x, y] of [[0, 1], [2, 3], [1, 3], [0, 2]]) {
  const p = find(x), q = find(y);
  if (p === q) { g.mark([x, y], 'bad'); draw.step(\`\${x} and \${y} already share the root \${p}: this edge closes a cycle.\`); break; }
  parent[p] = q; g.set(links()); a.look(p);
  draw.step(\`Join \${x} and \${y}: root \${p} now points to \${q}.\`);
}`,

  'dijkstra': `
const edges = [['A', 'B', 4], ['A', 'C', 1], ['C', 'B', 2], ['B', 'D', 5], ['C', 'D', 8]];
const v = draw.graph('roads', edges, { directed: true }), dist = { A: 0, B: Infinity, C: Infinity, D: Infinity };
const h = [[0, 'A']]; draw.heap('closest first', h, { show: ([d, n]) => \`\${n}:\${d}\` });
const note = () => { for (const k in dist) v.note(k, dist[k]); };
note(); draw.step('Only the start is known.');
while (h.length) {
  h.sort((a, b) => a[0] - b[0]); const [d, n] = h.shift();
  if (d > dist[n]) continue;
  v.mark(n, 'done').at({ now: n });
  for (const [a, b, w] of edges) if (a === n && d + w < dist[b]) { dist[b] = d + w; h.push([dist[b], b]); v.edge(a, b, 'good'); }
  note(); draw.step(\`\${n} is final at \${d}.\`);
}`,

  'design: LRU cache': `
const mk = (val) => ({ val, next: null });
const chain = (keys) => { for (let i = 0; i < keys.length; i++) keys[i].next = keys[i + 1] || null; return keys[0]; };
const a = mk('A:1'), b = mk('B:2'), c = mk('C:3');
const v = draw.list('most recent first', chain([a, b, c]), { live: true, both: true });
draw.step('A was used last, C the longest ago.');
v.set(chain([c, a, b])).mark(c, 'good'); draw.step('get(C) moves C to the front.');
const d = mk('D:4'); v.set(chain([d, c, a])).clear().mark(d, 'good'); draw.step('put(D) at capacity 3 drops B, the least recently used.');`,

  'simulation: spiral': `
const m = [[1, 2, 3], [4, 5, 6], [7, 8, 9]], out = [];
const g = draw.grid('matrix', m); draw.array('order', out);
let t = 0, b = 2, l = 0, r = 2;
const take = (y, x) => { out.push(m[y][x]); g.mark([y, x], 'done'); };
while (t <= b && l <= r) {
  for (let x = l; x <= r; x++) take(t, x); t++; draw.step('Along the top.', { t, b, l, r });
  for (let y = t; y <= b; y++) take(y, r); r--; draw.step('Down the right side.', { t, b, l, r });
  if (t <= b) { for (let x = r; x >= l; x--) take(b, x); b--; draw.step('Back along the bottom.', { t, b, l, r }); }
  if (l <= r) { for (let y = b; y >= t; y--) take(y, l); l++; draw.step('Up the left side.', { t, b, l, r }); }
}`,

  'dp 1d: climbing stairs': `
const n = draw.input('n', 6), ways = [1, 1];
const v = draw.array('ways[i]: ways to reach step i', ways);
draw.step('One way to stand still, one way to climb 1 step.');
for (let i = 2; i <= n; i++) {
  ways[i] = ways[i - 1] + ways[i - 2];
  v.clear().mark([i - 1, i - 2], 'a').mark(i, 'good');
  draw.step(\`The last move was 1 or 2 steps, so add both.\`, { ways: \`\${ways[i - 1]} + \${ways[i - 2]} = \${ways[i]}\` });
}`,

  'dp 2d: longest common subsequence': `
const a = draw.input('a', 'ace'), b = draw.input('b', 'abcde');
const dp = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
const g = draw.grid('cell = longest match of the letters so far', dp, { rows: ['', ...a], cols: ['', ...b] });
for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
  if (a[i - 1] === b[j - 1]) { dp[i][j] = dp[i - 1][j - 1] + 1; g.from([i - 1, j - 1], [i, j]).mark([i, j], 'good'); draw.step(\`Both have "\${a[i - 1]}": one more than without it.\`); }
  else { dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]); g.from([[i - 1, j], [i, j - 1]], [i, j]); if (i === 1) draw.step('Different letters: keep the better neighbour.'); }
}`,

  'backtracking: subsets': `
const nums = draw.input('nums', [1, 2, 3]), root = { val: '[]', children: [] }, path = [];
const t = draw.tree('every node is one subset', root); draw.stack('current path', path);
const go = (start, node) => {
  t.at({ here: node }).mark(node, 'good'); draw.step(\`Subset [\${path.join(', ')}].\`);
  for (let i = start; i < nums.length; i++) {
    path.push(nums[i]); const kid = { val: \`[\${path.join(',')}]\`, children: [] }; node.children.push(kid);
    go(i + 1, kid); path.pop();
  }
};
go(0, root);`,

  'trie': `
const root = { val: '·', children: [] }, t = draw.tree('trie: shared starts are stored once', root);
for (const w of draw.input('words', ['car', 'cat', 'dog'])) {
  let n = root;
  for (const ch of w) { let k = n.children.find((x) => x.val === ch); if (!k) { k = { val: ch, children: [] }; n.children.push(k); } n = k; t.mark(n, 'a'); }
  t.note(n, 'end'); draw.step(\`Insert "\${w}".\`); t.clear();
}`,

  'greedy: jump game': `
const nums = draw.input('nums', [2, 3, 1, 1, 4]); let far = 0; const a = draw.array('jump length', nums);
for (let i = 0; i < nums.length; i++) {
  if (i > far) { a.mark(i, 'bad'); draw.step(\`Index \${i} is out of reach.\`); return; }
  far = Math.max(far, i + nums[i]); a.at({ i, far }).window(0, Math.min(far, nums.length - 1), 'reachable');
  draw.step(\`From \${i} you can reach \${i + nums[i]}.\`, { far });
}`,

  'line sweep': `
const list = [[0, 30], [5, 10], [15, 20]], v = draw.intervals('meetings', list); let rooms = 0, most = 0;
const ev = list.flatMap(([s, e]) => [[s, 1], [e, -1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
for (const [x, d] of ev) { rooms += d; most = Math.max(most, rooms); v.line(x, \`t = \${x}\`); draw.step(d > 0 ? 'One starts.' : 'One ends.', { rooms, most }); }`,

  'bits: count ones': `
let n = draw.input('n', 44); const bits = (x) => x.toString(2).padStart(8, '0');
const a = draw.array('n in binary', bits(n)), b = draw.array('n - 1', bits(n - 1)); let count = 0;
while (n) { a.set(bits(n)); b.set(bits(n - 1)); const low = 7 - Math.log2(n & -n); a.mark(low, 'now'); draw.step('n - 1 flips the lowest 1 and everything after it.', { n, count }); n &= n - 1; count++; a.clear(); }
a.set(bits(n)); draw.step('Nothing left.', { count });`,

  'monotonic: rain water': `
const h = draw.input('height', [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]), water = h.map(() => 0);
const v = draw.bars('height', h).water(water); let l = 0, r = h.length - 1, L = 0, R = 0, total = 0;
while (l < r) { if (h[l] < h[r]) { L = Math.max(L, h[l]); water[l] = L - h[l]; total += water[l]; l++; } else { R = Math.max(R, h[r]); water[r] = R - h[r]; total += water[r]; r--; } v.at({ l, r }); draw.step('The lower side is safe to fill.', { total }); }`,

  'histogram': `
const h = [2, 1, 5, 6, 2, 3], v = draw.bars('heights', h).rect(2, 3, 5, 10); draw.step('5 high, 2 wide.');`,

  'system design: boxes': `
const e = [['Browser', 'Load balancer', 'HTTPS']];
const v = draw.boxes('A read request', e); draw.step('Everything enters here.');
e.push(['Load balancer', 'App server']); draw.step('It picks a server.');
e.push(['App server', 'Cache', 'key'], ['App server', 'Database', 'on a miss']); v.edge('App server', 'Cache', 'good'); draw.step('Cache first, database only on a miss.');`,

  'undirected graph': `
const v = draw.graph('friends', { A: ['B', 'C'], B: ['A', 'C'], C: ['A', 'B', 'D'], D: ['C'] }); v.mark('A', 'now'); draw.step('Start at A.');`,

  'free sketch': `
const s = draw.sketch('Big-O by feel');
s.box(2, 2, 26, 14, 'n = 1,000', 'a').arrow(29, 9, 44, 9, 'brute force').box(45, 2, 34, 14, '1,000,000 steps: too slow', 'bad').text(2, 26, 'Every item is compared with every other item.');
draw.step('n squared grows fast.');`,
};
