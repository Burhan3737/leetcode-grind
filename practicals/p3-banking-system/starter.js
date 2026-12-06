// P3: Banking system. Your solution. See README.md.

class Bank {
  constructor() {
    // your state here
  }

  // Level 1
  createAccount(timestamp, accountId) { throw new Error('not implemented'); }
  deposit(timestamp, accountId, amount) { throw new Error('not implemented'); }
  transfer(timestamp, sourceId, targetId, amount) { throw new Error('not implemented'); }

  // Level 2
  topSpenders(timestamp, n) { throw new Error('not implemented'); }

  // Level 3
  schedulePayment(timestamp, accountId, amount, delay) { throw new Error('not implemented'); }
  cancelPayment(timestamp, accountId, paymentId) { throw new Error('not implemented'); }

  // Level 4
  mergeAccounts(timestamp, accountId1, accountId2) { throw new Error('not implemented'); }
  getBalance(timestamp, accountId, timeAt) { throw new Error('not implemented'); }
}

module.exports = { Bank };
