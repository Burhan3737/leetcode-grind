// Tests for the critical-line drill: the bank itself, and the engine that runs one typed line.
// Run: node --test app/lines/lines.test.js
// All lines of one language run as one program in a single grade() call, so the whole bank costs a few processes.
const { describe, it } = require('node:test');
const assert = require('node:assert');
const { spawnSync } = require('node:child_process');
const diagnostics = require('node:diagnostics_channel');
const { grade, pyCommand } = require('../oa/runner');
const { getCatalog } = require('../catalog');
const BANK = require('./bank');
const { list, next, check, handle, fill, LIMIT_MS } = require('./lines');

const HAS_PY = !!pyCommand();
const LANGS = HAS_PY ? ['js', 'py'] : ['js'];
if (!HAS_PY) console.log('Python was not found: only the JavaScript tests run.');
const problem = (lc) => getCatalog().byLc[lc] || getCatalog().problems.find((p) => p.lc === lc);

// every process the runner starts from here on
const children = [];
diagnostics.subscribe('child_process', ({ process: child }) => children.push(child));

// other honest ways to write the line: every one must pass
const SAME = {
  js: {
    1: ['seen.set(nums[i], i)', '   seen.set( nums[i] , i ) ;  // for later', 'seen.set(target - need, i);', 'if (!seen.has(nums[i])) seen.set(nums[i], i);'],
    3: ['while (seen.has(ch) === true) {', 'while(seen.has(s[right])){', 'while (seen.size > 0 && seen.has(ch)) { // shrink'],
    424: ['while (right - left + 1 - maxCount > k) {', 'while (k < right - left + 1 - maxCount) {', 'while (right - left + 1 > maxCount + k) {', 'while (right - left - maxCount >= k) {', 'if (right - left + 1 - maxCount > k) {'],
    15: ['if (i && nums[i] == nums[i - 1]) {', 'if (i >= 1 && nums[i - 1] === nums[i]) {', 'if (nums[i] === nums[i - 1]) {', 'if (i > 0 && !(nums[i] > nums[i - 1])) {'],
    560: ['count += seen.get(prefix - k) ?? 0', 'count = count + (seen.get(prefix - k) || 0);', 'if (seen.has(prefix - k)) count += seen.get(prefix - k);', 'if (seen.has(prefix - k)) { count += seen.get(prefix - k); } // all of them'],
    739: ['while (waiting.length && temperatures[waiting[waiting.length - 1]] < temperatures[today]) {', 'while (waiting.length !== 0 && temperatures[waiting.at(-1)] < temperatures[today]) {', 'while (temperatures[today] > temperatures[waiting[waiting.length - 1]]) {'],
    875: ['hi = mid', 'hi=mid; // keep it', 'hi = Math.min(hi, mid);', '{ hi = mid; }'],
    153: ['if (nums[r] < nums[m]) {', 'if (nums[m] >= nums[r]) {', 'if (!(nums[m] <= nums[r])) {', 'if (nums[m] > nums[nums.length - 1]) {'],
    56: ['last[1] = Math.max(end, last[1])', 'if (end > last[1]) last[1] = end;', 'last[1] = end > last[1] ? end : last[1];', 'if (last[1] < end) { last[1] = end; }', 'merged[merged.length - 1][1] = Math.max(last[1], end);'],
    435: ['intervals.sort((x, y) => x[1] - y[1])', 'intervals.sort(([, a], [, b]) => a - b);', 'intervals = [...intervals].sort((a, b) => a[1] - b[1]);', 'intervals.sort((a, b) => a[1] - b[1] || a[0] - b[0]);', 'intervals.sort((a, b) => { return a[1] - b[1]; });'],
    253: ['events.sort((a, b) => a[0] === b[0] ? a[1] - b[1] : a[0] - b[0])', 'events.sort((a, b) => { if (a[0] !== b[0]) return a[0] - b[0]; return a[1] - b[1]; });', 'events.sort(([t1, c1], [t2, c2]) => (t1 - t2) || (c1 - c2));'],
    994: ['grid[nr][nc] = 2', 'grid[nr][nc] = 0;', 'grid[nr][nc]++;', 'grid[nr][nc] = grid[r][c]; // rotten'],
    210: ['if (!inDegree[nextCourse]) {', 'if (0 === inDegree[nextCourse]) {', 'if (inDegree[nextCourse] == 0){', 'if (inDegree[nextCourse] < 1) {', 'if (inDegree[nextCourse] <= 0) {'],
    547: ['parent[rootA] = rootB;', 'parent[rootB] = rootA', 'parent[find(b)] = find(a);', 'parent[rootB] = parent[rootA];'],
    53: ['cur = Math.max(cur + x, x)', 'cur = x + Math.max(cur, 0);', 'cur = cur > 0 ? cur + x : x;', 'if (cur < 0) cur = x; else cur += x;', 'if (cur > 0) { cur += x; } else { cur = x; }'],
    416: ['for (let s = target; x <= s; s -= 1) {', 'for (let s = target; s > x - 1; --s) {', 'for (let s = target; s >= 0; s--) {', 'for (var s = target; s >= x; s = s - 1) { // down'],
    1143: ['dp[i][j] = dp[i - 1][j - 1] + 1', 'dp[i][j]=dp[i-1][j-1]+1;', 'dp[i][j] = Math.max(dp[i][j], dp[i - 1][j - 1] + 1);'],
    78: ['res.push([...path])', 'res.push(path.slice(0));', 'res.push(Array.from(path));', 'res.push(path.concat()); // a copy', 'res[res.length] = [...path];'],
    55: ['reach = Math.max(i + nums[i], reach)', 'if (i + nums[i] > reach) reach = i + nums[i];', 'reach = reach > nums[i] + i ? reach : nums[i] + i;', 'if (reach < i + nums[i]) { reach = i + nums[i]; }'],
    981: ['if (timestamp >= time) {', 'if (!(time > timestamp)) {', 'if (time < timestamp || time === timestamp) {', 'if(time<=timestamp){ // early enough'],
  },
  py: {
    1: ['seen[nums[i]]=i', '   seen[ nums[i] ] = i   # for later', 'seen[target - need] = i', 'seen.update({nums[i]: i})', 'seen[nums[i]] = i;'],
    3: ['while ch in seen :', 'while s[right] in seen:', 'while (ch in seen):  # shrink', 'while len(seen) > 0 and ch in seen:'],
    424: ['while right - left + 1 - maxCount > k:', 'while k < right - left + 1 - maxCount:', 'while right - left + 1 > maxCount + k:', 'while right - left - maxCount >= k:', 'if right - left + 1 - maxCount > k:'],
    15: ['if i and nums[i] == nums[i - 1]:', 'if i >= 1 and nums[i - 1] == nums[i]:', 'if (i > 0) and (nums[i] == nums[i-1]):  # seen before'],
    560: ['count = count + seen.get(prefix - k, 0)', 'if prefix - k in seen: count += seen[prefix - k]', 'count += seen[prefix - k] if prefix - k in seen else 0', 'count += seen.get(prefix-k) or 0  # all of them'],
    739: ['while waiting and temperatures[today] > temperatures[waiting[-1]]:', 'while waiting and temperatures[waiting[-1]] < temperatures[today]:', 'while len(waiting) != 0 and temperatures[waiting[len(waiting) - 1]] < temperatures[today]:'],
    875: ['hi=mid', 'hi = mid  # keep it', 'hi = min(hi, mid)'],
    153: ['if nums[r] < nums[m]:', 'if nums[m] >= nums[r]:', 'if not nums[m] <= nums[r]:', 'if nums[m] > nums[-1]:'],
    56: ['last[1] = max(end, last[1])', 'if end > last[1]: last[1] = end', 'last[1] = end if end > last[1] else last[1]', 'merged[-1][1] = max(merged[-1][1], end)'],
    435: ['intervals.sort(key=lambda x: x[1])', 'intervals = sorted(intervals, key=lambda iv: iv[1])', 'intervals.sort(key = lambda iv: (iv[1], iv[0]))  # by end'],
    253: ['events = sorted(events)', 'events.sort(key=lambda e: (e[0], e[1]))', 'events.sort(key=lambda e: e)'],
    994: ['grid[nr][nc]=2', 'grid[nr][nc] = 0', 'grid[nr][nc] += 1', 'grid[nr][nc] = grid[r][c]  # rotten'],
    210: ['if not inDegree[nextCourse]:', 'if 0 == inDegree[nextCourse]:', 'if inDegree[nextCourse] < 1:', 'if inDegree[nextCourse] <= 0:'],
    547: ['parent[rootA] = rootB', 'parent[find(b)] = find(a)', 'parent[rootB] = parent[rootA]'],
    53: ['cur = max(cur + x, x)', 'cur = x + max(cur, 0)', 'cur = cur + x if cur > 0 else x'],
    416: ['for s in reversed(range(x, target + 1)):', 'for s in range(target, x-1, -1):  # down'],
    1143: ['dp[i][j] = dp[i - 1][j - 1] + 1', 'dp[i][j]=dp[i-1][j-1]+1', 'dp[i][j] = max(dp[i][j], dp[i - 1][j - 1] + 1)'],
    78: ['res.append(list(path))', 'res.append(path.copy())', 'res.append([*path])  # a copy', 'res.append(path + [])'],
    55: ['reach = max(i + nums[i], reach)', 'if i + nums[i] > reach: reach = i + nums[i]', 'reach = reach if reach > i + nums[i] else i + nums[i]'],
    981: ['if timestamp >= time:', 'if not time > timestamp:', 'if time < timestamp or time == timestamp:  # early enough'],
  },
};
// more lines that must fail: doing nothing, answers written for the first test only, and other slips
const MORE_WRONG = {
  js: {
    1: [';', 'if (nums[i] <= target) seen.set(nums[i], i);', 'return [0, 1];', 'seen.set(nums[i], i + 1);'],
    424: ['while (right - left + 1 - maxCount > k + 1) {'],
    15: ['if (triplets.length > 0 && nums[i] <= 0) {', 'if (triplets.length > 0) {'],
    560: [';', 'count += seen.get(prefix) || 0;', 'count += seen.get(prefix - k) || 1;'],
    56: [';', 'last[1] = Math.max(merged[0][1], end);', 'if (start !== last[0]) last[1] = Math.max(last[1], end);', 'merged.push([start, end]);', 'last[1] = last[1] + end;'],
    435: [';', 'intervals.reverse();', 'intervals.sort((a, b) => (a[0] + a[1]) - (b[0] + b[1]));'],
    253: [';', 'events.sort((a, b) => a[1] - b[1]);', 'events.sort((a, b) => b[0] - a[0] || a[1] - b[1]);'],
    994: [';'],
    547: [';', 'parent[a] = b;', 'parent[a] = rootB;', 'parent[b] = Math.min(rootA, rootB);'],
    53: [';', 'cur = x;', 'cur = Math.max(x, best + x);', 'cur = cur > 1 ? cur + x : x;'],
    416: ['for (let s = target; s >= x; s -= 2) {', 'for (let s = target; s >= x + 1; s--) {'],
    1143: [';', 'dp[i][j] = 1;', 'dp[i][j] = 1 + dp[i][j];', 'dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1]);'],
    78: [';', 'res.push(path.length);'],
    55: [';', 'if (nums[i] >= reach) reach = i + nums[i];', 'if (nums[i] > 1) reach = i + nums[i];', 'reach = Math.max(reach, i + nums[i] - 1);', 'reach = Math.max(reach, i + 1);', 'if (i + nums[i] > reach) reach += nums[i];', 'return true;', 'reach = nums.length;'],
  },
  py: {
    1: ['pass', 'if nums[i] <= target: seen[nums[i]] = i', 'return [0, 1]', 'seen[nums[i]] = i + 1'],
    424: ['while right - left + 1 - maxCount > k + 1:'],
    416: ['for s in range(target, x - 1, -2):', 'for s in range(target, 0, -1):', 'for s in range(target, x + 1, -1):'],
    15: ['if triplets and nums[i] <= 0:', 'if triplets:'],
    560: ['pass', 'count += seen.get(prefix, 0)', 'count += seen.get(prefix - k, 1)'],
    56: ['pass', 'last[1] = max(merged[0][1], end)', 'if start != last[0]: last[1] = max(last[1], end)', 'merged.append([start, end])'],
    435: ['pass', 'sorted(intervals, key=lambda iv: iv[1])', 'intervals.reverse()', 'intervals.sort(key=lambda iv: iv[0] + iv[1])', 'intervals.sort(key=sum)'],
    253: ['pass', 'events.sort(reverse=True)', 'events.sort(key=lambda e: e[1])'],
    994: ['pass'],
    547: ['pass', 'parent[a] = b', 'parent[a] = rootB', 'parent[b] = min(rootA, rootB)'],
    53: ['pass', 'cur = x', 'cur = max(x, best + x)', 'cur = cur + x if cur > 1 else x'],
    1143: ['pass', 'dp[i][j] = 1', 'dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1])'],
    78: ['pass', 'res.append(len(path))'],
    55: ['pass', 'if nums[i] >= reach: reach = i + nums[i]', 'if nums[i] > 1: reach = i + nums[i]', 'reach = max(reach, i + nums[i] - 1)', 'if i + nums[i] > reach: reach += nums[i]', 'return True', 'reach = len(nums)'],
  },
};

// many filled-in solutions as one program: run(n, args) calls solution n. Each has its own scope.
function together(lang, parts) {
  if (lang === 'js') {
    return `const all = [\n${parts.map((p) => `() => {\n${p.code}\nreturn ${p.entry.spec.fn};\n}`).join(',\n')}\n];
function run(n, isClass, args) {
  const f = all[n]();
  if (!isClass) return f(...args);
  const o = new f();
  return args.map(([m, ...a]) => { const r = o[m](...a); return r === undefined ? null : r; });
}`;
  }
  const inside = (code) => code.split('\n').map((l) => (l ? '    ' + l : l)).join('\n');
  return `${parts.map((p, n) => `def make_${n}():\n${inside(p.code)}\n    return ${p.entry.spec.fn}\n`).join('\n')}
def run(n, is_class, args):
    f = globals()[f"make_{n}"]()
    if not is_class:
        return f(*args)
    o = f()
    return [getattr(o, m)(*a) for m, *a in args]`;
}
// [{ entry, line }] -> for each one, the indexes of the tests it fails
async function failures(lang, lines) {
  const parts = lines.map(({ entry, line }) => ({ entry, code: fill(lang, entry, line) }));
  const tests = parts.flatMap(({ entry }, n) => entry.tests.map((t) => ({ args: [n, entry.spec.io === 'class', t.args], out: t.out })));
  const graded = await grade(lang, together(lang, parts), { io: 'function', fn: 'run' }, tests, LIMIT_MS);
  let at = 0;
  return parts.map(({ entry }) => graded.slice(at, at += entry.tests.length).flatMap((r, i) => (r.status === 'pass' ? [] : [i])));
}

describe('bank', () => {
  it('has 20 Must Do problems from at least 12 patterns, each one once', () => {
    assert.strictEqual(BANK.length, 20);
    assert.strictEqual(new Set(BANK.map((e) => e.lc)).size, 20);
    for (const e of BANK) assert.strictEqual(problem(e.lc)?.tier, 'must', e.lc);
    assert.ok(new Set(BANK.map((e) => problem(e.lc).pattern)).size >= 12);
  });
  it('has the blank once, alone on its line, and prompts without code in them', () => {
    for (const e of BANK) {
      for (const [lang, token] of [['js', '/*LINE*/'], ['py', '#LINE#']]) {
        assert.strictEqual(e[lang].code.split(token).length, 2, `${e.lc} ${lang}`);
        assert.ok(e[lang].code.split('\n').some((l) => l.trim() === token), `${e.lc} ${lang}`);
        assert.ok(!e[lang].code.includes(e[lang].answer), `${e.lc} ${lang}: the answer is visible`);
        assert.ok(new Set(e[lang].wrong).size >= 2, `${e.lc} ${lang}`);
      }
      assert.doesNotMatch(e.prompt, /[=<>[\](){}+*`]/, e.lc);
      assert.ok(e.why.length > 40, e.lc);
      assert.ok(e.tests.length >= 3 && e.tests.length <= 8, `${e.lc}: an endless loop costs the time limit on every test`);
    }
  });
  for (const lang of LANGS) {
    it(`${lang}: every answer and every honest variant passes, every wrong line fails`, async () => {
      const good = BANK.flatMap((entry) => [entry[lang].answer, ...SAME[lang][entry.lc]].map((line) => ({ entry, line })));
      const wrong = BANK.flatMap((entry) => [...entry[lang].wrong, ...(MORE_WRONG[lang][entry.lc] || [])].map((line) => ({ entry, line })));
      const failed = await failures(lang, [...good, ...wrong]);
      const name = ({ entry, line }) => `${entry.lc}: ${line}`;
      assert.deepStrictEqual(good.flatMap((g, i) => (failed[i].length ? [`${name(g)} fails test ${failed[i]}`] : [])), []);
      assert.deepStrictEqual(wrong.filter((_, i) => !failed[good.length + i].length).map(name), []);
    });
  }
});

describe('list and next', () => {
  it('gives what the page needs and leaks nothing', () => {
    for (const lang of ['js', 'py']) {
      const items = list(lang);
      assert.strictEqual(items.length, 20);
      for (const item of items) {
        assert.deepStrictEqual(Object.keys(item).sort(), ['code', 'diff', 'lc', 'pattern', 'prompt', 'slug', 'title', 'token']);
        assert.ok(item.code.includes(item.token) && item.title && item.slug && item.pattern);
      }
      for (const e of BANK) {
        const text = Object.values(items.find((i) => i.lc === e.lc)).join('\n');
        for (const secret of [e.why, e[lang].answer]) assert.ok(!text.includes(secret), `${e.lc}: ${secret}`);
      }
    }
    assert.throws(() => list('rb'), { status: 400 });
  });
  it('goes through all problems once without the same pattern twice in a row', () => {
    for (let round = 0; round < 200; round++) {
      const seen = [];
      while (seen.length < BANK.length) {
        const item = next('js', seen);
        assert.ok(!seen.includes(item.lc), 'a problem came back too early');
        if (seen.length) assert.notStrictEqual(item.pattern, problem(seen.at(-1)).pattern, seen.join());
        seen.push(item.lc);
      }
      // everything was seen: start again, with the one seen longest ago that has another pattern
      const again = next('js', seen);
      assert.ok(seen.indexOf(again.lc) < 2);
      assert.notStrictEqual(again.pattern, problem(seen.at(-1)).pattern);
    }
  });
  it('copes with unknown numbers, and repeats a pattern only when nothing else is left', () => {
    assert.ok(next('py', ['9999', null, 3]).code.includes('#LINE#'));
    const sliding = ['3', '424'];
    const rest = BANK.map((e) => e.lc).filter((lc) => !sliding.includes(lc));
    assert.strictEqual(next('js', [...rest, '3']).lc, '424');
    assert.throws(() => next('rb', []), { status: 400 });
  });
});

describe('check', () => {
  const noSecrets = (r) => assert.ok(!('answer' in r) && !('why' in r), JSON.stringify(r));
  const entry = (lc) => BANK.find((e) => e.lc === lc);

  for (const lang of LANGS) {
    const js = lang === 'js';
    it(`${lang}: a right line passes and brings the answer and the reason`, async () => {
      const r = await check(lang, '78', js ? '  res.push([...path])  // copy' : '  res.append([*path])  # copy');
      assert.deepStrictEqual(r, { ok: true, status: 'pass', answer: entry('78')[lang].answer, why: entry('78').why });
    });
    it(`${lang}: a wrong line shows the failing input, and the answer only on request`, async () => {
      const line = entry('78')[lang].wrong[0];
      const r = await check(lang, '78', line);
      assert.strictEqual(r.status, 'wrong');
      assert.strictEqual(r.ok, false);
      assert.deepStrictEqual(r.failing, { args: [[1, 2, 3]], expected: entry('78').tests[0].out, got: [[], [], [], [], [], [], [], []] });
      noSecrets(r);
      const shown = await check(lang, '78', line, { reveal: true });
      assert.strictEqual(shown.ok, false);
      assert.strictEqual(shown.answer, entry('78')[lang].answer);
      assert.strictEqual(shown.why, entry('78').why);
    });
    it(`${lang}: a syntax error gives a short message with the line`, async () => {
      const r = await check(lang, '78', js ? 'res.push(path.slice(;' : 'res.append(path[:)');
      assert.strictEqual(r.status, 'syntax');
      assert.match(r.message, js ? /^SyntaxError: .*\(line 5\)$/ : /^SyntaxError: .*\(line 6\)$/);
      assert.ok(!('failing' in r));
      noSecrets(r);
    });
    it(`${lang}: an exception names the error and the input`, async () => {
      const r = await check(lang, '78', 'res.nope.push(1)');
      assert.strictEqual(r.status, 'error');
      assert.match(r.message, js ? /^TypeError: .*\(line 5\)$/ : /^AttributeError: .*\(line 6\)$/);
      assert.deepStrictEqual(r.failing, { args: [[1, 2, 3]], expected: entry('78').tests[0].out });
      noSecrets(r);
    });
    it(`${lang}: an endless loop is stopped, and no process stays behind`, async () => {
      const r = await check(lang, '78', js ? 'while (true) {}' : 'while True: pass');
      assert.strictEqual(r.status, 'tle');
      assert.match(r.message, /2 seconds/);
      assert.deepStrictEqual(r.failing.args, [[1, 2, 3]]);
      noSecrets(r);
      assert.ok(children.length > 0);
      assert.ok(children.every((c) => c.exitCode !== null || c.signalCode !== null), 'a process is still running');
    });
    it(`${lang}: a huge print or a huge result does no harm`, async () => {
      const loud = await check(lang, '78', js ? 'console.log("x".repeat(1e5)); res.push([...path]);' : 'print("x" * 10**5); res.append(path[:])');
      assert.strictEqual(loud.status, 'pass');
      if (!js) assert.match((await check('py', '78', 'if len(path) == 3: print("x" * 8500000)')).message, /too large/);   // printed once
      const big = await check(lang, '78', js ? 'res.push("x".repeat(3000));' : 'res.append("x" * 3000)');
      assert.strictEqual(big.status, 'wrong');
      assert.ok(!('got' in big.failing));
      assert.match(big.message, /too long/);
      assert.ok(JSON.stringify(big).length < 3000);
    });
  }
  it('js: a block line without its { says so, and a function the sandbox lacks is named as such', async () => {
    const open = await check('js', '739', 'while (waiting.length && temperatures[today] > temperatures[waiting.at(-1)])');
    assert.strictEqual(open.status, 'syntax');
    assert.match(open.message, /^SyntaxError: .* \(line \d+\)\. This line has to open the block with \{\.$/);
    noSecrets(open);
    // a line that has its {, or a blank that opens no block, gets no such hint
    for (const [lc, line] of [['739', 'while (waiting.length && ) {'], ['78', 'res.push(path.slice(;']]) {
      const r = await check('js', lc, line);
      assert.strictEqual(r.status, 'syntax');
      assert.doesNotMatch(r.message, /open the block/);
    }
    assert.match((await check('js', '78', 'res.push(structuredClone(path));')).message, /^structuredClone is not available here\. .*\(line 5\)$/);
    assert.match((await check('js', '78', 'res.push(copyOf(path));')).message, /^ReferenceError: copyOf is not defined \(line 5\)$/);
  });
  it('the line is put in as it is: no replacement patterns, no second blank, no way out of the sandbox', async () => {
    assert.ok(fill('js', entry('78'), "$& $' $1 /*LINE*/").includes("    $& $' $1 /*LINE*/\n"));
    for (const line of ['/*LINE*/', '} function subsets() {', '}}} const x = {', 'process.exit(0);', 'require("fs").writeFileSync("x", "y");']) {
      const r = await check('js', '78', line);
      assert.strictEqual(r.ok, false, line);
      noSecrets(r);
    }
  });
  it('refuses long lines, line breaks, empty lines, other types, unknown problems and languages, without running them', async () => {
    const right = entry('1').js.answer;
    const pad = (n) => right + ' //'.padEnd(n - right.length, 'x');
    for (const [args, message] of [
      [['js', '1', pad(301)], /300/], [['js', '1', right + '\n'], /one line/], [['js', '1', '\r' + right], /one line/], [['js', '1', right + '\u2028'], /one line/],
      [['js', '1', '   '], /Type/], [['js', '1', undefined], /Type/], [['js', '1', { a: 1 }], /Type/],
      [['js', '9999', right], /problem/], [['js', '__proto__', right], /problem/], [['js', undefined, right], /problem/], [['rb', '1', right], /js or py/], [['constructor', '1', right], /js or py/],
    ]) {
      const r = await check(...args);
      assert.strictEqual(r.status, 'refused');
      assert.strictEqual(r.ok, false);
      assert.match(r.message, message);
      noSecrets(r);
    }
    assert.strictEqual(pad(300).length, 300);
    assert.strictEqual((await check('js', 1, pad(300))).status, 'pass');
  });
  it('shows the answer without a line when asked', async () => {
    assert.deepStrictEqual(await check('py', '1', '', { reveal: true }), { ok: false, status: 'revealed', answer: entry('1').py.answer, why: entry('1').why });
    noSecrets(await check('js', '1', '', { reveal: 'yes' }));
    const long = await check('js', '1', 'x'.repeat(301), { reveal: true });
    assert.deepStrictEqual([long.status, long.answer], ['refused', entry('1').js.answer]);
  });
  it('without Python it says so, in the words of the runner', () => {
    const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => k.toLowerCase() !== 'path'));
    const code = `require(${JSON.stringify(require.resolve('./lines'))}).check('py', '1', 'seen[nums[i]] = i').then((r) => console.log(JSON.stringify(r)))`;
    const run = spawnSync(process.execPath, ['-e', code], { env: { ...env, PATH: '' }, encoding: 'utf8', windowsHide: true });
    const r = JSON.parse(run.stdout);
    assert.deepStrictEqual(r, { ok: false, status: 'no-python', message: 'Python was not found on this computer (install it, or switch to JavaScript).' });
  });
});

describe('handle', () => {
  const post = (body) => handle('POST', 'check', null, body);
  it('runs one check at a time, and is free again afterwards', async () => {
    const body = { lang: 'js', lc: '78', line: 'res.push([...path]);' };
    const both = await Promise.all([post(body), post(body), post({ lang: 'js', lc: '1', reveal: true }), post(body)]);
    assert.deepStrictEqual(both.map((r) => r.status), [200, 429, 200, 429]);   // showing an answer runs nothing, so it does not wait
    assert.strictEqual(both[1].body.status, 'busy');
    assert.match(both[1].body.error, /still/);
    assert.strictEqual((await post(body)).status, 200);
  });
  it('gives a status code that fits, and a next problem that was not seen', async () => {
    const query = (s) => new URLSearchParams(s);
    const all = handle('GET', '', query('lang=py&seen=1,3'), {});
    const { status, body } = await all;
    assert.strictEqual(status, 200);
    assert.strictEqual(body.items.length, 20);
    assert.ok(body.items.some((i) => i.lc === body.next) && !['1', '3', '424'].includes(body.next));
    assert.strictEqual((await handle('GET', '', query(''), {})).status, 400);
    assert.strictEqual((await post({ lang: 'js', lc: '9999', line: 'x' })).status, 404);
    const long = await post({ lang: 'js', lc: '1', line: 'x'.repeat(301) });
    assert.strictEqual(long.status, 400);
    assert.strictEqual(long.body.status, 'refused');
    assert.strictEqual(long.body.error, long.body.message);
    assert.strictEqual((await handle('POST', 'nope', null, {})).status, 404);
  });
});
