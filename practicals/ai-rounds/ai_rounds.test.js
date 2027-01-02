// Tests for the AI-round exercises themselves: each starter fails exactly the tests of its planted bugs, the reference
// passes everything, and the quick fix that breaks a README rule is caught.
// Run: node --test practicals/ai-rounds/ai_rounds.test.js      (this file names the bugs, so do the exercises first)
//
// To add an exercise: add its folder, its entry in run.js, its reference (and wrong-fix) under _solutions/ai-rounds/,
// and an entry here. Tests have the same titles in both languages.
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { runVariants } = require('../_lib/variants');
const { EXERCISES } = require('./run');

const SOLUTIONS = path.join(__dirname, '../_solutions/ai-rounds');

// starterFails: the tests tied to the planted bugs. wrongFixFails: the tests that catch the quick fix.
const EXPECTED = {
  'lost-and-found': {
    starterFails: [
      'a claimed item is still claimed when it is read again',
      'a claimed item cannot be claimed by a second person',
      'the category filter finds every spelling of a category',
      'the category filter works together with the status filter',
      'reopening one item leaves the other items as they were',
    ],
    wrongFixFails: ['the contact page shows the full phone number'],
  },
  'plant-reminders': {
    starterFails: [
      'the list for a later date has every plant that is due by then',
      'the list for an earlier date has only the plants that were due by then',
      'a date that does not exist gives 400',
      'after a plant is removed, snoozing moves the chosen plant',
      'after a plant is removed, the other plants can still be watered',
      'plants can be removed one after the other',
      'every plant is on exactly one page',
      'a single page shows all its plants',
    ],
    wrongFixFails: ['late means due before today'],
  },
  // the later parts are not written yet in the starter, so all their tests fail there
  'library-holds': {
    starterFails: [
      'a hold counts on its last day',
      'a hold for one day counts on that day',
      'the first in line is the one with the earliest day',
      'on the same day the lower id is first',
      'the first in line has an active hold for this book',
      'nobody in line gives nothing',
      'a place in line counts the active holds for the same book',
      'a hold that is not active has no place in line',
      'asking for the line leaves the list as it was',
      'a copy goes to the first in line at the branch where it came back',
      'a copy goes to the other branch when nobody waits at this one',
      'a copy that is sent to the other branch has to arrive in time',
      'a hold that starts tomorrow does not get a copy today',
      'asking for a branch leaves the list as it was',
      'every copy goes to the next in line, and a hold gets one copy',
      'handing out follows the rule for the other branch',
      'a hold that is too late for a sent copy can still get one at its own branch',
      'a hold gets no copy before it was placed',
      'handing out gives the same answers as asking for one copy at a time',
      'handing out leaves both lists as they were',
      '100,000 holds and 400,000 copies',
    ],
    wrongFixFails: [
      'a copy that is sent to the other branch has to arrive in time',
      'handing out follows the rule for the other branch',
      'a hold that is too late for a sent copy can still get one at its own branch',
    ],
  },
  'bike-docks': {
    starterFails: [
      'a classic ride is priced by the second',
      'an electric ride is priced by the second',
      'exactly half a cent goes up',
      'one ride is one trip',
      'a new bike within 300 seconds belongs to the same trip',
      'the 300 seconds start again after every ride',
      'the price of a trip with more rides is rounded once',
      'every trip is rounded on its own',
      'no rides give no trips',
      'asking for trip prices leaves the list as it was',
      'a bill adds up the trips of one day',
      'a bill adds up prices that are already rounded',
      'a day costs at most 1500 cents',
      'a trip over midnight belongs to the day on which it started',
      'the trips of different riders stay apart, in any order of the list',
      'bills are sorted by day, then by rider',
      'making bills leaves the list as it was',
      'a ride counts where it starts and where it ends',
      'a ride can count in two hours',
      'an hour starts at its first second',
      'a tie goes to the first name in the alphabet',
      'hours are sorted as numbers, and hours without rides are left out',
      'asking for the busiest stations leaves the list as it was',
    ],
    wrongFixFails: ['the price of a trip with more rides is rounded once'],
  },
};

const filesIn = (dir) => fs.readdirSync(dir, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile()).map((entry) => path.join(entry.parentPath, entry.name));
const read = (file) => fs.readFileSync(file, 'utf8');
const isOwnWork = (file) => /^work(\.bak-.*)?$/.test(path.basename(file));

describe('the exercises', () => {
  let outcome;
  before(() => { outcome = runVariants({ dir: __dirname, solutions: SOLUTIONS, exercises: EXERCISES }); });

  it('are all described in this file', () => {
    assert.deepStrictEqual(Object.keys(EXPECTED).sort(), Object.keys(EXERCISES).sort());
  });
  for (const [name, { languages }] of Object.entries(EXERCISES)) {
    for (const lang of languages) {
      const failed = (version) => Object.keys(outcome.results[name][lang][version].failed).sort();
      it(`${name} (${lang}): the starter fails exactly the tests of its planted bugs`, () => {
        assert.deepStrictEqual(failed('starter'), [...EXPECTED[name].starterFails].sort());
        assert.ok(outcome.results[name][lang].starter.passed.length > 0);
      });
      it(`${name} (${lang}): the reference passes every test`, () => {
        const { reference, starter } = outcome.results[name][lang];
        assert.deepStrictEqual(reference.failed, {});
        assert.strictEqual(reference.passed.length, starter.passed.length + Object.keys(starter.failed).length);
        assert.strictEqual(new Set(reference.passed).size, reference.passed.length, 'every title is used once');
      });
      it(`${name} (${lang}): the quick fix that breaks a rule is caught`, () => {
        assert.deepStrictEqual(failed('wrong-fix'), [...EXPECTED[name].wrongFixFails].sort());
      });
    }
  }
  for (const [name, { languages }] of Object.entries(EXERCISES).filter(([, e]) => e.languages.length > 1)) {
    it(`${name}: has the same tests in every language`, () => {
      const [first, ...others] = languages.map((lang) => [...outcome.results[name][lang].reference.passed].sort());
      for (const titles of others) assert.deepStrictEqual(titles, first);
    });
  }
  it('close every server they start', () => {
    assert.strictEqual(outcome.openPorts, 0);
  });
});

describe('what the learner can see', () => {
  for (const name of Object.keys(EXERCISES)) {
    const dir = path.join(__dirname, name);
    it(`${name}: starter/ does not point at its bugs`, () => {
      const hint = /\b(bugs?|buggy|fix(es|ed|me)?|todo|hack|wrong|broken|mistakes?|oops|xxx|planted|trap|careful|tickets?|stretch|solutions?)\b/i;
      for (const file of filesIn(path.join(dir, 'starter'))) {
        read(file).split('\n').forEach((line, i) => assert.doesNotMatch(line, hint, `${path.relative(dir, file)}:${i + 1}`));
      }
    });
    it(`${name}: its tickets describe what a user saw, without naming files or functions`, { skip: !fs.existsSync(path.join(dir, 'tickets')) }, () => {
      const code = filesIn(path.join(dir, 'starter')).filter((file) => file.endsWith('.js')).map(read).join('\n');
      const functions = [...code.matchAll(/\bfunction (\w+)|\bconst (\w+) = (?:async )?\(/g)].map((m) => m[1] || m[2]);
      assert.ok(functions.length > 5);
      const tickets = filesIn(path.join(dir, 'tickets'));
      assert.strictEqual(tickets.length, Object.keys(EXERCISES[name].parts).length, 'one ticket per part');
      for (const ticket of tickets) {
        const text = read(ticket);
        assert.doesNotMatch(text, /\b[\w-]+\.(js|py|html|json)\b/, ticket);
        // plain words such as "show" can also be function names; a name in camelCase cannot be an accident
        const named = functions.filter((f) => /[a-z][A-Z]/.test(f) && text.includes(f));
        assert.deepStrictEqual(named, [], ticket);
        for (const heading of ['## Steps', '## Expected', '## What happens']) assert.ok(text.includes(heading), `${ticket}: ${heading}`);
      }
    });
  }
});

describe('the staged problems', () => {
  const camel = (name) => name.replace(/_(\w)/g, (_, c) => c.toUpperCase());
  for (const [name, { languages, parts }] of Object.entries(EXERCISES).filter(([n]) => fs.existsSync(path.join(__dirname, n, 'parts')))) {
    const dir = path.join(__dirname, name);
    it(`${name}: has one text per part, and both languages have every function that a part names`, () => {
      assert.deepStrictEqual(fs.readdirSync(path.join(dir, 'parts')).sort(), Object.keys(parts).map((n) => `part-${n}.md`));
      const functions = (lang) => filesIn(path.join(dir, 'starter')).filter((file) => file.endsWith(`.${lang}`) && !file.includes('.test.'))
        .flatMap((file) => [...read(file).matchAll(/^(?:function|def) (\w+)/gm)].map((m) => m[1]));
      const js = functions('js'), py = functions('py');
      assert.deepStrictEqual(js.filter((fn) => !py.map(camel).includes(fn)), []);
      for (const part of Object.keys(parts)) {
        const text = read(path.join(dir, 'parts', `part-${part}.md`));
        const named = [...text.matchAll(/`(\w+)\(/g)].map((m) => m[1]);
        assert.ok(part === '1' || named.length >= 2, `part ${part} names its functions in both languages`);
        for (const fn of named) assert.ok([...js, ...py].includes(fn), `part ${part}: ${fn}`);
      }
      assert.deepStrictEqual(languages, ['js', 'py']);
    });
  }
  it('run in Python too, with --py', () => {
    const { parseArgs } = require('../_lib/runner');
    assert.deepStrictEqual(parseArgs(EXERCISES, ['bike-docks', '3', '--py']).files, ['part-1', 'part-2', 'part-3']);
    assert.strictEqual(parseArgs(EXERCISES, ['library-holds', '--py']).lang, 'py');
  });
});

describe('run.js', () => {
  let tmp, practicals, exercise;
  const NAME = 'lost-and-found';
  const starter = () => path.join(exercise, 'starter');
  const snapshot = (dir) => Object.fromEntries(filesIn(dir).map((file) => [path.relative(dir, file), read(file)]));
  const run = (...args) => {
    const r = spawnSync(process.execPath, [path.join(practicals, 'ai-rounds/run.js'), ...args], { encoding: 'utf8', cwd: tmp, windowsHide: true });
    return { status: r.status, output: r.stdout + r.stderr };
  };
  const ownFolders = () => fs.readdirSync(exercise).filter(isOwnWork).sort();

  before(() => {
    tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'grind-ai-rounds-'));
    practicals = path.join(tmp, 'practicals');
    // a copy without the learner's own work, so that this test never touches it
    fs.cpSync(path.join(__dirname, '..'), practicals, { recursive: true, filter: (from) => !isOwnWork(from) });
    exercise = path.join(practicals, 'ai-rounds', NAME);
  });
  after(() => fs.rmSync(tmp, { recursive: true, force: true }));

  it('refuses a name that is not in its list', () => {
    const { status, output } = run(`../ai-rounds/${NAME}`, '1');
    assert.strictEqual(status, 1);
    assert.match(output, /There is no exercise[\s\S]*Usage: node [\s\S]*lost-and-found/);
    assert.deepStrictEqual(ownFolders(), []);
  });
  it('creates work/, keeps what you wrote in it, and starts over only with --reset', () => {
    const first = run(NAME, '1');
    assert.strictEqual(first.status, 1, first.output);
    assert.match(first.output, /Created .*work/);
    assert.deepStrictEqual(snapshot(path.join(exercise, 'work')), snapshot(starter()));

    fs.cpSync(path.join(SOLUTIONS, NAME, 'reference'), path.join(exercise, 'work'), { recursive: true });
    fs.writeFileSync(path.join(exercise, 'work', 'my-notes.txt'), 'mine');
    const mine = snapshot(path.join(exercise, 'work'));
    const second = run(NAME);
    assert.strictEqual(second.status, 0, second.output);
    assert.deepStrictEqual(snapshot(path.join(exercise, 'work')), mine);

    const third = run(NAME, '2', '--reset');
    assert.strictEqual(third.status, 1, third.output);
    const [work, backup, ...others] = ownFolders();
    assert.deepStrictEqual([work, others], ['work', []]);
    assert.match(backup, /^work\.bak-\d{8}-\d{6}$/);
    assert.ok(third.output.includes(backup), third.output);
    assert.deepStrictEqual(snapshot(path.join(exercise, backup)), mine);
    assert.deepStrictEqual(snapshot(path.join(exercise, 'work')), snapshot(starter()));
  });
});
