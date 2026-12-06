// REFERENCE SOLUTION for P3. Don't read until you've finished (or given up on) all 4 levels.
//
// Design notes (say these out loud):
// - One `_tick(ts)` at the top of every public method runs due payments. Level 3 then can't be
//   forgotten in any method, the same "single choke point" idea as P2's _live().
// - Every balance change appends [ts, balance] to the account's history. That Level-1 decision makes
//   Level 4's getBalance a binary search instead of a replay. It's the answer to the README question.
// - Accounts are never deleted on merge. They're marked closedAt, so history queries before the merge still work.

class Bank {
  constructor() {
    this.accounts = new Map();   // id -> { balance, outgoing, createdAt, closedAt, history: [[ts, balance]] }
    this.payments = new Map();   // paymentId -> { id, accountId, amount, dueAt, seq, status }
    this.paymentCount = 0;
  }

  _open(id) {
    const a = this.accounts.get(id);
    if (a !== undefined && a.closedAt === null) {
      return a;
    }
    return null;
  }

  _set(a, ts, balance) {
    a.balance = balance;
    a.history.push([ts, balance]);
  }

  _tick(ts) {
    const due = [];
    for (const p of this.payments.values()) {
      if (p.status === 'pending' && p.dueAt <= ts) {
        due.push(p);
      }
    }
    // earliest due time first; ties in the order they were scheduled
    due.sort((x, y) => {
      if (x.dueAt !== y.dueAt) {
        return x.dueAt - y.dueAt;
      }
      return x.seq - y.seq;
    });
    for (const p of due) {
      const a = this._open(p.accountId);
      if (a && a.balance >= p.amount) {
        this._set(a, p.dueAt, a.balance - p.amount);
        a.outgoing += p.amount;
        p.status = 'done';
      } else {
        p.status = 'skipped';
      }
    }
  }

  // Level 1
  createAccount(ts, id) {
    this._tick(ts);
    if (this.accounts.has(id) && this._open(id)) return false;
    this.accounts.set(id, { balance: 0, outgoing: 0, createdAt: ts, closedAt: null, history: [[ts, 0]] });
    return true;
  }

  deposit(ts, id, amount) {
    this._tick(ts);
    const a = this._open(id);
    if (!a) return null;
    this._set(a, ts, a.balance + amount);
    return a.balance;
  }

  transfer(ts, from, to, amount) {
    this._tick(ts);
    const a = this._open(from);
    const b = this._open(to);
    if (!a || !b || from === to || a.balance < amount) return null;
    this._set(a, ts, a.balance - amount);
    this._set(b, ts, b.balance + amount);
    a.outgoing += amount;
    return a.balance;
  }

  // Level 2
  topSpenders(ts, n) {
    this._tick(ts);
    const live = [];
    for (const id of this.accounts.keys()) {
      const a = this.accounts.get(id);
      if (a.closedAt === null) {
        live.push([id, a]);
      }
    }
    // biggest outgoing first; ties broken by id A-Z
    live.sort((x, y) => {
      if (x[1].outgoing !== y[1].outgoing) {
        return y[1].outgoing - x[1].outgoing;
      }
      if (x[0] < y[0]) return -1;
      if (x[0] > y[0]) return 1;
      return 0;
    });
    const top = live.slice(0, n);
    const out = [];
    for (const pair of top) {
      const id = pair[0];
      const a = pair[1];
      out.push(`${id}(${a.outgoing})`);
    }
    return out;
  }

  // Level 3
  schedulePayment(ts, id, amount, delay) {
    this._tick(ts);
    if (!this._open(id)) return null;
    this.paymentCount++;
    const pid = 'payment' + this.paymentCount;
    this.payments.set(pid, { id: pid, accountId: id, amount: amount, dueAt: ts + delay, seq: this.paymentCount, status: 'pending' });
    return pid;
  }

  cancelPayment(ts, id, pid) {
    this._tick(ts);
    const p = this.payments.get(pid);
    if (!p || p.status !== 'pending' || p.accountId !== id) return false;
    p.status = 'cancelled';
    return true;
  }

  // Level 4
  mergeAccounts(ts, id1, id2) {
    this._tick(ts);
    const a = this._open(id1);
    const b = this._open(id2);
    if (id1 === id2 || !a || !b) return false;
    this._set(a, ts, a.balance + b.balance);
    a.outgoing += b.outgoing;
    for (const p of this.payments.values()) {
      if (p.status === 'pending' && p.accountId === id2) {
        p.accountId = id1;
      }
    }
    b.closedAt = ts;
    return true;
  }

  getBalance(ts, id, timeAt) {
    this._tick(ts);
    const a = this.accounts.get(id);
    if (!a || timeAt < a.createdAt || (a.closedAt !== null && timeAt >= a.closedAt)) return null;
    // last history entry with time <= timeAt (binary search)
    let lo = 0;
    let hi = a.history.length - 1;
    let ans = null;
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      if (a.history[mid][0] <= timeAt) {
        ans = a.history[mid][1];
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    return ans;
  }
}

module.exports = { Bank };
