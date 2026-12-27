// Tests for OA simulator sessions, with canned answers instead of Claude: node app/oa/sessions.test.js
// Runs as three processes side by side; "node app/oa/sessions.test.js 1/3" runs one of them,
// and "node app/oa/sessions.test.js 1/1 clock" only the tests with that word in their name.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

if (!process.argv[2]) {
  Promise.all([1, 2, 3].map((n) => new Promise((resolve) => { spawn(process.execPath, [__filename, `${n}/3`], { stdio: 'inherit' }).on('close', resolve); })))
    .then((codes) => process.exit(codes.some((c) => c !== 0) ? 1 : 0));
  return;
}

const DIR = path.join(__dirname, '..', '..', 'oa_sessions', `.test-${process.pid}`);
process.env.OA_SESSIONS_DIR = DIR;
process.on('exit', () => fs.rmSync(DIR, { recursive: true, force: true }));

// ---------------------------------------------------------------- a stand-in for Claude
const PAD = (n) => Array.from({ length: n }, (_, i) => `let v${i} = ${i};`).join(' ');      // extra lines: every slot wants a solution of some size
const hidden = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const APPROACH = { idea: 'SECRET-IDEA add them', signal: 'sum', complexity: 'O(n)', pitfalls: ['none'] };
const FN = (fn) => ({
  title: 'Sum It', statement: 'Return the sum.', fn, params: [{ name: 'nums', type: 'integer[]', desc: 'the numbers' }], returns: { type: 'integer', desc: 'given an array, returns the sum' }, constraints: ['1 ≤ n ≤ 1000'],
  examples: [{ args: [[1, 2]], out: 3, explanation: '1 + 2' }], hidden: hidden(10, (i) => ({ args: [[i, 41]], note: `SECRET-NOTE ${i}` })),
  reference: `function ${fn}(nums) { /* SECRET-REF */ let t = 0; for (const x of nums) t += x; ${PAD(10)} return t; }`, generator: 'function generate(rand) { return [[Array.from({ length: 1000 }, () => Math.floor(rand() * 100))]]; }', slow: '', approach: APPROACH,
  buggy: { js: `function ${fn}(nums) { let t = 0; for (let i = 0; i < nums.length; i++) if (nums[i] !== 3) t += nums[i]; return t; }`, py: `def ${fn}(nums):\n    return sum(x for x in nums if x != 3)` },
});
const STDIN = { title: 'Sum Lines', statement: 'Add.', inputFormat: 'numbers', outputFormat: 'the sum', constraints: ['small'], examples: [{ input: '1 2\n', output: '3', explanation: '' }], hidden: hidden(10, (i) => ({ input: `${i} 41\n`, note: `SECRET-NOTE ${i}` })), reference: `function solve(t) { /* SECRET-REF */ ${PAD(8)} return String(t.trim().split(/\\s+/).reduce((a, b) => a + Number(b), 0)); }`, generator: '', approach: APPROACH };
const lv = (n) => ({ title: `Part ${n}`, statement: `Adds get_v${n}.`, methods: [{ name: `get_v${n}`, params: [{ name: 'add_on', type: 'integer' }], returns: 'integer', desc: `Returns add_on + ${n}.` }], examples: [{ calls: [[`get_v${n}`, 1]], out: [1 + n], explanation: '' }], hidden: hidden(8, (i) => ({ calls: [[`get_v${n}`, i], ['get_v1', i]], note: `SECRET-NOTE ${i}` })) });
const CLASS = { title: 'Box', statement: 'A box.', className: 'Box', levels: [1, 2, 3, 4].map(lv), reference: `class Box { /* SECRET-REF */ constructor() { ${PAD(60)} } get_v1(x) { return x + 1; } get_v2(x) { return x + 2; } get_v3(x) { return x + 3; } get_v4(x) { return x + 4; } }`, approach: APPROACH };
let script = null;                   // a test may replace the author's answers
const asked = [];
let solver = null;                   // ... or the independent solver's, or the difficulty judge's
let judging = null;
// The canned "Sum It" would be too easy for most slots. So the author's answer carries the rating the judge will give it: the middle of the
// range its brief asks for (less the correction the app adds).
const MIDDLE = { easy: 1000, 'easy to medium': 1400, medium: 1650, 'medium to hard': 1900, hard: 2200 };
const fit = (prompt, a) => { const d = (prompt.match(/Difficulty: ([a-z ]+)\./) || [])[1]; return a.statement && MIDDLE[d] ? { ...a, statement: `${a.statement} (${MIDDLE[d] - 170})` } : a; };
async function askOnce(system, prompt) {
  asked.push(prompt);
  if (solver && /^You solve/.test(system)) { const r = solver(); if (r) return r; }
  if (/^You judge/.test(system)) return (judging && judging(prompt)) || { text: JSON.stringify({ solution: 'add them up', easier: 1, harder: 2, rating: Number((prompt.match(/sum\. \((\d+)\)|Add\. \((\d+)\)/) || []).slice(1).find(Boolean)) || 1730 }) };
  if (/^You debrief/.test(system)) return { text: 'Good work.' };
  if (/^You solve/.test(system)) return { text: JSON.stringify({ unclear: [], code: /class named/.test(prompt) ? CLASS.reference : /solve\(input\)/.test(prompt) ? STDIN.reference : FN((prompt.match(/function named (\w+)/) || [])[1] || 'solution').reference }) };
  if (script) return { text: JSON.stringify(fit(prompt, script(prompt))) };
  if (/"className"/.test(prompt)) return { text: JSON.stringify(CLASS) };
  if (/"inputFormat"/.test(prompt)) return { text: JSON.stringify(fit(prompt, STDIN)) };
  return { text: JSON.stringify(fit(prompt, FN((prompt.match(/"fn": "(\w+)"/) || [])[1] || 'addAll'))) };
}
require.cache[require.resolve('../agent')] = { id: 'agent', filename: 'agent', loaded: true, exports: { askOnce } };

// a test may hold a run in the grader, or make the grader fail
const runner = require('./runner');
const realGrade = runner.grade;
let gate = null;
runner.grade = async (...a) => { if (gate) await gate(...a); return realGrade(...a); };
// the canned questions are nearly all the same: their reference and solver runs are done once per input list. Starting
// processes is what takes the time here. Your own code always goes through the real grader above.
const once = (f) => { const seen = new Map(); return (...a) => { const k = JSON.stringify(a); if (!seen.has(k)) seen.set(k, f(...a)); return seen.get(k); }; };
runner.runAll = once(runner.runAll);
runner.generateInputs = once(runner.generateInputs);
const { handle } = require('./sessions');
const { PLATFORMS } = require('./platforms');
const { planFor, briefFor } = require('./plan');
const { writeQuestion, testsFor, allowsLarge } = require('./author');
const { codeLines, fits, limitProblems, judge } = require('./difficulty');
const call = async (action, body) => handle('POST', action, new URLSearchParams(), body || {});
const get = async (id) => (await handle('GET', 'session', new URLSearchParams({ id }), {})).body.session;
async function until(id, states) { for (let i = 0; i < 600; i++) { const s = await get(id); if (states.includes(s.state)) return s; await new Promise((r) => { setTimeout(r, 25); }); } throw new Error('timed out waiting for ' + states); }
async function started(platform, format, lang = 'js') {
  const { body } = await call('create', { platform, format, lang });
  const s = await until(body.session.id, ['ready', 'failed']);
  assert.strictEqual(s.state, 'ready', s.why);
  return (await call('begin', { id: s.id })).body.session;
}
const done = async (id) => { await call('finish', { id }); return until(id, ['finished']); };
const GOOD = (fn) => `function ${fn}(a) { return a.reduce((x, y) => x + y, 0); }`;
const HALF = (fn) => `function ${fn}(a) { return a[0] % 2 ? a[0] + a[1] : -1; }`;
// the grader stops at the gate until the returned function is called (with a word: only for code that contains it)
const hold = (word = '') => { let open; const p = new Promise((r) => { open = r; }); gate = (lang, code) => (code.includes(word) ? p : null); return () => { gate = null; open(); }; };
// a copy of a saved test, changed and loaded from its file: what a restarted server (or an older version's file) looks like
let copies = 0;
function reloaded(id, edit) {
  const s = JSON.parse(fs.readFileSync(path.join(DIR, `${id}.json`), 'utf8'));
  s.id = `${id.slice(0, -4)}${(0xa000 + copies++).toString(16)}`;
  edit(s);
  fs.writeFileSync(path.join(DIR, `${s.id}.json`), JSON.stringify(s));
  return s.id;
}
const full = (r) => !r.none && r.passed === r.total;
// one question straight from the author, with a short time limit so that slow code fails quickly (not for the reference: a busy
// computer must not fail that)
const GCA_SLOT = (n) => planFor(PLATFORMS[0].formats[0])[n - 1];
const write = (answer, slot = GCA_SLOT(4)) => { script = answer; asked.length = 0; return writeQuestion({ ask: askOnce, slot, brief: '', limitMs: 4000, slowMs: 400 }).finally(() => { script = null; }); };
const BIG = (n, size) => `function generate(rand) { return Array.from({ length: ${n} }, () => [Array.from({ length: ${size} }, () => Math.floor(rand() * 100))]); }`;
const SLOW = 'function solution(nums) { /* SECRET-SLOW */ while (nums.length > 1000) {} let t = 0; for (const x of nums) t += x; return t; }';
const isRepair = (p) => /^The generator of large tests/.test(p);
const LARGE = (over) => ({ ...FN('solution'), constraints: ['1 ≤ n ≤ 10^5'], generator: BIG(9, 20000), slow: SLOW, ...over });
const realNow = Date.now;
const later = (ms) => { const t = realNow() + ms; Date.now = () => t; };

const tests = {
  async 'every platform and test can be written, started and finished'() {
    await Promise.all(PLATFORMS.flatMap((p) => p.formats.map(async (f) => {
      const s = await started(p.id, f.id);
      assert.ok(s.items.length >= f.slots.length, `${p.id}/${f.id}`);
      const e = await done(s.id);
      assert.ok(e.score.headline && Object.keys(e.score.items).length === e.items.length, `${p.id}/${f.id}`);
    })));
  },
  async 'nothing secret reaches the page before the end; everything does after'() {
    const { body } = await call('create', { platform: 'codesignal', format: 'gca', lang: 'js' });
    const ready = await until(body.session.id, ['ready']);
    assert.ok(!/Sum It|SECRET/.test(JSON.stringify(ready)), 'the questions show before the start');
    const s = (await call('begin', { id: ready.id })).body.session;
    const r = await call('run', { id: s.id, item: 'q1', lang: 'js', code: HALF('solution'), kind: 'submit' });
    assert.ok(/Sum It/.test(JSON.stringify(r.body)) && !/SECRET/.test(JSON.stringify(r.body)));
    assert.ok(!/SECRET/.test(JSON.stringify((await handle('GET', 'home', null, {})).body)));
    assert.ok(/SECRET-REF/.test(JSON.stringify(await done(s.id))));
  },
  async 'the slow solution never reaches the page, and the report says when speed was not proven'() {
    const s = await started('codesignal', 'gca');
    const id = reloaded(s.id, (x) => { Object.assign(x.questions.q1, { slow: SLOW, speedChecked: false }); x.questions.q2.speedChecked = true; });
    const now = await get(id);
    assert.ok(now.items[0].q.title && !/SECRET|speedChecked/.test(JSON.stringify(now)));
    const e = await done(id);
    assert.ok(!/SECRET-SLOW/.test(JSON.stringify(e)));
    assert.deepStrictEqual(e.items.map((i) => i.q.speedChecked), [false, true, undefined, undefined]);
  },
  async 'speed: a slow solution must fail the large tests, of which up to 8 are kept'() {
    const { ok, q } = await write(() => LARGE());
    assert.ok(ok && q.speedChecked === true && q.bigCount === 8 && !asked.some(isRepair));
    assert.ok(asked.some((p) => /Return 6-8 inputs/.test(p) && /longer than 0.4 seconds/.test(p)));
    const large = async (x) => (await testsFor(x, 0, 4000)).filter((t) => t.kind === 'large').length;
    assert.strictEqual(await large(q), 8);
    assert.strictEqual(await large({ ...q, bigCount: 3, slow: undefined, speedChecked: undefined }), 3, 'a question saved by an older version');
  },
  async 'speed: large tests that slow code passes are repaired, with the exact reason'() {
    const { q } = await write((p) => (isRepair(p) ? { generator: BIG(6, 20000) } : LARGE({ generator: BIG(6, 500) })));
    const [repair, ...more] = asked.filter(isRepair);
    assert.match(repair, /fast enough on 6 of the 6 generated inputs \(\d+ ms/);
    assert.ok(!more.length && q.speedChecked === true && q.bigCount === 6);
    const none = await write((p) => (isRepair(p) ? { generator: BIG(6, 20000), slow: SLOW } : LARGE({ generator: '', slow: '' })));
    assert.ok(asked.some((p) => isRepair(p) && /there is no generator/.test(p)) && none.q.speedChecked === true);
  },
  async 'speed: a slow solution that is wrong or hangs on small inputs proves nothing'() {
    const { q } = await write((p) => (isRepair(p) ? {} : LARGE({ slow: 'function solution(nums) { while (nums.length > 1000) {} return nums[0] === 9 ? 0 : nums[0] + nums[1]; }' })));
    assert.ok(q.speedChecked === false && asked.some((p) => isRepair(p) && /must be correct, but on hidden test/.test(p)));
  },
  async 'speed: what cannot be fixed is written again, and in the end accepted with a warning'() {
    let n = 0;
    const { ok, q } = await write((p) => { if (isRepair(p)) return { generator: 'function generate() { return oops; }' }; n += 1; return LARGE({ generator: BIG(6, 500) }); });
    assert.ok(ok && n === 3 && q.speedChecked === false && q.bigCount === 6, 'the generator that ran is kept');
    assert.strictEqual(asked.filter((p) => /THE LARGE TESTS DO NOT YET CATCH SLOW SOLUTIONS/.test(p)).length, 2);
    n = 0;
    const spare = await write((p) => { if (isRepair(p)) return {}; n += 1; return n === 1 ? LARGE({ generator: BIG(6, 500) }) : { title: 'broken' }; });
    assert.ok(spare.ok && spare.q.speedChecked === false, 'a sound question is not lost because its rewrite failed');
  },
  async 'speed: a question that is small by design passes at once, with no warning'() {
    const { ok, q } = await write(() => ({ ...FN('solution'), generator: '' }));
    assert.ok(ok && q.speedChecked === undefined && asked.length === 4, 'the author, the solver and two judges, nothing else');
  },
  async 'difficulty: a question that is too easy goes back with the direction, and is replaced'() {
    const answers = [900, 1730];
    judging = (p) => ({ text: JSON.stringify({ solution: 'one pass', rating: /second try/.test(p) ? answers[1] : answers[0] }) });
    try {
      let n = 0;
      const { ok, q } = await write(() => { n += 1; return { ...FN('solution'), statement: n === 1 ? 'Return the sum.' : 'Return the sum, second try.' }; });
      assert.ok(ok && n === 2);
      assert.deepStrictEqual([q.rating, q.difficultyOk, q.limitsOk, q.limitsWhy], [1900, true, true, undefined]);
      const back = asked.find((p) => /DOES NOT FIT ITS SLOT/.test(p));
      assert.match(back, /too easy for this slot: rated about 1070 on the ladder where "[^"]+" is 1655 and "[^"]+" is 2200, and it should be 1600-2200\. The solution the judge found: one pass/);
      assert.match(back, /Change the core task or its constraints/);
    } finally { judging = null; }
    const medium = { difficulty: 'medium' };
    assert.match(fits(medium, 2050), /too hard/);
    assert.deepStrictEqual([fits(medium, 2049), fits(medium, 1250), fits({ difficulty: 'easy' }, 600)], ['', '', '']);
  },
  async 'difficulty: the judge sees the statement only, twice, at medium effort'() {
    const seen = [];
    judging = (p) => { seen.push(p); return null; };
    try { await write(() => ({ ...FN('solution'), title: 'Quite A Title' })); } finally { judging = null; }
    assert.ok(seen.length === 2 && seen[0] === seen[1]);
    assert.ok(/Return the sum\./.test(seen[0]) && /Constraints\n- 1 ≤ n ≤ 1000/.test(seen[0]) && /Example 1/.test(seen[0]));
    assert.ok(!/Quite A Title|CodeSignal|General Coding|medium|Question 4|SECRET|let v0/i.test(seen[0]));
    let efforts = [];
    await judge(async (sys, p, o) => { efforts.push(o.effort); return { text: '{"rating": 1500}' }; }, FN('solution'));
    assert.deepStrictEqual(efforts, ['medium', 'medium']);
  },
  async 'difficulty: a judge that fails never blocks a question'() {
    const SMALL = () => ({ ...FN('solution'), generator: '' });
    const run = async (...replies) => { let i = 0; judging = () => replies[i++ % replies.length]; try { return await write(SMALL); } finally { judging = null; } };
    const rated = (n) => ({ text: JSON.stringify({ rating: n }) });
    const none = await run({ error: 'overloaded' }, { text: 'no idea' });
    assert.ok(none.ok && none.q.rating === undefined && none.q.difficultyOk === undefined && none.q.limitsOk === true);
    assert.strictEqual((await run(rated(9999), rated(0))).q.rating, undefined, 'a rating off the scale is ignored');
    assert.strictEqual((await run({ error: 'overloaded' }, rated(1700))).q.rating, 1870, 'the other call is used');
    assert.strictEqual((await run(rated(1600), rated(1701))).q.rating, 1821, 'the mean, corrected');
    const login = await run({ error: 'not signed in', needLogin: true }, rated(1700));
    assert.ok(!login.ok && login.needLogin);
  },
  async 'difficulty: bug-fix and four-level questions are not judged'() {
    asked.length = 0;
    const [bug, ica] = [await started('hackerrank', 'debug-mix'), await started('codesignal', 'ica')];
    assert.strictEqual(asked.filter((p) => /QUESTION TO PLACE/.test(p)).length, 2, 'only the one coding question');
    assert.deepStrictEqual((await done(bug.id)).items.map((i) => i.q.difficulty.verdict), ['kind', 'kind', 'fits']);
    assert.strictEqual((await done(ica.id)).items[0].q.difficulty.verdict, 'kind');
  },
  async 'difficulty: when nothing fits, the question with the fewest misses is used, then the closest one'() {
    const rounds = async (list) => {
      let n = 0;
      judging = (p) => ({ text: JSON.stringify({ rating: Number(p.match(/rated (\d+)/)[1]) - 170 }) });
      try { return { ...await write((p) => { if (isRepair(p)) return {}; const [rating, more] = list[n]; n += 1; return { ...FN('solution'), title: `Round ${n}`, statement: `Return the sum. rated ${rating}`, ...more }; }), n }; } finally { judging = null; }
    };
    const slow = { constraints: ['1 ≤ n ≤ 10^5'], generator: BIG(6, 500), slow: SLOW };
    const short = { reference: 'function solution(nums) { return nums.reduce((a, b) => a + b, 0); }' };
    const closest = await rounds([[1200, {}], [1400, {}], [900, {}]]);
    assert.ok(closest.ok && closest.n === 3 && closest.q.title === 'Round 2' && closest.q.difficultyOk === false && closest.q.rating === 1400);
    const fewest = await rounds([[1100, {}], [1440, slow], [1440, short]]);
    assert.strictEqual(fewest.q.title, 'Round 1', 'one miss beats two misses that are closer');
    const all = asked.filter((p) => /DOES NOT FIT ITS SLOT/.test(p)).at(-1);
    assert.ok(/DIFFICULTY: /.test(all) && /THE LARGE TESTS DO NOT YET CATCH/.test(all), 'everything goes back in one message');
    const last = await rounds([[1100, slow], [1900, slow], [1900, { title: 'broken', reference: '' }]]);
    assert.deepStrictEqual([last.q.title, last.q.difficultyOk, last.q.speedChecked, last.q.bigCount], ['Round 2', true, false, 6]);
    const small = await rounds([[1900, short], [1900, short], [1900, short]]);
    assert.ok(small.q.limitsOk === false && /only about 2 lines of code, and this slot calls for 25-35/.test(small.q.limitsWhy));
  },
  async 'size: lines that hold code are counted the same way in normal and in packed code'() {
    const normal = `// the sum of the positive ones
function f(a) {
  /* two
     lines */
  let t = 0;

  for (let i = 0; i < a.length; i++) {
    if (a[i] > 0) {
      t += a[i];
    }
  }
  return t;
}`;
    assert.strictEqual(codeLines(normal), 6);
    assert.strictEqual(codeLines(normal.replace(/\/\/.*/, '').replace(/\s*\n\s*/g, ' ')), 6);
    assert.strictEqual(codeLines(normal.replace(/\n/g, '\r\n')), 6);
    const count = (code, n) => assert.strictEqual(codeLines(code), n, code);
    count('a.sort((p, q) => { if (p.x !== q.x) return p.x - q.x; return p.y - q.y; });', 3);
    count('const o = { a: 1, b: { c: 2 } }; const { x, y } = o; return { x, y };', 3);
    count('const r = a\n  .map((x) => x + 1)\n  .join("");', 3);
    count('const s = "a; b; {c"; const r = t.replace(/[/;"]{2}/g, ";"); // x; y; z', 2);
    count('if (a) {\n  b();\n} else {\n  c();\n}', 4);
    count('\n  }\n);\n', 0);
    const slot = GCA_SLOT(1);        // 5-10 lines, 10 minutes
    const q = (lines, words) => ({ ...FN('f'), type: 'code', io: 'function', reference: `x();\n`.repeat(lines), statement: 'word '.repeat(words) });
    assert.deepStrictEqual(slot.lines, [5, 10]);
    assert.deepStrictEqual([2, 3, 16, 17].map((n) => limitProblems(slot, q(n, 50)).length), [1, 0, 0, 1]);
    assert.match(limitProblems(slot, q(8, 700))[0], /takes too long to read in a slot of 10 minutes: stay under 600/);
  },
  async 'difficulty: nothing about it reaches the page before the end'() {
    const s = await started('codesignal', 'gca');
    const id = reloaded(s.id, (x) => {
      Object.assign(x.questions.q1, { rating: 1987, difficultyOk: false, limitsOk: false, limitsWhy: 'SECRET-LIMITS' });
      Object.assign(x.questions.q2, { rating: 987, difficultyOk: false }); delete x.questions.q3.rating; delete x.questions.q3.difficultyOk;
      for (const k of ['rating', 'difficultyOk', 'limitsOk']) delete x.questions.q4[k];
    });
    assert.ok(!/1987|SECRET|difficulty|rating|limitsOk/i.test(JSON.stringify(await get(id))));
    const e = await done(id);
    assert.deepStrictEqual(e.items.map((i) => i.q.difficulty.verdict), ['harder', 'easier', 'unchecked', undefined]);
    assert.deepStrictEqual(e.items.map((i) => i.q.difficulty.size), ['SECRET-LIMITS', '', '', '']);
  },
  async 'which constraints allow large inputs'() {
    const params = [{ name: 'nums', type: 'integer[]', desc: 'the numbers' }, { name: 'k', type: 'integer', desc: 'the target' }, { name: 'nodes', type: 'integer', desc: 'the number of nodes' }];
    const large = (c) => allowsLarge({ constraints: [c], params });
    for (const c of ['1 ≤ n ≤ 10^5', '1 ≤ nums.length ≤ 100,000', '1 ≤ n ≤ 100000', '1 ≤ n ≤ 10⁵', '1 ≤ n ≤ 2 * 10^4', '1 ≤ n ≤ 2·10^5', '1 <= n <= 1e5', '1 ≤ n ≤ 10<sup>5</sup>', '$1 \\le n \\le 10^{5}$', '1 ≤ n ≤ 10**5',
      'N is an integer within the range [1..100,000]', '1 ≤ n, q ≤ 10^5', '1 ≤ nodes ≤ 10^5', '1 ≤ words[i].length ≤ 10^4', '1 ≤ n ≤ 10^5, 1 ≤ nums[i] ≤ 10^9', 'the sum of N over all test cases is at most 2 * 10^5', 'nums holds up to 10^5 elements', '1 ≤ n ≤ 100k']) assert.ok(large(c), c);
    for (const c of ['1 ≤ n ≤ 1000', '1 ≤ nums[i] ≤ 10^9', '1 ≤ nums[i] ≤ 10^6', '-10^5 ≤ A_i ≤ 10^5', 'each element of array A is an integer within the range [-1,000,000..1,000,000]', '1 ≤ k ≤ 10^6', '1 ≤ n ≤ 10^18', '1 ≤ n ≤ 9,999', 'nums contains only positive integers', '0 ≤ any value ≤ 100000']) assert.ok(!large(c), c);
  },
  async 'a hidden test never shows its input through an error message'() {
    const s = await started('codesignal', 'gca');
    const r = await call('run', { id: s.id, item: 'q1', lang: 'js', code: 'function solution(a) { if (a[1] === 41) throw new Error("LEAK" + a); return 3; }', kind: 'submit' });
    const rows = r.body.run.rows.filter((x) => x.kind !== 'example');
    assert.ok(rows.some((x) => x.error === 'Runtime error: Error') && !/LEAK/.test(JSON.stringify(rows)));
  },
  async 'CodeSignal: best submission counts, and the score follows the published table'() {
    const s = await started('codesignal', 'gca');
    const run = (item, code) => call('run', { id: s.id, item, lang: 'js', code, kind: 'submit' });
    await run('q1', GOOD('solution'));
    await run('q1', HALF('solution'));
    await run('q2', GOOD('solution'));
    await run('q4', GOOD('solution'));
    assert.strictEqual((await done(s.id)).score.headline, '500 / 600');
    const all = await started('codesignal', 'gca');
    for (const q of ['q1', 'q2', 'q3', 'q4']) await call('run', { id: all.id, item: q, lang: 'py', code: 'def solution(a):\n    return sum(a)', kind: 'submit' });
    assert.strictEqual((await done(all.id)).score.headline, '600 / 600');
  },
  async 'HackerRank: the last submission counts, an unsubmitted run counts, typed-only code does not'() {
    const s = await started('hackerrank', 'coding-3');
    const run = (item, kind, code) => call('run', { id: s.id, item, lang: 'js', code, kind });
    await run('q1', 'submit', GOOD(s.items[0].q.fn));
    await run('q1', 'submit', HALF(s.items[0].q.fn));
    await run('q2', 'run', GOOD(s.items[1].q.fn));
    await call('save', { id: s.id, item: 'q3', lang: 'js', code: GOOD(s.items[2].q.fn) });
    const e = await done(s.id);
    assert.ok(e.items[0].result.passed < e.items[0].result.total);
    assert.ok(e.items[1].result.auto && e.items[1].result.passed === e.items[1].result.total);
    assert.ok(e.items[2].result.none);
  },
  async 'HackerRank: a hidden test shows your own output, console and error, never the input or the answer'() {
    const s = await started('hackerrank', 'coding-2');
    const { fn } = s.items[0].q;
    const r = await call('run', { id: s.id, item: 'q1', lang: 'js', code: `function ${fn}(a) { console.log('mine'); if (a[0] === 7) throw new Error('my message'); return a[0] === 5 ? 777 : a.reduce((x, y) => x + y, 0); }`, kind: 'run' });
    const rows = r.body.run.rows.filter((x) => x.kind !== 'example');
    assert.ok(rows.length > 10 && rows.every((x) => !('input' in x) && !('want' in x) && !('note' in x) && x.logs[0] === 'mine'));
    assert.deepStrictEqual(rows.filter((x) => x.status === 'wrong').map((x) => x.got), ['777']);
    assert.match(rows.find((x) => x.status === 'error').error, /my message/);
    assert.ok(r.body.run.rows.some((x) => x.kind === 'example' && x.input && x.want));
  },
  async 'HireVue: a run uses the public tests only, and the private ones decide the score'() {
    const s = await started('hirevue', 'two');
    const run = (item, kind, code) => call('run', { id: s.id, item, lang: 'js', code, kind });
    const ONLY_PUBLIC = "console.log(require('fs').readFileSync(0, 'utf8').startsWith('1 2') ? 3 : 'no');";
    const r = (await run('q1', 'run', ONLY_PUBLIC)).body;
    assert.ok(r.run.examplesOnly && r.run.rows.length === 1 && r.run.passed === 1 && r.session.items[0].passed === undefined);
    const sent = (await run('q1', 'submit', ONLY_PUBLIC)).body;
    assert.ok(sent.run.received && !sent.run.rows.length && sent.run.passed === undefined);
    assert.strictEqual((await done(s.id)).score.items.q1.pct, 0);
  },
  async 'HireVue: at most 2 examples are public, the others are hidden tests, and none is dropped'() {
    const s = await started('hirevue', 'two');
    assert.ok(asked.some((p) => /"inputFormat"/.test(p) && /examples: 1-2,/.test(p)));
    const old = reloaded(s.id, (x) => { x.questions.q1.examples = [1, 2, 3, 4].map((n) => ({ args: [`${n} 2\n`], out: String(n + 2), explanation: '' })); });
    const now = await get(old);
    assert.ok(now.items[0].q.examples.length === 2 && !/"4 2/.test(JSON.stringify(now)));
    const TWO = "const t = require('fs').readFileSync(0, 'utf8'); console.log(t[0] < 3 && t[2] === '2' ? +t[0] + 2 : 'no');";
    const r = (await call('run', { id: old, item: 'q1', lang: 'js', code: TWO, kind: 'run' })).body.run;
    assert.deepStrictEqual([r.passed, r.total, r.rows.length], [2, 2, 2]);
    await call('run', { id: old, item: 'q1', lang: 'js', code: TWO, kind: 'submit' });
    const e = await done(old);
    const { rows, total, passed } = e.items[0].result;
    assert.deepStrictEqual([total, passed, rows.filter((x) => x.kind === 'example').length, rows.filter((x) => x.kind === 'hidden').length], [14, 2, 2, 12]);
    assert.ok(e.score.items.q1.pct === 0 && e.items[0].q.examples.length === 2);
  },
  async 'Coderbyte: a submitted challenge locks, and the call at the end of the starter code is left out of the run'() {
    const s = await started('coderbyte', 'three');
    const { fn, starter } = s.items[0].q;
    assert.ok(starter.js.endsWith(`// keep this function call here\nconsole.log(${fn}(readline()));\n`) && starter.py.endsWith(`# keep this function call here\nprint(${fn}(input()))\n`));
    for (const lang of ['js', 'py']) assert.deepStrictEqual((await call('check', { lang, code: starter[lang] })).body.errors, []);
    const code = { js: starter.js.replace(/return .*/, 'return nums.reduce((x, y) => x + y, 0);'), py: starter.py.replace(/return .*/, 'return sum(nums)') };
    for (const lang of ['js', 'py']) {
      const r = (await call('run', { id: s.id, item: 'q1', lang, code: code[lang], kind: 'run' })).body.run;
      assert.ok(r.passed === 1 && r.total === 1 && !r.rows[0].logs, JSON.stringify(r));
      assert.strictEqual((await call('run', { id: s.id, item: 'q1', lang, code: code[lang], kind: 'custom', input: [[4, 5]] })).body.run.rows[0].got, '9');
    }
    assert.ok((await call('run', { id: s.id, item: 'q1', lang: 'js', code: code.js, kind: 'submit' })).body.session.items[0].closed);
    assert.strictEqual((await call('run', { id: s.id, item: 'q1', lang: 'js', code: code.js, kind: 'submit' })).status, 409);
    assert.ok(full((await done(s.id)).items[0].result));
  },
  async 'unsubmitted code: untouched starter code in the last language does not hide the other language'() {
    const s = await started('codesignal', 'gca');
    const save = (item, lang, code) => call('save', { id: s.id, item, lang, code });
    const { starter } = s.items[0].q;
    await save('q1', 'js', GOOD('solution')); await save('q1', 'py', starter.py);
    await save('q2', 'js', GOOD('solution')); await save('q2', 'py', 'def solution(a):\n    return 0');
    await save('q3', 'js', starter.js); await save('q3', 'py', starter.py);
    const [q1, q2, q3] = (await done(s.id)).items.map((i) => i.result);
    assert.ok(q1.auto && q1.lang === 'js' && full(q1));
    assert.ok(q2.auto && q2.lang === 'py' && !full(q2), 'changed code in the last language is the one that counts');
    assert.ok(q3.none);
  },
  async 'Codility: no result after submitting, the task locks, unsubmitted code is graded'() {
    const s = await started('codility', 'two');
    const r = await call('run', { id: s.id, item: 'q1', lang: 'js', code: HALF('solution'), kind: 'submit' });
    assert.ok(r.body.run.received && !r.body.run.rows.length && r.body.run.passed === undefined && r.body.session.items[0].passed === undefined);
    assert.strictEqual((await call('run', { id: s.id, item: 'q1', lang: 'js', code: GOOD('solution'), kind: 'submit' })).status, 409);
    await call('save', { id: s.id, item: 'q2', lang: 'js', code: GOOD('solution') });
    const e = await done(s.id);
    assert.ok(e.items[1].result.auto && e.score.items.q2.correctness === 100 && e.score.items.q2.performance === 100);
  },
  async 'levels open one at a time, with names in each language\'s own style'() {
    const s = await started('codesignal', 'ica');
    assert.deepStrictEqual(s.items.map((i) => i.open), [true, false, false, false]);
    assert.ok(s.items[1].q === undefined);
    assert.strictEqual(s.items[0].q.byLang.js.methods[0].name, 'getV1');
    assert.strictEqual(s.items[0].q.byLang.py.methods[0].name, 'get_v1');
    assert.strictEqual((await call('run', { id: s.id, item: 'q1-l2', lang: 'js', code: 'x', kind: 'run' })).status, 400);
    const wrong = await call('run', { id: s.id, item: 'q1-l1', lang: 'js', code: 'class Box { getV1(x) { return 0; } }', kind: 'submit' });
    assert.strictEqual(wrong.body.session.items[1].open, false);
    const right = await call('run', { id: s.id, item: 'q1-l1', lang: 'py', code: 'class Box:\n    def get_v1(self, add_on):\n        return add_on + 1', kind: 'run' });
    assert.strictEqual(right.body.session.items[1].open, true);
    assert.strictEqual((await done(s.id)).score.headline, '1 of 4 levels');
  },
  async 'levels: descriptions use the same parameter names as the signature'() {
    const s = await started('codesignal', 'ica');
    const { js, py } = s.items[0].q.byLang;
    assert.deepStrictEqual([js.methods[0].params[0].name, js.methods[0].desc, py.methods[0].desc], ['addOn', 'Returns addOn + 1.', 'Returns add_on + 1.']);
    const id = reloaded(s.id, (x) => { x.questions.q1.levels[0].methods[0].params.push({ name: 'value', type: 'integer' }); x.questions.q1.levels[0].statement = 'The value of add_on, a value_added thing.'; });
    assert.strictEqual((await get(id)).items[0].q.byLang.js.statement, 'The value of addOn, a value_added thing.');
  },
  async 'levels: breaking an earlier level shows, and each test is counted once in the totals'() {
    const s = await started('codesignal', 'ica');
    const run = async (n, code) => (await call('run', { id: s.id, item: `q1-l${n}`, lang: 'js', code, kind: 'run' })).body;
    const box = (...m) => `class Box { ${m.map((x, i) => `getV${i + 1}(x) { return x + ${x}; }`).join(' ')} }`;
    const one = await run(1, box(1));
    assert.ok(one.run.total === 9 && !one.run.rows.some((r) => r.regression));
    const broken = await run(2, box(5, 2));
    const old = broken.run.rows.filter((r) => r.regression);
    assert.ok(old.length === 9 && old.every((r) => r.level === 1 && r.status === 'wrong') && broken.run.total === 18);
    assert.ok(broken.run.rows.find((r) => r.kind === 'example' && !r.regression).status === 'pass');
    assert.deepStrictEqual(broken.session.items.map((i) => i.open), [true, true, false, false]);
    const right = await run(2, box(1, 2));
    assert.ok(right.run.passed === 18 && right.session.items[2].open);
    const e = await done(s.id);
    assert.strictEqual(e.score.headline, '2 of 4 levels');
    assert.match(e.score.note, /^18 of 36 tests passed/);
    // a level passed before the earlier tests were part of it stays passed
    const before = reloaded(s.id, (x) => { Object.assign(x, { state: 'running', final: null, score: null, startedAt: realNow() }); Object.assign(x.best['q1-l2'], { passed: 9, total: 9 }); });
    assert.ok((await call('run', { id: before, item: 'q1-l2', lang: 'js', code: box(5, 2), kind: 'run' })).body.session.items[2].open);
  },
  async 'a final grading that keeps failing stops after 3 tries and can be started again'() {
    const s = await started('codesignal', 'gca');
    await call('run', { id: s.id, item: 'q1', lang: 'js', code: GOOD('solution'), kind: 'submit' });
    let tries = 0;
    gate = async () => { tries += 1; throw new Error('disk full'); };
    try {
      await call('finish', { id: s.id });
      for (let i = 0; i < 40; i++) { await get(s.id); await new Promise((r) => { setTimeout(r, 5); }); }
      const stuck = await get(s.id);
      assert.deepStrictEqual([tries, stuck.state, stuck.gradeError], [3, 'grading', 'disk full']);
    } finally { gate = null; }
    assert.strictEqual((await get(s.id)).state, 'grading', 'only the button starts it again');
    assert.strictEqual((await call('regrade', { id: s.id })).body.session.gradeError, undefined);
    assert.ok(full((await until(s.id, ['finished'])).items[0].result));
  },
  async 'one clock per question: submitting moves on, time moves on, no going back'() {
    const s = await started('coderpad', 'three');
    assert.deepStrictEqual(s.items.map((i) => i.open), [true, false, false]);
    const r = await call('run', { id: s.id, item: 'q1', lang: 'js', code: GOOD(s.items[0].q.fn), kind: 'submit' });
    assert.deepStrictEqual(r.body.session.items.map((i) => i.open), [false, true, false]);
    assert.strictEqual((await call('run', { id: s.id, item: 'q1', lang: 'js', code: 'x', kind: 'run' })).status, 400);
    const q2 = r.body.session;
    assert.strictEqual(Math.round((q2.deadline - q2.now) / 60000), 15);
    await call('save', { id: s.id, item: 'q2', lang: 'js', code: GOOD(q2.items[1].q.fn) });
    try {
      later(16 * 60000);
      assert.deepStrictEqual((await get(s.id)).items.map((i) => i.open), [false, false, true]);
      later(60 * 60000);
      await get(s.id);
    } finally { Date.now = realNow; }
    const e = await until(s.id, ['finished']);
    assert.strictEqual(e.endReason, 'time');
    assert.deepStrictEqual(e.items.map((i) => i.result.passed === i.result.total && !i.result.none), [true, true, false]);
  },
  async 'one clock per question: a submission that ends after its clock does not skip the next question'() {
    const s = await started('coderpad', 'three');
    const release = hold();
    try {
      const sent = call('run', { id: s.id, item: 'q1', lang: 'js', code: GOOD(s.items[0].q.fn), kind: 'submit' });
      later(10 * 60000 + 9000);
      assert.deepStrictEqual((await get(s.id)).items.map((i) => i.open), [false, true, false]);
      release();
      assert.deepStrictEqual((await sent).body.session.items.map((i) => i.open), [false, true, false], 'question 2 was skipped');
    } finally { release(); Date.now = realNow; }
    assert.deepStrictEqual((await done(s.id)).items.map((i) => full(i.result)), [true, false, false]);
  },
  async 'one clock per question: the next question runs while a late submission is still being graded'() {
    const s = await started('coderpad', 'three');
    const [a, b] = s.items.map((i) => i.q);
    const release = hold('SLOW-ONE');
    const run = (item, kind, code) => call('run', { id: s.id, item, lang: 'js', code, kind });
    try {
      const sent = run('q1', 'submit', `/* SLOW-ONE */ ${GOOD(a.fn)}`);
      assert.strictEqual((await run('q1', 'run', GOOD(a.fn))).status, 429, 'one run at a time on the same question');
      later(10 * 60000 + 9000);
      const second = b || (await get(s.id)).items[1].q;
      assert.strictEqual((await run('q2', 'run', GOOD(second.fn))).body.run.passed, 1);
      const r = await run('q2', 'submit', HALF(second.fn));
      assert.deepStrictEqual(r.body.session.items.map((i) => i.open), [false, false, true]);
      assert.strictEqual((await call('finish', { id: s.id })).body.session.state, 'grading');
      await new Promise((ok) => { setTimeout(ok, 150); });
      assert.strictEqual((await get(s.id)).state, 'grading', 'the final grading waits for the late submission');
      release();
      assert.match((await sent).body.error, /still counts/);
    } finally { release(); Date.now = realNow; }
    const e = await until(s.id, ['finished']);
    assert.deepStrictEqual(e.items.map((i) => [!!i.result.none, !!i.result.auto, full(i.result)]), [[false, false, true], [false, false, false], [true, false, false]]);
    assert.deepStrictEqual(e.runs.map((x) => `${x.item} ${x.kind}`).sort(), ['q1 submit', 'q2 run', 'q2 submit']);
    // with one clock for the whole test there is still one run at a time
    const free = await started('codesignal', 'gca');
    const open = hold();
    const first = call('run', { id: free.id, item: 'q1', lang: 'js', code: GOOD('solution'), kind: 'run' });
    assert.strictEqual((await call('run', { id: free.id, item: 'q2', lang: 'js', code: GOOD('solution'), kind: 'run' })).status, 429);
    open();
    assert.strictEqual((await first).status, 200);
  },
  async 'a submission still running at time-up counts, and the page is told so'() {
    for (const [platform, format, kind] of [['codesignal', 'gca', 'submit'], ['hackerrank', 'coding-2', 'submit'], ['hackerrank', 'coding-2', 'run']]) {
      const s = await started(platform, format);
      const release = hold();
      try {
        const sent = call('run', { id: s.id, item: 'q1', lang: 'js', code: GOOD(s.items[0].q.fn), kind });
        later(s.minutes * 60000 + 9000);
        assert.strictEqual((await get(s.id)).state, 'grading');
        release();
        const r = await sent;
        assert.strictEqual(r.status, 409);
        assert.ok(/time ran out/.test(r.body.error) && /still counts/.test(r.body.error) === (kind === 'submit'), r.body.error);
      } finally { release(); Date.now = realNow; }
      const e = await until(s.id, ['finished']);
      assert.ok(full(e.items[0].result), `${platform} ${kind}`);
      assert.strictEqual(e.runs.length, 1, 'the run is recorded once');
      assert.strictEqual(!!e.items[0].result.auto, kind === 'run');
    }
  },
  async 'a level run still going at time-up counts like a submission'() {
    const s = await started('codesignal', 'ica');
    const release = hold();
    try {
      const sent = call('run', { id: s.id, item: 'q1-l1', lang: 'js', code: 'class Box { getV1(x) { return x + 1; } }', kind: 'run' });
      await call('finish', { id: s.id });
      release();
      assert.match((await sent).body.error, /^The test ended during this run\. Your submission still counts/);
    } finally { release(); }
    const e = await until(s.id, ['finished']);
    assert.ok(full(e.items[0].result) && !e.items[0].result.auto);
  },
  async 'a submission cut off by a restart is graded at the end; older files without one still load'() {
    const cut = (code) => (x) => { x.startedAt -= x.minutes * 60000 + 9000; x.pending = { q1: { lang: 'js', code, at: x.startedAt + 1000 } }; };
    const best = await started('codesignal', 'gca');
    await call('run', { id: best.id, item: 'q1', lang: 'js', code: GOOD('solution'), kind: 'submit' });
    // 'best': the better of the two; 'last': the one that was cut off
    assert.ok(full((await until(reloaded(best.id, cut(HALF('solution'))), ['finished'])).items[0].result));
    assert.ok(full((await until(reloaded(best.id, (x) => { cut(GOOD('solution'))(x); x.best = {}; x.runs = []; }), ['finished'])).items[0].result));
    const last = await started('hackerrank', 'coding-2');
    const fn = last.items[0].q.fn;
    await call('run', { id: last.id, item: 'q1', lang: 'js', code: GOOD(fn), kind: 'submit' });
    const e = await until(reloaded(last.id, cut(HALF(fn))), ['finished']);
    assert.ok(e.items[0].result.passed > 0 && !full(e.items[0].result) && e.items[0].result.code === HALF(fn));
    // cut off, but the test is still running: a second try does not throw the first one away
    const again = reloaded(best.id, (x) => { x.pending = { q2: { lang: 'js', code: GOOD('solution'), at: x.startedAt } }; });
    await call('run', { id: again, item: 'q2', lang: 'js', code: HALF('solution'), kind: 'submit' });
    assert.ok(full((await done(again)).items[1].result));
    const old = reloaded(last.id, (x) => { delete x.pending; delete x.lastRun; });
    assert.strictEqual((await call('run', { id: old, item: 'q2', lang: 'js', code: GOOD(last.items[1].q.fn), kind: 'run' })).status, 200);
    assert.deepStrictEqual((await done(old)).items.map((i) => full(i.result)), [true, true]);
  },
  async 'the server ends the test when time is up, whatever the page does'() {
    const s = await started('codesignal', 'gca');
    try { later(71 * 60000); assert.strictEqual((await call('run', { id: s.id, item: 'q1', lang: 'js', code: GOOD('solution'), kind: 'submit' })).status, 409); } finally { Date.now = realNow; }
    const e = await until(s.id, ['finished']);
    assert.strictEqual(e.endedAt - e.startedAt, 70 * 60000);
  },
  async 'an author whose example is wrong is corrected or the test fails, never shipped'() {
    let n = 0;
    script = () => { n += 1; const q = FN('solution'); if (n < 2) q.examples[0].out = 99; return q; };
    try {
      const { body } = await call('create', { platform: 'codility', format: 'two', lang: 'js' });
      assert.strictEqual((await until(body.session.id, ['ready', 'failed'])).state, 'ready');
      assert.ok(n > 2 && asked.some((p) => /you gave the output 99, but your reference returns 3/.test(p)));
      script = () => { const q = FN('solution'); q.examples[0].out = 99; return q; };
      const bad = await call('create', { platform: 'codility', format: 'two', lang: 'js' });
      const failed = await until(bad.body.session.id, ['ready', 'failed']);
      assert.strictEqual(failed.state, 'failed');
      script = null;
      await call('retry', { id: failed.id });
      assert.strictEqual((await until(failed.id, ['ready', 'failed'])).state, 'ready');
    } finally { script = null; }
  },
  async 'a reference that disagrees with the independent solver is sent back'() {
    script = () => { const q = FN('solution'); q.reference = 'function solution(a) { return a.length === 2 && a[0] === 1 && a[1] === 2 ? 3 : 7; }'; q.generator = ''; return q; };
    try {
      const { body } = await call('create', { platform: 'codility', format: 'two', lang: 'js' });
      assert.strictEqual((await until(body.session.id, ['ready', 'failed'])).state, 'failed');
      assert.ok(asked.some((p) => /AN INDEPENDENT SOLVER/.test(p)));
    } finally { script = null; }
  },
  async 'an answer with text around its JSON is still read'() {
    const { parseJson } = require('./author');
    const code = 'function solution(a) { return { a }; }';
    assert.strictEqual(parseJson(`Here {it} is.\n\n${JSON.stringify({ unclear: [], code })}\nDone.`, 'code').code, code);
    assert.strictEqual(parseJson(`Fixed: ${JSON.stringify({ generator: 'g' })}`, 'generator').generator, 'g');
    assert.strictEqual(parseJson(`Oops {"title": "x", "approach": {"idea": "a", "signal": "b", "complexity": "c"}, broken`), null);
  },
  async 'the independent solver gets a second try, and the reason is kept when that fails too'() {
    const SMALL = () => ({ ...FN('solution'), generator: '' });
    try {
      for (const first of [{ error: 'overloaded' }, { text: 'sorry, no code' }]) {
        let n = 0;
        solver = () => { n += 1; return n === 1 ? first : null; };
        const { q } = await write(SMALL);
        assert.ok(q.checked === true && n === 2 && q.checkedWhy === undefined);
      }
      let n = 0;
      solver = () => { n += 1; return { error: 'overloaded' }; };
      const { ok, q } = await write(SMALL);
      assert.ok(ok && n === 2 && q.checked === false);
      assert.strictEqual(q.checkedWhy, 'overloaded');
      n = 0;
      solver = () => { n += 1; return { error: 'not signed in', needLogin: true }; };
      const out = await write(SMALL);
      assert.ok(!out.ok && out.needLogin && n === 1);
    } finally { solver = null; }
    const s = await started('codesignal', 'gca');
    const id = reloaded(s.id, (x) => { Object.assign(x.questions.q1, { checked: false, checkedWhy: 'SECRET-WHY' }); });
    assert.ok(!/SECRET-WHY|checkedWhy/.test(JSON.stringify(await get(id))));
    assert.strictEqual((await done(id)).items[0].q.checkedWhy, 'SECRET-WHY');
  },
  async 'a generator that does not work is repaired, so the large tests exist'() {
    script = (p) => { const q = FN('solution'); if (/^The generator of large tests/.test(p)) return { generator: q.generator }; q.generator = 'function generate() { return oops; }'; return q; };
    try {
      const s = await started('codility', 'two');
      await call('run', { id: s.id, item: 'q1', lang: 'js', code: GOOD('solution'), kind: 'submit' });
      assert.ok((await done(s.id)).items[0].result.rows.some((r) => r.kind === 'large'));
    } finally { script = null; }
  },
  async 'a reference that runs out of time on a large input is called that'() {
    script = (p) => { const q = FN('solution'); if (/^The generator of large tests/.test(p)) return { generator: '' }; q.reference = q.reference.replace('let t = 0;', 'let t = 0; if (nums.length >= 1000) for (;;);'); return q; };
    asked.length = 0;
    try { await writeQuestion({ ask: askOnce, slot: GCA_SLOT(4), brief: '', limitMs: 500 }); } finally { script = null; }
    assert.match(asked.find((p) => /^The generator of large tests/.test(p)) || '', /the reference itself runs out of the 0.5 s time limit/);
  },
  async 'the topic draw spreads out, and briefs name neither the person nor a favourite topic'() {
    for (const p of PLATFORMS) for (const f of p.formats) {
      f.slots.forEach((slot, k) => {
        const seen = {};
        for (let i = 0; i < 3000; i++) { const t = planFor(f)[k].topic; seen[t] = (seen[t] || 0) + 1; }
        assert.strictEqual(Object.keys(seen).length, slot.topics.length, `${p.id}/${f.id} slot ${k + 1}: a topic is never drawn`);
        assert.ok(Math.max(...Object.values(seen)) / 3000 < 0.34, `${p.id}/${f.id} slot ${k + 1}: one topic dominates`);
      });
      const b = briefFor(p, f, planFor(f)[0]);
      assert.ok(!/candidate's (log|weak|history)|\bgrid\b/i.test(b), b);
    }
  },
  async 'the topic draw avoids what the same question had lately, not what other questions had'() {
    const topics = ['a', 'b', 'c'].map((t) => ({ t, w: 1 }));
    const f = { io: 'function', slots: [1, 2].map((n) => ({ label: `Question ${n}`, difficulty: 'easy', topics })) };
    const seen = [new Set(), new Set()];
    for (let i = 0; i < 300; i++) { const [x, y] = planFor(f, [['a'], ['b']]); assert.notStrictEqual(x.topic, y.topic); seen[0].add(x.topic); seen[1].add(y.topic); }
    assert.deepStrictEqual(seen.map((x) => [...x].sort()), [['b', 'c'], ['a', 'c']]);
    // the caller passes the last 2 tests of the same format, question by question; titles go back 4 tests
    for (let i = 0; i < 5; i++) {
      const { body } = await call('create', { platform: 'codility', format: 'three', lang: 'js' });
      await until(body.session.id, ['ready']);
      const files = fs.readdirSync(DIR).filter((n) => /-codility-three-\w+\.json$/.test(n)).map((n) => JSON.parse(fs.readFileSync(path.join(DIR, n), 'utf8'))).sort((a, b) => b.createdAt - a.createdAt);
      files[0].slots.forEach((slot, k) => files.slice(1, 3).forEach((x) => assert.notStrictEqual(x.slots[k].topic, slot.topic)));
      assert.strictEqual(files[0].avoid.length, 3 * Math.min(4, files.length - 1));
    }
  },
  async 'bad requests are refused'() {
    assert.strictEqual((await call('create', { platform: 'nope', format: 'x' })).status, 400);
    assert.strictEqual((await call('begin', { id: '../../tracker' })).status, 404);
    const s = await started('codility', 'two');
    assert.strictEqual((await call('run', { id: s.id, item: 'q9', lang: 'js', code: 'x', kind: 'run' })).status, 400);
    assert.strictEqual((await call('run', { id: s.id, item: 'q1', lang: 'rb', code: 'x', kind: 'run' })).status, 400);
    assert.strictEqual((await call('constructor', { id: s.id })).status, 404);
    await call('delete', { id: s.id });
    assert.strictEqual((await call('begin', { id: s.id })).status, 404);
  },
};
(async () => {
  let bad = 0;
  const [part, of] = process.argv[2].split('/').map(Number);
  const mine = Object.entries(tests).filter(([name], i) => (process.argv[3] ? name.includes(process.argv[3]) : i % of === part - 1));
  for (const [name, f] of mine) {     // one after another: some of them move the clock
    try { await f(); console.log('ok   ' + name); } catch (e) { bad++; console.log('FAIL ' + name + '\n     ' + String(e.stack).split('\n').slice(0, 8).join('\n     ')); }
  }
  console.log(bad ? `${bad} failed` : `all ${mine.length} passed`);
  process.exit(bad ? 1 : 0);
})();
