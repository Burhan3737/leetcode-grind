// Tests for the shared runner, with a tiny made-up exercise in both languages.
// Run: node --test practicals/_lib/runner.test.js
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { parseArgs, prepareWork, runTests } = require('./runner');
const { same } = require('./test_tools');
const { runVariants } = require('./variants');

const EXERCISES = {
  adder: { languages: ['js', 'py'], parts: { 1: ['part-1'], 2: ['part-1', 'part-2'] } },
  'js-only': { languages: ['js'], parts: { 1: ['part-1'] } },
};
const TOOLS = JSON.stringify(path.join(__dirname, 'test_tools'));
// part 2 adds a rule: numbers sent as text are refused. The third version forgets it.
const FILES = {
  'drills/run.js': `require(${JSON.stringify(path.join(__dirname, 'runner'))})
    .main(__dirname, ${JSON.stringify(EXERCISES)}, process.argv.slice(2), { limitMs: Number(process.env.LIMIT_MS) || undefined });`,
  'drills/adder/starter/adder.js': 'exports.add = (a, b) => a - b;\n',
  'drills/adder/starter/adder.py': 'def add(a, b):\n    return a - b\n',
  'drills/adder/tests/part-1.test.js': `
    const { it } = require('node:test');
    const { same } = require(${TOOLS});
    const { add } = require(process.env.WORK_DIR + '/adder.js');
    it('adds zero', () => same(add(1, 0), 1, '1 + 0'));
    it('adds two numbers', () => same(add(1, 2), 3, '1 + 2'));`,
  // the second part gets the code through a file that the tests share
  'drills/adder/tests/setup.js': "module.exports = require(process.env.WORK_DIR + '/adder.js');",
  'drills/adder/tests/part-2.test.js': `
    const { it } = require('node:test');
    const { same } = require(${TOOLS});
    const { add } = require('./setup');
    it('refuses text', () => same(add('1', 2), null, 'text + 2'));`,
  'drills/adder/tests/part-1.test.py': `
import unittest
from adder import add

class Part1(unittest.TestCase):
    def test_zero(self):
        """adds zero"""
        self.assertEqual(add(1, 0), 1)

    def test_two(self):
        """adds two numbers"""
        self.assertEqual(add(1, 2), 3)
`,
  'drills/adder/tests/shared.py': 'from adder import add\n',
  'drills/adder/tests/part-2.test.py': `
import unittest
from shared import add
from test_tools import same

class Part2(unittest.TestCase):
    def test_text(self):
        """refuses text"""
        same(add('1', 2), None, 'text + 2')
`,
  'drills/adder/tests/long-values.test.py': `
import unittest
from test_tools import same

def value(status):
    return {'items': [{'id': 1, 'text': 'x' * 200}, {'id': 2, 'status': status}]}

class LongValues(unittest.TestCase):
    def test_equal(self):
        same(value('open'), value('open'), 'equal')

    def test_long(self):
        same(value('open'), value('claimed'), 'the list')

    def test_twins(self):
        same(float('nan'), float('nan'), 'nan')
`,
  'drills/adder/tests/no-tests.test.js': '',
  'drills/adder/tests/no-tests.test.py': '',
  'drills/adder/tests/missing-name.test.js': "require(process.env.WORK_DIR + '/adder.js').subtract(2, 1);",
  'drills/adder/tests/missing-name.test.py': 'from adder import subtract\n',
  'solutions/adder/reference/adder.js': "exports.add = (a, b) => (typeof a === 'number' ? a + b : null);\n",
  'solutions/adder/reference/adder.py': 'def add(a, b):\n    return a + b if isinstance(a, int) else None\n',
  'solutions/adder/wrong-fix/adder.js': 'exports.add = (a, b) => Number(a) + b;\n',
  'solutions/adder/wrong-fix/adder.py': 'def add(a, b):\n    return int(a) + b\n',
};

let tmp, drills, adder;
const read = (...parts) => fs.readFileSync(path.join(adder, ...parts), 'utf8');
const backups = () => fs.readdirSync(adder).filter((name) => name.startsWith('work.bak-')).sort();

before(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'grind-runner-'));
  drills = path.join(tmp, 'drills');
  adder = path.join(drills, 'adder');
  for (const [file, text] of Object.entries(FILES)) {
    fs.mkdirSync(path.dirname(path.join(tmp, file)), { recursive: true });
    fs.writeFileSync(path.join(tmp, file), text);
  }
});
after(() => fs.rmSync(tmp, { recursive: true, force: true }));

describe('choosing what to run', () => {
  const choose = (...argv) => parseArgs(EXERCISES, argv);
  it('runs every test file once when no part is given', () => {
    assert.deepStrictEqual(choose('adder'), { name: 'adder', part: undefined, lang: 'js', reset: false, files: ['part-1', 'part-2'] });
  });
  it('takes a part, a language and a reset in any order', () => {
    assert.deepStrictEqual(choose('--py', 'adder', '--reset', '1'), { name: 'adder', part: '1', lang: 'py', reset: true, files: ['part-1'] });
    assert.strictEqual(choose('adder', '--js').lang, 'js');
  });
  it('accepts only names, parts, languages and flags that exist', () => {
    const bad = [[], ['nope'], ['../adder'], ['adder/../adder'], ['constructor'], ['__proto__'], ['adder', '3'], ['adder', 'toString'],
      ['adder', '1', '2'], ['adder', '--force'], ['js-only', '--py']];
    for (const argv of bad) assert.ok(choose(...argv).error, JSON.stringify(argv));
  });
});

describe('the work folder', () => {
  it('is a copy of starter/, is never overwritten, and is kept by a reset', () => {
    assert.deepStrictEqual(prepareWork(adder), { work: path.join(adder, 'work'), created: true, backup: null });
    assert.strictEqual(read('work', 'adder.js'), FILES['drills/adder/starter/adder.js']);

    fs.writeFileSync(path.join(adder, 'work', 'adder.js'), 'mine 1');
    assert.strictEqual(prepareWork(adder).created, false);
    assert.strictEqual(read('work', 'adder.js'), 'mine 1');

    // two resets within the same second must not share a name
    const now = new Date(2027, 0, 5, 9, 8, 7);
    prepareWork(adder, { reset: true, now });
    fs.writeFileSync(path.join(adder, 'work', 'adder.js'), 'mine 2');
    prepareWork(adder, { reset: true, now });
    assert.deepStrictEqual(backups(), ['work.bak-20270105-090807', 'work.bak-20270105-090807-2']);
    assert.deepStrictEqual(backups().map((b) => read(b, 'adder.js')), ['mine 1', 'mine 2']);
    assert.strictEqual(read('work', 'adder.js'), FILES['drills/adder/starter/adder.js']);
  });
});

describe('a failure message', () => {
  const message = (got, expected) => {
    try { same(got, expected, 'the list'); } catch (e) { return e.message; }
    return null;
  };
  it('shows both values, or only the first difference when they are long', () => {
    assert.strictEqual(message([1, { a: 2 }], [1, { a: 2 }]), null);
    assert.strictEqual(message(2, 3), 'the list\n  expected: 3\n  got: 2');
    assert.strictEqual(message(undefined, 3), 'the list\n  expected: 3\n  got: undefined');
    // values that JSON would show as the same text, or not at all
    class Price { constructor(cents) { this.cents = cents; } }
    const pairs = [[-0, 0], [NaN, null], [new Map([[1, 2]]), new Map([[1, 3]])], [new Set([1]), {}], [new Price(5), { cents: 5 }], [5n, 5],
      [{ a: 1, b: undefined }, { a: 1 }], [{ big: 'x'.repeat(200), b: undefined }, { big: 'x'.repeat(200) }]];
    for (const [got, expected] of pairs) {
      const text = message(got, expected);
      const [, first, second] = text.match(/\n  expected: (.*)\n  got: (.*)$/);
      assert.notStrictEqual(first, second, text);
      assert.doesNotMatch(text, /at undefined/);
    }
    const twin = class Price { constructor(cents) { this.cents = cents; } };
    assert.match(message(new Price(5), new twin(5)), /look the same/);
    const long = (status) => ({ items: [{ id: 1, text: 'x'.repeat(200) }, { id: 2, status }] });
    assert.strictEqual(message(long('open'), long('claimed')), 'the list\n  at items[1]\n  expected: { id: 2, status: \'claimed\' }\n  got: { id: 2, status: \'open\' }');
  });
});

describe('running tests', () => {
  const GOOD = { js: FILES['solutions/adder/reference/adder.js'], py: FILES['solutions/adder/reference/adder.py'] };
  // runs test files against this code, without the command line around it
  const check = (lang, code, ...files) => {
    const work = path.join(tmp, 'check');
    fs.rmSync(work, { recursive: true, force: true });
    fs.mkdirSync(work);
    fs.writeFileSync(path.join(work, `adder.${lang}`), code);
    const tests = (files.length ? files : ['part-1']).map((file) => path.join(adder, 'tests', `${file}.test.${lang}`));
    const run = runTests(lang, tests, { env: { WORK_DIR: work }, stdio: ['ignore', 'pipe', 'pipe'] });
    return { ...run, output: run.stdout + run.stderr };
  };
  it('ends with exit code 0 only when the chosen Python tests pass', () => {
    fs.rmSync(path.join(adder, 'work'), { recursive: true, force: true });
    const run = (...args) => spawnSync(process.execPath, [path.join(drills, 'run.js'), 'adder', ...args], { encoding: 'utf8', windowsHide: true });
    const first = run('--py');
    assert.strictEqual(first.status, 1, first.stdout + first.stderr);
    assert.match(first.stdout, /Created .*work/);
    assert.match(first.stderr, /adds two numbers/);
    fs.writeFileSync(path.join(adder, 'work', 'adder.py'), FILES['solutions/adder/wrong-fix/adder.py']);
    const part1 = run('1', '--py');
    assert.strictEqual(part1.status, 0, part1.stdout + part1.stderr);
    assert.doesNotMatch(part1.stdout, /Created/);
  });
  it('compares the starter, the reference and the wrong fix in one process per language', () => {
    const { results, openPorts } = runVariants({ dir: drills, solutions: path.join(tmp, 'solutions'), exercises: { adder: EXERCISES.adder } });
    for (const lang of ['js', 'py']) {
      const failed = (variant) => Object.keys(results.adder[lang][variant].failed).sort();
      assert.deepStrictEqual(failed('starter'), ['adds two numbers', 'refuses text'], lang);
      assert.deepStrictEqual(results.adder[lang].starter.passed, ['adds zero'], lang);
      assert.deepStrictEqual(failed('reference'), [], lang);
      assert.strictEqual(results.adder[lang].reference.passed.length, 3, lang);
      assert.deepStrictEqual(failed('wrong-fix'), ['refuses text'], lang);
    }
    assert.strictEqual(openPorts, 0);
    assert.strictEqual(results.adder.py['wrong-fix'].failed['refuses text'], 'text + 2\n  expected: None\n  got: 3');
    assert.strictEqual(results.adder.js['wrong-fix'].failed['refuses text'], 'text + 2\n  expected: null\n  got: 3');
  });
  it('shows the first difference between long values in Python too', () => {
    const run = check('py', GOOD.py, 'long-values');
    assert.strictEqual(run.outcome, 'failed', run.output);
    assert.match(run.output, /the list\r?\n {2}at \['items'\]\[1\]\r?\n {2}expected: \{'id': 2, 'status': 'claimed'\}\r?\n {2}got: \{'id': 2, 'status': 'open'\}/);
    assert.match(run.output, /nan[\s\S]*look the same/);
    assert.doesNotMatch(run.output, /test_tools\.py/);
  });
  it('ends a run that passed even when the code keeps a timer, and counts only tests that ran', () => {
    const passed = check('js', `setInterval(() => {}, 1000);\n${GOOD.js}`);
    assert.strictEqual(passed.outcome, 'passed', passed.output);
    const none = check('js', GOOD.js, 'no-tests');
    assert.strictEqual(none.outcome, 'failed');
    assert.match(none.output, /No tests ran/);
    assert.strictEqual(check('py', GOOD.py, 'no-tests').outcome, 'failed');
  });
  it('does not take an early exit for a pass', () => {
    const first = check('js', `process.exit(0);\n${GOOD.js}`);
    const last = check('js', `${GOOD.js}\nprocess.exit();`);
    const inside = check('js', 'exports.add = () => process.exit(0);');
    for (const run of [first, last, inside]) {
      assert.strictEqual(run.outcome, 'stopped', run.output);
      assert.match(run.message, /stopped the program before the tests finished[\s\S]*exit\(\)/);
    }
    assert.match(inside.message, /adds zero/);

    const python = check('py', `${GOOD.py}\nexit()\n`);
    assert.strictEqual(python.outcome, 'failed', python.output);
    assert.match(python.output, /stopped the program[\s\S]*exit\(\)/);
    assert.strictEqual(check('py', 'import os\ndef add(a, b):\n    os._exit(0)\n').outcome, 'stopped');
  });
  it('shows the results of part 1 when part 2 cannot be loaded', () => {
    const python = check('py', GOOD.py, 'part-1', 'missing-name');
    assert.strictEqual(python.outcome, 'failed', python.output);
    assert.match(python.output, /adds two numbers \.\.\. ok/);
    assert.match(python.output, /missing-name can be loaded \.\.\. ERROR[\s\S]*cannot import name 'subtract'/);
    const js = check('js', GOOD.js, 'part-1', 'missing-name');
    assert.strictEqual(js.outcome, 'failed', js.output);
    assert.match(js.output, /✔ adds two numbers/);
    assert.match(js.output, /✖ missing-name can be loaded[\s\S]*subtract is not a function/);
  });
  it('stops an endless loop, names the test and leaves no process behind', () => {
    const pidFile = path.join(tmp, 'pid');
    fs.rmSync(path.join(adder, 'work'), { recursive: true, force: true });
    prepareWork(adder);
    fs.writeFileSync(path.join(adder, 'work', 'adder.js'),
      `exports.add = () => { require('node:fs').writeFileSync(${JSON.stringify(pidFile)}, String(process.pid)); for (;;); };`);
    let run;
    // a busy machine can need longer than the first limit to reach the loop
    for (let limit = 3000; !fs.existsSync(pidFile) && limit < 200000; limit *= 2) {
      run = spawnSync(process.execPath, [path.join(drills, 'run.js'), 'adder', '1'], { encoding: 'utf8', env: { ...process.env, LIMIT_MS: limit }, windowsHide: true });
      assert.strictEqual(run.status, 1);
    }
    assert.match(run.stderr, /Stopped after .*endless loop.*too slow[\s\S]*adds zero/);
    assert.throws(() => process.kill(Number(fs.readFileSync(pidFile, 'utf8')), 0), { code: 'ESRCH' });
  });
  it('gives up on a version of an exercise that never ends', () => {
    fs.writeFileSync(path.join(adder, 'tests', 'endless.test.js'), 'for (;;);');
    assert.throws(() => runVariants({
      dir: drills, solutions: path.join(tmp, 'solutions'), exercises: { adder: { languages: ['js'], parts: { 1: ['endless'] } } }, limitMs: 3000,
    }), /Stopped after/);
  });
  it('notices a server that a test left running', () => {
    fs.writeFileSync(path.join(adder, 'tests', 'part-2.test.js'), `
      const { it } = require('node:test');
      it('forgets to close', (t, done) => { require('node:http').createServer().listen(0, '127.0.0.1', done); });`);
    const { openPorts } = runVariants({ dir: drills, solutions: path.join(tmp, 'solutions'), exercises: { adder: { ...EXERCISES.adder, languages: ['js'] } } });
    assert.strictEqual(openPorts, 3);
  });
});
