// Tests for the review schedule: the 1 / 3 / 7 day rules, the later check after a month and its daily limit.
// analyze() only reads the rows it is given. The review.js tests run on a temp folder, so your data is never used.
// Run: node --test tools/schedule.test.js
const { describe, it, after } = require('node:test');
const assert = require('node:assert');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { analyze, LATER_DAYS, LATER_PER_DAY } = require('./schedule');
const { addDays, today } = require('./csv');

const START = '2026-03-01';
const day = (n) => addDays(START, n);
const row = (lc, result, n = 0, diff = 'M') => ({ date: day(n), lc: String(lc), name: `P${lc}`, pattern: 'stack', diff, minutes: '10', result, insight: 'x' });
// one problem: its results on days 0, 1, 2, ...
const history = (results, diff) => [...results].map((r, i) => row(1, r, i, diff));
const only = (rows, now = day(100)) => analyze(rows, now).problems[0];
const dueLcs = (a) => a.due.map((d) => d.lc);
// n problems whose later check falls due on day 28 + i (lc 101 is the oldest)
const laters = (n) => Array.from({ length: n }, (_, i) => row(101 + i, 'G', i, 'E'));

it('has a later check after 28 days, two a day', () => {
  assert.deepStrictEqual([LATER_DAYS, LATER_PER_DAY], [28, 2]);
});

describe('greens in a row', () => {
  const week = [7, false], month = [28, true], retired = [null, false];
  const table = [
    ['Easy, one green', 'G', 'E', month],
    ['Easy, two greens', 'GG', 'E', retired],
    ['Easy, three greens', 'GGG', 'E', retired],
    ['Medium, one green', 'G', 'M', week],
    ['Medium, two greens', 'GG', 'M', month],
    ['Medium, three greens', 'GGG', 'M', retired],
    ['Hard, one green', 'G', 'H', week],
    ['Hard, two greens', 'GG', 'H', month],
    ['Hard, three greens', 'GGG', 'H', retired],
    ['Easy after a red, one green', 'RG', 'E', week],
    ['Easy after a yellow, two greens', 'YGG', 'E', month],
    ['Easy after a red, three greens', 'RGGG', 'E', retired],
    ['Medium after a red, one green', 'RG', 'M', week],
    ['more than three greens', 'GGGG', 'M', retired],
  ];
  for (const [title, results, diff, [days, later]] of table) {
    it(title, () => {
      const p = only(history(results, diff));
      const next = days === null ? null : day(results.length - 1 + days);
      assert.deepStrictEqual([p.nextReview, p.later, p.retired], [next, later, days === null]);
    });
  }
  it('keeps red at 1 day and yellow at 3', () => {
    for (const [results, days] of [['R', 1], ['Y', 3], ['GR', 1], ['GGY', 3]]) {
      for (const diff of ['E', 'M', 'H']) {
        const p = only(history(results, diff));
        assert.deepStrictEqual([p.nextReview, p.later, p.retired], [day(results.length - 1 + days), false, false], `${results} ${diff}`);
      }
    }
  });
  it('is due on day 28, not on day 27', () => {
    const rows = [row(1, 'G', 0, 'E')];
    assert.deepStrictEqual(analyze(rows, day(27)).due, []);
    assert.strictEqual(analyze(rows, day(27)).laterWaiting, 0);
    const [d] = analyze(rows, day(28)).due;
    assert.deepStrictEqual([d.lc, d.later, d.overdue], ['1', true, 0]);
  });
  it('goes back to 3 or 1 days when a later check is yellow or red', () => {
    for (const [result, days] of [['Y', 3], ['R', 1]]) {
      const p = only([row(1, 'G', 0, 'E'), row(1, result, 28, 'E')]);
      assert.deepStrictEqual([p.nextReview, p.later], [day(28 + days), false]);
      // and the next green is an ordinary first green again
      assert.strictEqual(only([row(1, 'G', 0, 'E'), row(1, result, 28, 'E'), row(1, 'G', 31, 'E')]).nextReview, day(38));
    }
  });
  it('retires a problem whose later check is green', () => {
    assert.strictEqual(only([row(1, 'G', 0, 'E'), row(1, 'G', 28, 'E')]).retired, true);
    assert.strictEqual(only([row(1, 'G', 0), row(1, 'G', 7), row(1, 'G', 35)]).retired, true);
  });
  it('counts every attempt, also two on the same day', () => {
    const p = (rows) => { const x = only(rows); return [x.nextReview, x.later]; };
    assert.deepStrictEqual(p([row(1, 'R'), row(1, 'G')]), [day(7), false]);
    assert.deepStrictEqual(p([row(1, 'G'), row(1, 'R')]), [day(1), false]);
    assert.deepStrictEqual(p([row(1, 'G'), row(1, 'G')]), [day(28), true]);
    assert.deepStrictEqual(p([row(1, 'G', 0, 'E'), row(1, 'G', 0, 'E')]), [null, false]);
  });
});

describe('the daily limit on later checks', () => {
  const now = day(40);
  const redo = (lc, result = 'G') => row(lc, result, 40, 'E');

  it('shows the two oldest of five and counts the rest as waiting', () => {
    const a = analyze(laters(5).reverse(), now);
    assert.deepStrictEqual(dueLcs(a), ['101', '102']);
    assert.strictEqual(a.laterWaiting, 3);
  });
  it('shows one more after one was re-done today, none after two', () => {
    const one = analyze([...laters(5), redo(101)], now);
    assert.deepStrictEqual([dueLcs(one), one.laterWaiting], [['102'], 3]);
    const two = analyze([...laters(5), redo(101), redo(102, 'Y')], now);
    assert.deepStrictEqual([dueLcs(two), two.laterWaiting], [[], 3]);
    const three = analyze([...laters(5), redo(101), redo(102), redo(103, 'R')], now);
    assert.deepStrictEqual([dueLcs(three), three.laterWaiting], [[], 2]);
  });
  it('counts a later check re-done on the very day it falls due', () => {
    const a = analyze([...laters(5), row(103, 'G', 30, 'E')], day(30));   // day 30 is the third one's due day
    assert.deepStrictEqual([dueLcs(a), a.laterWaiting], [['101'], 1]);
  });
  it('has the full limit again the next day', () => {
    const a = analyze([...laters(5), redo(101), redo(102)], day(41));
    assert.deepStrictEqual([dueLcs(a), a.laterWaiting], [['103', '104'], 1]);
  });
  it('counts a problem once however often it was logged today', () => {
    const a = analyze([...laters(3), redo(101, 'Y'), redo(101)], now);
    assert.deepStrictEqual([dueLcs(a), a.laterWaiting], [['102'], 1]);
  });
  it('does not count today\'s other work', () => {
    const rows = [...laters(3),
      row(1, 'G', 40, 'E'),                       // solved for the first time today
      row(2, 'R', 39), row(2, 'G', 40),           // an ordinary review
      row(3, 'G', 20, 'E'), row(3, 'G', 40, 'E'), // re-done before its later check was due
    ];
    const a = analyze(rows, now);
    assert.deepStrictEqual([dueLcs(a), a.laterWaiting], [['101', '102'], 1]);
  });
  it('never crowds out or caps reds and yellows', () => {
    // 30 reds and yellows due, every one newer than the later checks
    const urgent = Array.from({ length: 30 }, (_, i) => row(201 + i, i % 2 ? 'Y' : 'R', 36));
    const a = analyze([...laters(5), ...urgent], now);
    assert.strictEqual(a.due.length, 32);
    assert.ok(a.due.slice(0, 30).every((d) => d.last !== 'G' && !d.later));
    assert.deepStrictEqual(dueLcs(a).slice(30), ['101', '102']);
    const used = analyze([...laters(5), ...urgent, redo(101), redo(102)], now);
    assert.deepStrictEqual([used.due.length, used.laterWaiting], [30, 3]);
  });
  it('lists normal reviews in the usual order, ahead of older later checks', () => {
    const a = analyze([...laters(2), row(1, 'Y', 30), row(2, 'R', 38), row(3, 'G', 33), row(4, 'R', 32)], now);
    assert.deepStrictEqual(dueLcs(a), ['4', '1', '2', '3', '101', '102']);   // most overdue first, red before the rest
    assert.strictEqual(a.laterWaiting, 0);
  });
});

describe('review.js', () => {
  const dirs = [];
  after(() => { for (const d of dirs) fs.rmSync(d, { recursive: true, force: true }); });
  // problems last solved green `ago` days before today
  function review(solved) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'grind-review-'));
    dirs.push(dir);
    const lines = solved.map(([lc, ago, result = 'G']) => `${addDays(today(), -ago)},1,${lc},P${lc},stack,E,9,${result},x,`);
    fs.writeFileSync(path.join(dir, 'tracker.csv'), ['date,day,lc,name,pattern,diff,minutes,result,insight,mistake', ...lines, ''].join('\n'));
    const r = spawnSync(process.execPath, [path.join(__dirname, 'review.js')], { env: { ...process.env, GRIND_DATA: dir }, encoding: 'utf8' });
    assert.strictEqual(r.status, 0, r.stderr);
    return r.stdout;
  }

  it('marks later checks and says how many are waiting', () => {
    const out = review([[1, 40], [2, 39], [3, 38], [4, 2, 'R']]);
    assert.match(out, /^REVIEW QUEUE \(3\)/m);
    assert.match(out, /\[R\] LC +4 +P4 +<stack> +\(1d overdue\)$/m);
    assert.match(out, /\[G\] LC +1 +P1 +<stack> +\(later check\) +\(12d overdue\)$/m);
    assert.match(out, /^LATER CHECKS WAITING: 1 \(2 a day is enough\)$/m);
  });
  it('still says what is waiting when today\'s two are done', () => {
    const out = review([[1, 40], [2, 39], [3, 38], [1, 0], [2, 0]]);
    assert.match(out, /^REVIEW QUEUE: empty/m);
    assert.match(out, /^LATER CHECKS WAITING: 1 /m);
  });
  it('says nothing about waiting when none are', () => {
    assert.doesNotMatch(review([[1, 40]]), /WAITING/);
  });
});
