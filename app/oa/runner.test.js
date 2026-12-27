// Tests for the OA simulator's code runner (the "compiler"): node app/oa/runner.test.js
const assert = require('assert');
const { grade, runAll, generateInputs, check, same, sameText, pyCommand } = require('./runner');
const { starter, withoutCall, untouched } = require('./starter');

const FN = { io: 'function', fn: 'solution' };
const IN = { io: 'stdin', fn: '' };
const cases = [];
const test = (name, f) => cases.push([name, f]);
const HAS_PY = !!pyCommand();
const LANGS = HAS_PY ? ['js', 'py'] : ['js'];
if (!HAS_PY) console.log('Python was not found: only the JavaScript tests run.');
const statuses = async (lang, code, spec, tests, limit) => (await grade(lang, code, spec, tests, limit)).map((r) => r.status);

const SUM = { js: 'function solution(a, b) { console.log("hi", a); return a + b; }', py: 'def solution(a, b):\n    print("hi", a)\n    return a + b' };
const BAD = { js: 'function solution(a) {\n  return a.nope.x;\n}', py: 'def solution(a):\n    return a.nope' };
const LOOP = { js: 'function solution(n) { while (n === 1) {} return n; }', py: 'def solution(n):\n    while n == 1:\n        pass\n    return n' };
const SYNTAX = { js: 'function solution(a) {\n  return a +;\n}', py: 'def solution(a)\n    return a' };
const BANK = {
  js: 'class Bank { constructor() { this.m = {}; } add(id, n) { this.m[id] = (this.m[id] || 0) + n; return this.m[id]; } get(id) { return id in this.m ? this.m[id] : null; } }',
  py: 'class Bank:\n    def __init__(self):\n        self.m = {}\n    def add(self, id, n):\n        self.m[id] = self.m.get(id, 0) + n\n        return self.m[id]\n    def get(self, id):\n        return self.m.get(id)',
};
for (const l of LANGS) {
  test(`${l}: function questions pass, fail and capture console output`, async () => {
    const r = await grade(l, SUM[l], FN, [{ args: [1, 2], out: 3 }, { args: [1, 2], out: 4 }]);
    assert.deepStrictEqual(r.map((x) => x.status), ['pass', 'wrong']);
    assert.deepStrictEqual(r[0].logs, ['hi 1']);
    assert.strictEqual(r[1].got, 3);
  });
  test(`${l}: a function may have any name, also one the runner uses itself`, async () => {
    for (const fn of ['f', 'r', 'o', 'fn', 'args', 'res']) {
      assert.deepStrictEqual(await statuses(l, l === 'js' ? `function ${fn}(a) { return a + 1; }` : `def ${fn}(a):\n    return a + 1`, { io: 'function', fn }, [{ args: [1], out: 2 }]), ['pass'], fn);
    }
  });
  test(`${l}: a runtime error names the line`, async () => {
    const [r] = await grade(l, BAD[l], FN, [{ args: [5], out: 1 }]);
    assert.strictEqual(r.status, 'error');
    assert.match(r.error, /line 2/);
  });
  test(`${l}: an infinite loop costs one test only`, async () => {
    assert.deepStrictEqual(await statuses(l, LOOP[l], FN, [{ args: [1], out: 1 }, { args: [2], out: 2 }, { args: [3], out: 3 }], 600), ['tle', 'pass', 'pass']);
  });
  test(`${l}: syntax errors are reported with their line, without running`, async () => {
    const e = await check(l, SYNTAX[l]);
    assert.strictEqual(e.length, 1);
    assert.strictEqual(e[0].line, l === 'js' ? 2 : 1);
    assert.deepStrictEqual(await check(l, SUM[l]), []);
    const [r] = await grade(l, SYNTAX[l], FN, [{ args: [5], out: 1 }]);
    assert.match(r.error, /Your code does not run/);
  });
  test(`${l}: class questions run a list of calls on one fresh object per test`, async () => {
    const spec = { io: 'class', fn: 'Bank' };
    const calls = [['add', 'a', 5], ['add', 'a', 2], ['get', 'a'], ['get', 'z']];
    assert.deepStrictEqual(await statuses(l, BANK[l], spec, [{ args: calls, out: [5, 7, 7, null] }, { args: calls, out: [5, 7, 7, null] }]), ['pass', 'pass']);
    const [r] = await grade(l, BANK[l], spec, [{ args: [['nope']], out: [1] }]);
    assert.match(r.error, /no method named nope/);
  });
}

const STDIN_JS = {
  'fs.readFileSync(0)': "const [n, ...a] = require('fs').readFileSync(0, 'utf8').split(/\\s+/).map(Number); console.log(a.slice(0, n).reduce((x, y) => x + y, 0));",
  '/dev/stdin': "const t = require('fs').readFileSync('/dev/stdin').toString().trim().split('\\n'); console.log(t[1].split(' ').reduce((x, y) => x + +y, 0));",
  'process.stdin events': "let s = ''; process.stdin.resume(); process.stdin.setEncoding('utf8'); process.stdin.on('data', (c) => { s += c; }); process.stdin.on('end', () => { console.log(s.split('\\n')[1].split(' ').reduce((x, y) => x + +y, 0)); });",
  'readline line events': "const rl = require('readline').createInterface({ input: process.stdin }); const l = []; rl.on('line', (x) => l.push(x)).on('close', () => { process.stdout.write(String(l[1].split(' ').reduce((x, y) => x + +y, 0)) + '\\n'); });",
  'for await over readline': "(async () => { const l = []; for await (const x of require('readline').createInterface({ input: process.stdin })) l.push(x); console.log(l[1].split(' ').reduce((x, y) => x + +y, 0)); })();",
};
const STDIN_PY = {
  'input()': 'n = int(input())\nprint(sum(map(int, input().split())))',
  'sys.stdin.read': 'import sys\nd = sys.stdin.read().split()\nprint(sum(map(int, d[1:])))',
  'sys.stdin.buffer': 'import sys\nd = sys.stdin.buffer.read().split()\nsys.stdout.write(str(sum(map(int, d[1:]))) + "\\n")',
  'open(0)': 'd = open(0).read().split()\nprint(sum(map(int, d[1:])))',
  '__main__ guard': 'def main():\n    input()\n    print(sum(map(int, input().split())))\nif __name__ == "__main__":\n    main()',
};
const SUMS = [{ args: ['3\n1 2 3\n'], out: '6' }, { args: ['2\n10 20'], out: '30\n' }];
for (const [k, code] of Object.entries(STDIN_JS)) test(`js stdin: ${k}`, async () => assert.deepStrictEqual(await statuses('js', code, IN, SUMS), ['pass', 'pass']));
if (HAS_PY) for (const [k, code] of Object.entries(STDIN_PY)) test(`py stdin: ${k}`, async () => assert.deepStrictEqual(await statuses('py', code, IN, SUMS), ['pass', 'pass']));
test('js stdin: a rejected async main is an error, on its own test only', async () => {
  const code = "(async () => { const t = require('fs').readFileSync(0, 'utf8'); if (t[0] === '3') throw new Error('boom'); console.log(30); })();";
  assert.deepStrictEqual(await statuses('js', code, IN, SUMS), ['error', 'pass']);
});
test('js stdin: an endless async loop is stopped', async () => {
  assert.deepStrictEqual(await statuses('js', '(async () => { for (;;) await 0; })();', IN, [SUMS[0]], 500), ['tle']);
});

test('js: code cannot reach the real process, files or eval', async () => {
  const tries = [
    'function solution() { return typeof process === "undefined" && typeof require === "undefined"; }',
    'function solution() { try { return !this.constructor.constructor("return process")(); } catch { return true; } }',
    'function solution() { try { eval("1"); return false; } catch { return true; } }',
  ];
  for (const t of tries) assert.deepStrictEqual(await statuses('js', t, FN, [{ args: [], out: true }]), ['pass'], t);
  const [r] = await grade('js', "require('fs').readFileSync('C:/Windows/win.ini')", IN, [{ args: [''], out: '' }]);
  assert.match(r.error, /not allowed/);
  const [c] = await grade('js', "require('child_process')", IN, [{ args: [''], out: '' }]);
  assert.match(c.error, /Cannot find module/);
});
if (HAS_PY) test('py: code cannot open files, start programs or use the network', async () => {
  for (const body of ['open(__file__ if "__file__" in globals() else "x.txt", "w")', 'import subprocess', 'import os; os.listdir(".")', 'import socket']) {
    for (const spec of [FN, IN]) {
      const code = spec === FN ? `def solution():\n    ${body}\n    return 1` : `${body}\nprint(1)`;
      const [r] = await grade('py', code, spec, [{ args: spec === FN ? [] : [''], out: 1 }]);
      assert.strictEqual(r.status, 'error', body);
    }
  }
});
test('the big-input generator is repeatable for a seed', async () => {
  const g = 'function generate(rand) { return [[Array.from({ length: 1000 }, () => Math.floor(rand() * 1e6))]]; }';
  const [a, b] = await Promise.all([generateInputs(g, 7), generateInputs(g, 7)]);
  assert.strictEqual(a.inputs[0][0].length, 1000);
  assert.deepStrictEqual(a, b);
});
test('a generator may return more than one 8 MB line of inputs', async () => {
  const g = 'function generate() { return Array.from({ length: 8 }, () => [Array.from({ length: 150000 }, () => 1000000007)]); }';
  assert.strictEqual((await generateInputs(g, 7)).inputs.length, 8);
});
const CB = { io: 'function', fn: 'ArrayChallenge', params: [{ name: 'arr' }] };
test('Coderbyte: the closing call is taken out, line numbers stay, everything else is left alone', async () => {
  const call = { js: 'console.log(ArrayChallenge(readline()));', py: 'print(ArrayChallenge(input()))' };
  for (const l of LANGS) {
    const code = starter(CB, l, 'coderbyte');
    assert.ok(code.includes(call[l]) && !withoutCall(CB, l, 'coderbyte', code).includes(call[l]));
    assert.strictEqual(withoutCall(CB, l, 'plain', code), code);
    // an error below the call still names its own line, also in a file with Windows line ends
    const late = `${call[l]}\n\n${l === 'js' ? 'function ArrayChallenge(arr) {\n  return arr.nope.x;\n}' : 'def ArrayChallenge(arr):\n    return arr.nope'}`;
    for (const text of [late, late.replace(/\n/g, '\r\n')]) assert.match((await grade(l, withoutCall(CB, l, 'coderbyte', text), CB, [{ args: [[1]], out: 1 }]))[0].error, /line 4/);
    assert.ok(untouched(CB, l, 'coderbyte', code) && untouched(CB, l, 'coderbyte', code.replace(/\n/g, '\r\n')) && !untouched(CB, l, 'coderbyte', code.replace('return arr', 'return 1')));
  }
  for (const other of ['console.log(ArrayChallenge([1]));', 'x = console.log(ArrayChallenge(readline()));', 'console.log(Other(readline()));']) assert.strictEqual(withoutCall(CB, 'js', 'coderbyte', other), other);
});
test('comparisons: exact integers, tolerant decimals, printed text ignores trailing space', async () => {
  assert.ok(same([1, [2]], [1, [2]]) && !same(1, 2) && !same([1], [1, 2]) && same(0.1 + 0.2, 0.3) && !same('1', 1));
  assert.ok(sameText('a \nb\n\n', 'a\nb') && !sameText('a b', 'a  b'));
});
test('a run with no tests is fine', async () => assert.deepStrictEqual(await runAll('js', '', FN, []), []));

(async () => {
  const only = process.argv[2] || '';
  let bad = 0;
  const run = cases.filter(([n]) => n.includes(only));
  // four at a time: each test starts its own processes
  const queue = [...run];
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (queue.length) {
      const [name, f] = queue.shift();
      try { await f(); console.log('ok   ' + name); } catch (e) { bad++; console.log('FAIL ' + name + '\n     ' + String(e.message).split('\n').slice(0, 12).join('\n     ')); }
    }
  }));
  console.log(bad ? `${bad} of ${run.length} failed` : `all ${run.length} passed`);
  process.exit(bad ? 1 : 0);
})();
