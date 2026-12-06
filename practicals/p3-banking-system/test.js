// Level-by-level tests for P3. Usage: node test.js [maxLevel]
const assert = require('assert');
const path = require('path');
// solution.js is your own work and stays out of git. The first run creates it from starter.js.
const mine = path.join(__dirname, 'solution.js');
if (!process.env.SOL && !require('fs').existsSync(mine)) {
  require('fs').copyFileSync(path.join(__dirname, 'starter.js'), mine);
  console.log('Created solution.js from starter.js. Write your code there.');
}
const target = process.env.SOL ? path.resolve(process.env.SOL) : mine;
const { Bank } = require(target);

const levels = {
  1: () => {
    const b = new Bank();
    assert.strictEqual(b.createAccount(1, 'a'), true);
    assert.strictEqual(b.createAccount(2, 'a'), false, 'duplicate account');
    assert.strictEqual(b.createAccount(3, 'b'), true);
    assert.strictEqual(b.deposit(4, 'a', 100), 100);
    assert.strictEqual(b.deposit(5, 'a', 50), 150, 'deposits accumulate');
    assert.strictEqual(b.deposit(6, 'zzz', 10), null, 'deposit to missing account');
    assert.strictEqual(b.transfer(7, 'a', 'b', 40), 110, 'returns source balance');
    assert.strictEqual(b.transfer(8, 'b', 'a', 41), null, 'insufficient funds');
    assert.strictEqual(b.transfer(9, 'a', 'a', 1), null, 'same account');
    assert.strictEqual(b.transfer(10, 'a', 'nope', 1), null, 'missing target');
    assert.strictEqual(b.transfer(11, 'nope', 'a', 1), null, 'missing source');
    assert.strictEqual(b.transfer(12, 'b', 'a', 40), 0, 'exact balance transfer allowed');
    assert.strictEqual(b.deposit(13, 'a', 0 + 1), 151);
  },
  2: () => {
    const b = new Bank();
    ['c', 'a', 'b', 'd'].forEach((id, i) => b.createAccount(i + 1, id));
    b.deposit(10, 'a', 100); b.deposit(11, 'b', 100); b.deposit(12, 'c', 100);
    b.transfer(13, 'a', 'b', 30);
    b.transfer(14, 'b', 'c', 30);
    b.transfer(15, 'c', 'a', 10);
    b.transfer(16, 'c', 'a', 500);                       // fails, not counted
    assert.deepStrictEqual(b.topSpenders(17, 2), ['a(30)', 'b(30)'], 'tie broken by id');
    assert.deepStrictEqual(b.topSpenders(18, 10), ['a(30)', 'b(30)', 'c(10)', 'd(0)'], 'n > count, zeros included');
    assert.deepStrictEqual(new Bank().topSpenders(1, 3), [], 'no accounts');
  },
  3: () => {
    const b = new Bank();
    b.createAccount(1, 'a'); b.createAccount(2, 'b');
    b.deposit(3, 'a', 100);
    assert.strictEqual(b.schedulePayment(4, 'a', 30, 6), 'payment1');          // due 10
    assert.strictEqual(b.schedulePayment(5, 'nope', 1, 1), null, 'missing account');
    assert.strictEqual(b.schedulePayment(6, 'a', 500, 4), 'payment2');         // due 10, will be skipped
    assert.strictEqual(b.schedulePayment(7, 'b', 5, 100), 'payment3');         // due 107
    assert.strictEqual(b.deposit(9, 'a', 0 + 1), 101, 'not executed before due time');
    assert.strictEqual(b.deposit(10, 'a', 1), 72, 'payment1 runs at the start of the call at its due time');
    assert.deepStrictEqual(b.topSpenders(11, 2), ['a(30)', 'b(0)'], 'executed payment counts as outgoing; skipped one does not');
    assert.strictEqual(b.cancelPayment(12, 'a', 'payment1'), false, 'already executed');
    assert.strictEqual(b.cancelPayment(13, 'a', 'payment2'), false, 'already skipped');
    assert.strictEqual(b.cancelPayment(14, 'a', 'payment3'), false, 'belongs to another account');
    assert.strictEqual(b.cancelPayment(15, 'b', 'payment3'), true);
    assert.strictEqual(b.cancelPayment(16, 'b', 'payment3'), false, 'already cancelled');
    assert.strictEqual(b.cancelPayment(17, 'b', 'payment99'), false, 'unknown payment');
    assert.strictEqual(b.schedulePayment(18, 'a', 10, 2), 'payment4', 'global counter keeps counting');
    assert.strictEqual(b.schedulePayment(19, 'a', 70, 1), 'payment5');        // due 20, same as payment4
    // at t=20: payment4 (scheduled first) runs: 72 -> 62; payment5 needs 70 -> skipped
    assert.strictEqual(b.deposit(25, 'a', 0 + 1), 63, 'due-time tie: scheduled-first runs first');
  },
  4: () => {
    const b = new Bank();
    b.createAccount(1, 'a'); b.createAccount(2, 'b');
    b.deposit(3, 'a', 100); b.deposit(4, 'b', 50);
    b.transfer(5, 'b', 'a', 20);                         // a 120, b 30, b outgoing 20
    b.schedulePayment(6, 'b', 10, 10);                   // payment1 due 16, moves to a on merge
    assert.strictEqual(b.mergeAccounts(7, 'a', 'a'), false, 'same id');
    assert.strictEqual(b.mergeAccounts(8, 'a', 'nope'), false, 'missing account');
    assert.strictEqual(b.mergeAccounts(9, 'a', 'b'), true);   // a = 150, outgoing 20
    assert.strictEqual(b.deposit(10, 'b', 5), null, 'merged account is gone');
    assert.deepStrictEqual(b.topSpenders(11, 5), ['a(20)'], 'merged outgoing carried over, b gone');
    assert.strictEqual(b.cancelPayment(12, 'b', 'payment1'), false, 'payment no longer belongs to b');
    assert.strictEqual(b.deposit(17, 'a', 0 + 1), 141, 'moved payment executed from a at t=16');
    assert.deepStrictEqual(b.topSpenders(18, 1), ['a(30)']);

    assert.strictEqual(b.getBalance(19, 'a', 0), null, 'before creation');
    assert.strictEqual(b.getBalance(20, 'a', 3), 100);
    assert.strictEqual(b.getBalance(21, 'a', 5), 120, 'after transfer at same time');
    assert.strictEqual(b.getBalance(22, 'a', 8), 120, 'between operations');
    assert.strictEqual(b.getBalance(23, 'a', 9), 150, 'after merge');
    assert.strictEqual(b.getBalance(24, 'a', 16), 140, 'after scheduled payment');
    assert.strictEqual(b.getBalance(25, 'b', 5), 30, 'merged account: history before merge still visible');
    assert.strictEqual(b.getBalance(26, 'b', 9), null, 'merged account at/after merge time');
    assert.strictEqual(b.getBalance(27, 'ghost', 1), null, 'never existed');
    assert.strictEqual(b.createAccount(28, 'b'), true, 'id can be reused after merge');
    assert.strictEqual(b.getBalance(29, 'b', 28), 0, 'reused id: new account');
  },
};

const max = Number(process.argv[2] || 4);
for (let lvl = 1; lvl <= max; lvl++) {
  try { levels[lvl](); console.log(`Level ${lvl}: PASS`); }
  catch (e) { console.log(`Level ${lvl}: FAIL -> ${e.message}`); process.exit(1); }
}
console.log('All requested levels pass.');
