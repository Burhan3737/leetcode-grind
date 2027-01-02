// node --test app/draw/draw.test.js
const test = require('node:test');
const assert = require('node:assert');
const { DrawKit } = require('./kit');
const { pictures } = require('./ui');
const { drawing } = require('./guide');
const examples = require('./examples');
const { getCatalog } = require('../catalog');

const last = (r) => r.frames[r.frames.length - 1];
const html = (r) => pictures(r.frames).flatMap((p) => p.steps.flatMap((s) => (s || []).map((x) => x.html))).join('\n');

for (const [name, code] of Object.entries(examples)) {
  test(`draws: ${name}`, () => {
    const r = DrawKit(code);
    assert.strictEqual(r.error, '');
    assert.ok(r.frames.length >= 1 && !r.cut);
    for (const p of pictures(r.frames)) {
      assert.ok(p.w > 20 && p.h > 20 && p.w < 1000 && p.h < 800, `${p.name}: ${p.w} x ${p.h}`);
      for (const step of p.steps) {
        if (!step) continue;
        const keys = step.map((x) => x.k);
        assert.strictEqual(new Set(keys).size, keys.length, `${p.name}: a key is used twice`);
        for (const x of step) {
          assert.ok(!/NaN|undefined|Infinity/.test(x.html), `${p.name}: ${x.html}`);
          assert.ok(x.x >= -1 && x.y >= -1 && x.x <= p.w + 1 && x.y <= p.h + 1, `${p.name}: ${x.k} is outside (${x.x}, ${x.y} in ${p.w} x ${p.h})`);
        }
      }
    }
  });
}

test('every code line that a step names is found', () => {
  const r = DrawKit(examples['hashing: two sum']);
  assert.deepStrictEqual(r.frames.map((f) => f.line), [1, 3, 1, 2]);
});

test('values come from the run: your own input gives another trace', () => {
  const r = DrawKit(examples['hashing: two sum'], { nums: [3, 3], target: 6 });
  assert.strictEqual(r.error, '');
  assert.match(last(r).say, /3 is in the map, at index 0/);
  assert.deepStrictEqual(r.inputs, [{ name: 'nums', value: '[3,3]' }, { name: 'target', value: '6' }]);
});

test('views show the live value at each step, and later changes do not touch earlier frames', () => {
  const r = DrawKit(`const a = [1]; draw.array('a', a); draw.step('one'); a.push(2); draw.step('two');`);
  assert.deepStrictEqual(r.frames.map((f) => f.views[0].cells), [['1'], ['1', '2']]);
});

test('marks stay, look lasts one step, null removes a mark', () => {
  const r = DrawKit(`const v = draw.array('a', [1, 2]); v.mark(0, 'bad').look(1); draw.step(''); draw.step(''); v.mark(0, null); draw.step('');`);
  assert.deepStrictEqual(r.frames.map((f) => [f.views[0].marks, f.views[0].look]), [[{ 0: 'bad' }, [1]], [{ 0: 'bad' }, []], [{}, []]]);
});

test('the code may use the names of the views as variables', () => {
  assert.strictEqual(DrawKit(`const stack = [1], map = new Map(), step = 2, list = []; draw.stack('stack', stack); draw.map('map', map); draw.array('list', list); draw.step('' + step);`).error, '');
});

test('a reversed list keeps its nodes in place', () => {
  const r = DrawKit(examples['linked list: reverse']);
  const seats = (f) => f.views[0].nodes.map((n) => `${n.t}@${n.c}`);
  assert.deepStrictEqual(seats(last(r)), seats(r.frames[0]));
  assert.strictEqual(last(r).views[0].nodes[0].next, 0);
});

test('a queue keeps the identity of what stays when the front leaves', () => {
  const r = DrawKit(`const q = ['a', 'b', 'c']; draw.queue('q', q); draw.step(''); q.shift(); draw.step('');`);
  const keys = pictures(r.frames)[0].steps.map((s) => s.filter((x) => /^c\d/.test(x.k)).map((x) => x.k));
  assert.deepStrictEqual(keys, [['c0', 'c1', 'c2'], ['c1', 'c2']]);
});

test('mistakes are reported, with the steps drawn so far', () => {
  assert.match(DrawKit('const x = ;').error, /Unexpected/);
  assert.match(DrawKit('').error, /empty/);
  assert.match(DrawKit('1 + 1').error, /nothing was drawn/);
  const r = DrawKit(`draw.array('a', [1]); draw.step('ok'); nope();`);
  assert.match(r.error, /nope/);
  assert.strictEqual(r.frames.length, 1);
});

test('too many steps stop the drawing instead of the page', () => {
  const r = DrawKit(`draw.array('a', [1]); for (;;) draw.step('again');`);
  assert.strictEqual(r.frames.length, 120);
  assert.strictEqual(r.cut, true);
  assert.strictEqual(r.error, '');
});

test('text from a drawing cannot become HTML', () => {
  const bad = '<img src=x onerror=alert(1)>';
  const r = DrawKit(`const b = ${JSON.stringify(bad)}; const a = draw.array(b, [b]); a.at({ [b]: 0 }).note(0, b).window(0, 0, b); draw.map(b, { [b]: b }); draw.grid(b, [[b]], { rows: [b], cols: [b] });
    draw.graph(b, [[b, 'x', b]]).note(b, b); draw.tree(b, { val: b }); draw.list(b, { val: b, next: null }); draw.stack(b, [b]); draw.queue(b, [b]); draw.heap(b, [b]); draw.bars(b, [1]).area(0, 0, 1, b); draw.sketch(b).box(0, 0, 9, 9, b); draw.step(b);`);
  assert.strictEqual(r.error, '');
  for (const p of pictures(r.frames)) for (const x of p.steps[0]) assert.ok(!x.html.includes('<img'), x.html);
});

test('forged frames (the sandbox is not trusted) cannot break out of the SVG', () => {
  const evil = '"/><script>x</script>';
  const frames = [{ views: [
    { type: 'array', id: 0, name: 'x', cells: [evil], marks: { 0: evil }, look: [], at: [[evil, evil]], win: [evil, evil, evil], notes: { 0: evil } },
    { type: 'constructor', id: 1 }, { type: 'sketch', id: 2, shapes: [['box', [evil, evil, evil, evil], evil, evil], ['arrow', evil, evil, evil]] },
    { type: 'intervals', id: 3, rows: [[evil, evil, evil, evil]], line: [evil, evil], marks: {}, look: [] },
  ] }];
  assert.ok(!html({ frames }).includes('<script'));
});

test('odd input survives: empty lists, null roots, missing arguments', () => {
  const r = DrawKit(`draw.array('a', []); draw.bars('b', []); draw.map('m', new Map()); draw.set('s', new Set()); draw.stack('st', []); draw.queue('q', []); draw.heap('h', []);
    draw.grid('g', []); draw.tree('t', null); draw.list('l', null); draw.graph('gr', []); draw.boxes('bx', []); draw.intervals('i', []); draw.sketch('sk'); draw.array('u'); draw.step();`);
  assert.strictEqual(r.error, '');
  assert.ok(!/NaN|Infinity/.test(html(r)));
});

test('an arrow does not run behind a node it does not belong to', () => {
  const r = DrawKit(`draw.graph('g', [['underwear', 'trousers'], ['trousers', 'shoes'], ['socks', 'shoes'], ['trousers', 'belt'], ['underwear', 'belt']], { directed: true }).note('trousers', 'waits on 1'); draw.step('');`);
  const step = pictures(r.frames)[0].steps[0];
  const boxes = step.filter((x) => x.k.startsWith('n:')).map((x) => ({ n: x.k.slice(2), x: x.x, y: x.y, w: Number(x.html.match(/width="([\d.]+)"/)[1]) }));
  for (const e of step.filter((x) => x.k.startsWith('e'))) {
    const [a, b] = e.k.slice(1).split('>');
    const p = e.html.match(/ d="M([\d.-]+) ([\d.-]+) (?:Q([\d.-]+) ([\d.-]+)|L) ([\d.-]+) ([\d.-]+)"/).slice(1).map(Number);
    const c = Number.isFinite(p[2]) ? [p[2], p[3]] : [(p[0] + p[4]) / 2, (p[1] + p[5]) / 2];
    for (let t = 0; t <= 1; t += 0.02) {
      const x = (1 - t) ** 2 * p[0] + 2 * t * (1 - t) * c[0] + t * t * p[4], y = (1 - t) ** 2 * p[1] + 2 * t * (1 - t) * c[1] + t * t * p[5];
      for (const o of boxes) if (o.n !== a && o.n !== b) assert.ok(!(x > o.x && x < o.x + o.w && y > o.y && y < o.y + 38), `${e.k} runs through ${o.n}`);
    }
  }
});

test('notes under neighbouring cells do not run into each other', () => {
  const p = pictures(DrawKit(`const a = draw.array('dp', [1, 2]); a.note(0, 'last coin 1').note(1, 'last coin 2'); draw.step('');`).frames)[0];
  const [a, b] = p.steps[0].filter((x) => /^n\d/.test(x.k)).map((x) => x.x);
  assert.ok(b - a >= 'last coin 1'.length * 6.8);
});

test('every pattern in the catalog has an example drawing', () => {
  const names = Object.keys(examples).join(' ').replace(/-/g, ' ');
  for (const c of getCatalog().categories) {
    const word = { 'graph-grid': 'graph grid', 'topo-sort': 'topological', design: 'design:', simulation: 'simulation', 'linked-list': 'linked list' }[c.id] || c.id.replace(/-/g, ' ').replace('dp 1d', 'dp 1d');
    assert.ok(names.includes(word), c.id);
  }
});

test('who may draw: teaching modes freely, Grill without helping, tests not at all', () => {
  for (const c of [{ mode: 'chat' }, { mode: 'understand' }, { mode: 'patterns', kind: 'learn' }, { mode: 'rescue', kind: 'repair' }, { mode: 'rounds', kind: 'learn', track: 'system-design' }]) assert.match(drawing(c), /DRAWING/);
  assert.match(drawing({ mode: 'grill' }), /Never draw\s+a correct approach/);
  const hints = drawing({ mode: 'chat', kind: 'hints' });
  assert.match(hints, /practice problem, draw only the input, the brute force or THEIR approach/);
  assert.match(hints, /tried\s+and asked for the approach a second time/);
  assert.match(hints, /never name the approach or the pattern in a title, a sentence or the code/);
  // straight answers, and chats saved without a kind, draw as before
  for (const kind of ['open', '']) assert.strictEqual(drawing({ mode: 'chat', kind }), drawing({ mode: 'chat' }));
  assert.doesNotMatch(drawing({ mode: 'chat' }), /DRAWING IN THIS MODE/);
  assert.match(drawing({ mode: 'rescue', kind: 'repair' }), /Never draw the insight/);
  for (const c of [{ mode: 'patterns', kind: 'drill' }, { mode: 'rescue', kind: 'triage' }, { mode: 'rounds', kind: 'mock', track: 'system-design' }, { mode: 'rounds', kind: 'learn', track: 'behavioral' }]) assert.strictEqual(drawing(c), '');
});

test('the example in the instructions works', () => {
  const code = drawing({ mode: 'chat' }).match(/```draw\n([\s\S]*?)\n```/)[1];
  assert.strictEqual(DrawKit(code).error, '');
});
