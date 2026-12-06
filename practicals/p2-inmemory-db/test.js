// Level-by-level tests for P2. Usage: node test.js [maxLevel]
const assert = require('assert');
const path = require('path');
// solution.js is your own work and stays out of git. The first run creates it from starter.js.
const mine = path.join(__dirname, 'solution.js');
if (!process.env.SOL && !require('fs').existsSync(mine)) {
  require('fs').copyFileSync(path.join(__dirname, 'starter.js'), mine);
  console.log('Created solution.js from starter.js. Write your code there.');
}
const target = process.env.SOL ? path.resolve(process.env.SOL) : mine;
const { InMemoryDB } = require(target);

const levels = {
  1: () => {
    const db = new InMemoryDB();
    assert.strictEqual(db.get(1, 'u1', 'name'), null, 'missing key -> null');
    db.set(2, 'u1', 'name', 'Ada');
    db.set(3, 'u1', 'city', 'Waterloo');
    assert.strictEqual(db.get(4, 'u1', 'name'), 'Ada');
    assert.strictEqual(db.get(5, 'u1', 'email'), null, 'missing field -> null');
    db.set(6, 'u1', 'name', 'Grace');
    assert.strictEqual(db.get(7, 'u1', 'name'), 'Grace', 'overwrite');
    assert.strictEqual(db.delete(8, 'u1', 'name'), true);
    assert.strictEqual(db.delete(9, 'u1', 'name'), false, 'double delete');
    assert.strictEqual(db.delete(10, 'nope', 'x'), false, 'delete on missing key');
    assert.strictEqual(db.get(11, 'u1', 'name'), null);
    assert.strictEqual(db.get(12, 'u1', 'city'), 'Waterloo', 'other field untouched');
  },
  2: () => {
    const db = new InMemoryDB();
    assert.deepStrictEqual(db.scan(1, 'k'), [], 'scan missing key');
    db.set(2, 'k', 'zeta', '1');
    db.set(3, 'k', 'alpha', '2');
    db.set(4, 'k', 'alpine', '3');
    db.set(5, 'other', 'alpha', 'x');
    assert.deepStrictEqual(db.scan(6, 'k'), ['alpha(2)', 'alpine(3)', 'zeta(1)'], 'sorted by field');
    assert.deepStrictEqual(db.scanByPrefix(7, 'k', 'alp'), ['alpha(2)', 'alpine(3)']);
    assert.deepStrictEqual(db.scanByPrefix(8, 'k', 'q'), [], 'no prefix match');
    db.delete(9, 'k', 'alpha');
    assert.deepStrictEqual(db.scan(10, 'k'), ['alpine(3)', 'zeta(1)'], 'deleted field gone from scan');
    db.delete(11, 'k', 'alpine'); db.delete(12, 'k', 'zeta');
    assert.deepStrictEqual(db.scan(13, 'k'), [], 'all fields deleted');
  },
  3: () => {
    const db = new InMemoryDB();
    db.setWithTtl(10, 'k', 'a', 'v1', 5);              // alive for t in [10, 15)
    assert.strictEqual(db.get(14, 'k', 'a'), 'v1', 'alive at 14');
    assert.strictEqual(db.get(15, 'k', 'a'), null, 'expired at 15 (end exclusive)');
    assert.strictEqual(db.delete(16, 'k', 'a'), false, 'delete expired -> false');

    db.setWithTtl(20, 'k', 'b', 'v2', 10);             // [20, 30)
    db.set(21, 'k', 'c', 'v3');
    assert.deepStrictEqual(db.scan(25, 'k'), ['b(v2)', 'c(v3)']);
    assert.deepStrictEqual(db.scan(30, 'k'), ['c(v3)'], 'scan skips expired');
    assert.deepStrictEqual(db.scanByPrefix(31, 'k', 'b'), [], 'prefix scan skips expired');

    db.setWithTtl(40, 'k', 'd', 'v4', 5);              // [40, 45)
    db.set(41, 'k', 'd', 'v5');                        // plain set removes TTL
    assert.strictEqual(db.get(100, 'k', 'd'), 'v5', 'plain set clears TTL');

    db.set(50, 'k', 'e', 'v6');
    db.setWithTtl(51, 'k', 'e', 'v7', 3);              // TTL set over a plain field
    assert.strictEqual(db.get(53, 'k', 'e'), 'v7');
    assert.strictEqual(db.get(54, 'k', 'e'), null, 'ttl overwrite expires');
    assert.strictEqual(db.delete(60, 'k', 'c'), true, 'live field delete still works');
  },
  4: () => {
    const db = new InMemoryDB();
    db.set(1, 'a', 'f', '1');
    db.setWithTtl(2, 'b', 'f', '2', 10);               // [2, 12)
    db.setWithTtl(3, 'c', 'f', '3', 2);                // [3, 5)
    assert.strictEqual(db.backup(6), 2, 'c expired before backup -> 2 keys');   // b remaining = 12 - 6 = 6
    db.set(7, 'a', 'f', 'changed');
    db.delete(8, 'b', 'f');
    db.set(9, 'd', 'g', 'new');
    assert.strictEqual(db.backup(10), 2, 'a and d live at 10');
    db.set(11, 'z', 'z', 'z');

    db.restore(20, 7);                                 // latest backup at or before 7 -> the one at 6
    assert.strictEqual(db.get(21, 'a', 'f'), '1', 'a restored to backup value');
    assert.strictEqual(db.get(21, 'd', 'g'), null, 'd did not exist at backup 6');
    assert.strictEqual(db.get(21, 'z', 'z'), null, 'z did not exist at backup 6');
    assert.strictEqual(db.get(25, 'b', 'f'), '2', 'b restored with remaining ttl 6 -> alive until 26');
    assert.strictEqual(db.get(26, 'b', 'f'), null, 'b expires at restore time + remaining');
    assert.deepStrictEqual(db.scan(27, 'c'), [], 'expired-at-backup field not restored');

    db.set(30, 'a', 'f', 'after-restore');
    db.restore(40, 10);                                // backup at 10
    assert.strictEqual(db.get(41, 'a', 'f'), 'changed', 'restore of second backup');
    assert.strictEqual(db.get(41, 'd', 'g'), 'new');
    assert.strictEqual(db.get(41, 'b', 'f'), null, 'b was deleted before backup 10');

    // restoring must not share state with the stored backup
    db.set(42, 'a', 'f', 'mutated');
    db.restore(50, 10);
    assert.strictEqual(db.get(51, 'a', 'f'), 'changed', 'backup must be a deep copy');
  },
};

const max = Number(process.argv[2] || 4);
for (let lvl = 1; lvl <= max; lvl++) {
  try { levels[lvl](); console.log(`Level ${lvl}: PASS`); }
  catch (e) { console.log(`Level ${lvl}: FAIL -> ${e.message}`); process.exit(1); }
}
console.log('All requested levels pass.');
