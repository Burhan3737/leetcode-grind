// Level-by-level tests for P1. Usage: node test.js [maxLevel]
const assert = require('assert');
const path = require('path');
// solution.js is your own work and stays out of git. The first run creates it from starter.js.
const mine = path.join(__dirname, 'solution.js');
if (!process.env.SOL && !require('fs').existsSync(mine)) {
  require('fs').copyFileSync(path.join(__dirname, 'starter.js'), mine);
  console.log('Created solution.js from starter.js. Write your code there.');
}
const target = process.env.SOL ? path.resolve(process.env.SOL) : mine;
const { payout, leaderboard } = require(target);

const ev = (id, type, time, dasher = 'alice') => ({ id, dasher, type, time });

const levels = {
  1: () => {
    assert.strictEqual(payout([]), 0, 'no events -> 0');
    assert.strictEqual(payout([ev('d1', 'ACCEPTED', '08:00'), ev('d1', 'DELIVERED', '08:20')]), 600, '20 min x 30');
    assert.strictEqual(payout([ev('d1', 'ACCEPTED', '08:00'), ev('d1', 'PICKED_UP', '08:05'), ev('d1', 'DELIVERED', '08:10')]), 300, 'PICKED_UP ignored');
    assert.strictEqual(payout([ev('d1', 'ACCEPTED', '09:00'), ev('d1', 'CANCELLED', '09:30')]), 0, 'cancelled pays 0');
    // overlapping deliveries are each paid
    assert.strictEqual(payout([
      ev('d1', 'ACCEPTED', '14:00'), ev('d2', 'ACCEPTED', '14:10'),
      ev('d1', 'DELIVERED', '14:30'), ev('d2', 'DELIVERED', '14:40'),
    ]), 1800, 'two overlapping deliveries: 30+30 min');
    assert.strictEqual(payout([
      ev('a', 'ACCEPTED', '20:00'), ev('b', 'ACCEPTED', '20:05'), ev('b', 'CANCELLED', '20:06'), ev('a', 'DELIVERED', '21:00'),
    ]), 1800, 'one delivered (60 min), one cancelled');
    assert.strictEqual(payout([ev('z', 'ACCEPTED', '22:15'), ev('z', 'DELIVERED', '22:15')]), 0, 'zero-length delivery');
  },
  2: () => {
    assert.strictEqual(payout([ev('d1', 'ACCEPTED', '10:50'), ev('d1', 'DELIVERED', '11:10')]), 750, 'README example');
    assert.strictEqual(payout([ev('d1', 'ACCEPTED', '11:00'), ev('d1', 'DELIVERED', '12:00')]), 2700, 'fully inside lunch peak');
    assert.strictEqual(payout([ev('d1', 'ACCEPTED', '13:59'), ev('d1', 'DELIVERED', '14:01')]), 75, 'peak end is exclusive');
    assert.strictEqual(payout([ev('d1', 'ACCEPTED', '10:00'), ev('d1', 'DELIVERED', '21:00')]),
      (60 + 180 + 60) * 30 + (180 + 180) * 45,
      'spans both peaks: 300 off-peak min + 360 peak min');
    assert.strictEqual(payout([ev('x', 'ACCEPTED', '16:30'), ev('x', 'DELIVERED', '17:30')]), 30 * 30 + 30 * 45, 'enters dinner peak');
  },
  3: () => {
    assert.strictEqual(payout([ev('d1', 'DELIVERED', '08:20'), ev('d1', 'ACCEPTED', '08:00')]), 600, 'unsorted');
    assert.strictEqual(payout([ev('d1', 'ACCEPTED', '9:05'), ev('d1', 'DELIVERED', '9:15')]), 300, 'one-digit hour');
    assert.strictEqual(payout([
      ev('d1', 'ACCEPTED', '08:10'), ev('d1', 'ACCEPTED', '08:00'), ev('d1', 'DELIVERED', '08:30'), ev('d1', 'DELIVERED', '08:40'),
    ]), 900, 'duplicates: earliest time per type (08:00 -> 08:30)');
    assert.strictEqual(payout([ev('d1', 'DELIVERED', '08:30')]), 0, 'missing ACCEPTED');
    assert.strictEqual(payout([ev('d1', 'ACCEPTED', '08:30')]), 0, 'missing DELIVERED');
    assert.strictEqual(payout([ev('d1', 'ACCEPTED', '08:00'), ev('d1', 'CANCELLED', '08:10'), ev('d1', 'DELIVERED', '08:20')]), 0, 'cancel before deliver');
    assert.strictEqual(payout([ev('d1', 'ACCEPTED', '08:00'), ev('d1', 'DELIVERED', '08:10'), ev('d1', 'CANCELLED', '08:20')]), 300, 'deliver before cancel');
    assert.strictEqual(payout([ev('d1', 'ACCEPTED', '08:00'), ev('d1', 'DELIVERED', '08:10'), ev('d1', 'CANCELLED', '08:10')]), 0, 'same time: cancel wins');
    assert.strictEqual(payout([ev('d1', 'ACCEPTED', '09:00'), ev('d1', 'DELIVERED', '08:00')]), 0, 'delivered before accepted');
    assert.strictEqual(payout([
      ev('good', 'DELIVERED', '12:30'), ev('bad', 'DELIVERED', '12:00'), ev('good', 'ACCEPTED', '12:00'), ev('good', 'ACCEPTED', '12:00'),
    ]), 30 * 45, 'mixed valid + invalid');
  },
  4: () => {
    const events = [
      ev('a1', 'ACCEPTED', '08:00', 'alice'), ev('a1', 'DELIVERED', '08:10', 'alice'),   // 300
      ev('b1', 'ACCEPTED', '08:00', 'bob'), ev('b1', 'DELIVERED', '08:20', 'bob'),       // 600
      ev('c1', 'ACCEPTED', '08:00', 'carol'), ev('c1', 'DELIVERED', '08:10', 'carol'),   // 300
      ev('d1', 'ACCEPTED', '08:00', 'dan'), ev('d1', 'CANCELLED', '08:10', 'dan'),       // 0
    ];
    assert.deepStrictEqual(leaderboard(events, 2), [['bob', 600], ['alice', 300]], 'top 2, tie by name');
    assert.deepStrictEqual(leaderboard(events, 10), [['bob', 600], ['alice', 300], ['carol', 300], ['dan', 0]], 'k > count, zero earners included');
    assert.deepStrictEqual(leaderboard([], 3), [], 'empty');
    assert.deepStrictEqual(leaderboard([
      ev('x', 'DELIVERED', '11:30', 'zed'), ev('x', 'ACCEPTED', '11:00', 'zed'),
      ev('y', 'ACCEPTED', '10:00', 'amy'), ev('y', 'DELIVERED', '10:45', 'amy'),
    ], 2), [['amy', 1350], ['zed', 1350]], 'messy input + peak, tie by name');
  },
};

const max = Number(process.argv[2] || 4);
for (let lvl = 1; lvl <= max; lvl++) {
  try { levels[lvl](); console.log(`Level ${lvl}: PASS`); }
  catch (e) { console.log(`Level ${lvl}: FAIL -> ${e.message}`); process.exit(1); }
}
console.log('All requested levels pass.');
