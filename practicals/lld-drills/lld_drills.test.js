// Tests for the object-design drills themselves: each starter fails every test, the reference passes every test, and a
// naive version fails on the key case of its drill.
// Run: node --test practicals/lld-drills/lld_drills.test.js      (this file names the key cases, so do the drills first)
//
// To add a drill: add its folder, its name in run.js, its reference and wrong-fix (the naive version) under
// _solutions/lld-drills/, and an entry here.
const { describe, it, before } = require('node:test');
const assert = require('node:assert');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { python } = require('../../tools/run_code');
const { runVariants } = require('../_lib/variants');
const { EXERCISES } = require('./run');

const SOLUTIONS = path.join(__dirname, '../_solutions/lld-drills');

// the tests that the naive version fails: the key case first
const NAIVE_FAILS = {
  'seat-booking': ['a held seat cannot be held by a second person', 'your own seat is not free either'],
  logger: ['a new level counts only for later messages', 'a new target does not get older messages'],
  'room-dates': ['a stay can start on the day another one ends', 'a stay can end on the day another one starts',
    'a stay has to fit between all the others', 'a cancelled stay makes its nights free', 'a number is used once'],
  'lost-update': ['a write that is based on an old version is refused', 'the first write can be too late as well',
    'saving the same value again is a new version', 'a delete needs the current version', 'the versions go on after a delete',
    'a key without a value cannot be deleted'],
  'bounded-queue': ['the producer who waits longest gets the free place'],
};

describe('the drills', () => {
  let results;
  before(() => { ({ results } = runVariants({ dir: __dirname, solutions: SOLUTIONS, exercises: EXERCISES })); });

  it('are all described in this file', () => {
    assert.deepStrictEqual(Object.keys(NAIVE_FAILS).sort(), Object.keys(EXERCISES).sort());
  });
  for (const name of Object.keys(EXERCISES)) {
    for (const lang of ['js', 'py']) {
      it(`${name} (${lang}): the starter fails every test, because it is not written yet`, () => {
        const { passed, failed } = results[name][lang].starter;
        assert.deepStrictEqual(passed, []);
        for (const [title, message] of Object.entries(failed)) assert.match(message, /^run\(\) is not written yet$/, title);
      });
      it(`${name} (${lang}): the reference passes every test`, () => {
        const { starter, reference } = results[name][lang];
        assert.deepStrictEqual(reference.failed, {});
        assert.deepStrictEqual([...reference.passed].sort(), Object.keys(starter.failed).sort());
      });
      it(`${name} (${lang}): the naive version fails on the key case`, () => {
        const { failed } = results[name][lang]['wrong-fix'];
        assert.deepStrictEqual(Object.keys(failed).sort(), [...NAIVE_FAILS[name]].sort());
        // the message shows the command, so the learner can replay it by hand
        assert.match(failed[NAIVE_FAILS[name][0]], /^command \d+ of \d+: .+\n/);
      });
    }
    it(`${name}: both languages run the same tests, and the first one is the example of the README`, () => {
      const [js, py] = ['js', 'py'].map((lang) => results[name][lang].reference.passed);
      assert.deepStrictEqual(js, py);
      assert.strictEqual(js[0], 'the example in the README');
      assert.strictEqual(new Set(js).size, js.length, 'every title is used once');
    });
  }
  // the rules allow only letters and digits, so this is not in cases.json. The solutions must still not lose an item.
  it('bounded-queue: an empty name or item is a name or item like any other, in both languages', () => {
    const commands = ['size 1', 'take ', 'put ana bread', 'put ana milk', 'put  eggs', 'take ', 'take ben', 'take ben', 'put ana ', 'put ana ', 'take cho', 'take cho', 'take cho'];
    const expected = ['ok', 'waits', 'given to ', 'added', 'waits', 'got milk,  adds eggs', 'got eggs', 'waits', 'given to ben', 'added', 'got ', 'waits', 'waits'];
    const code = (version, file) => path.join(SOLUTIONS, 'bounded-queue', version, file);
    const versions = ['reference', 'wrong-fix'];
    const script = 'import json, runpy, sys\nfiles, commands = json.load(sys.stdin)\nprint(json.dumps([runpy.run_path(f)["run"](commands) for f in files]))';
    assert.deepStrictEqual(versions.map((v) => require(code(v, 'drill.js')).run(commands)), [expected, expected]);
    assert.deepStrictEqual(python(script, [versions.map((v) => code(v, 'drill.py')), commands]), [expected, expected]);
  });
  it('are written in a folder that git ignores', () => {
    const files = Object.keys(EXERCISES).flatMap((name) => ['work', 'work.bak-20270101-120000'].map((dir) => `practicals/lld-drills/${name}/${dir}/drill.js`));
    const { stdout } = spawnSync('git', ['check-ignore', '--no-index', ...files], { cwd: path.join(__dirname, '../..'), encoding: 'utf8', windowsHide: true });
    assert.deepStrictEqual(stdout.trim().split('\n'), files);
  });
});

describe('the texts', () => {
  const read = (...file) => fs.readFileSync(path.join(__dirname, ...file), 'utf8').replace(/\r/g, '');
  for (const name of Object.keys(EXERCISES)) {
    it(`${name}: the README has every command of the tests in its table`, () => {
      const readme = read(name, 'README.md');
      const rows = [...readme.matchAll(/^\| `(\w+)/gm)].map((m) => m[1]);
      const cases = Object.values(JSON.parse(read(name, 'tests/cases.json'))).flat();
      const used = new Set(cases.filter(([, output]) => output !== 'invalid').map(([command]) => command.split(' ')[0]));
      assert.deepStrictEqual([...used].sort(), [...new Set(rows)].sort());
      assert.match(readme, /our estimate/);
    });
  }
  it('the main page lists every drill', () => {
    const links = [...read('README.md').matchAll(/\]\(([\w-]+)\/README\.md\)/g)].map((m) => m[1]);
    assert.deepStrictEqual(links.sort(), Object.keys(EXERCISES).sort());
  });
});
