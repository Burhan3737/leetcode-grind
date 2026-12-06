# P3: Banking system (practical, 4 levels, the canonical multi-level OA shape)

**Why this exists:** GitHub research (see [RESEARCH.md](../../RESEARCH.md)) found that CodeSignal's multi-level
"industry coding" assessment is **1 problem, 4 levels, 90 minutes**, and that a **banking system** is its most common
domain. In 2026 it was reported by name for **Instacart**, and the same format appears for **Intuit**, Capital One,
Coinbase and Ramp. Level 3 almost always adds **time-based behaviour**; Level 4 adds **history or merging**.
This is an **original practice problem in that style**, not a copy of any real question.

**Rules (match the real thing):** one sitting, **90 minutes, all 4 levels**. Finishing all 4 is not expected:
CodeSignal estimates 90-165 minutes of work. **Levels 1-3 clean plus a partial Level 4 is a strong result.**
Warm up first with [2043. Simple Bank System](https://leetcode.com/problems/simple-bank-system/) (15 min).

```
node practicals/p3-banking-system/test.js        # all levels, stops at first failure
node practicals/p3-banking-system/test.js 2      # levels 1-2 only
python practicals/p3-banking-system/test.py        # Python version (same tests)
python practicals/p3-banking-system/test.py 2
```
Write your code in `solution.js` (running the tests the first time creates it from `starter.js`; it stays out of git) (class `Bank`). Reference answer in `../_solutions/` (after you finish).
**Python track:** write in `solution.py` instead; the reference is `../_solutions/p3-banking-system.py`. Python method names are snake_case: `create_account`, `top_spenders`, `schedule_payment`, `cancel_payment`, `merge_accounts`, `get_balance`; a missing result is `None`. The text below uses the JS names (`camelCase`, `null`).

Every method takes `timestamp` (integer) first. Timestamps **strictly increase** across calls. Amounts are positive integers.

---

## Level 1: accounts, deposits, transfers
- `createAccount(timestamp, accountId)`: create an account with balance 0. Returns `true`, or `false` if it already exists.
- `deposit(timestamp, accountId, amount)`: add money. Returns the new balance, or `null` if the account doesn't exist.
- `transfer(timestamp, sourceId, targetId, amount)`: move money. Returns the **source's** new balance, or `null` if
  either account doesn't exist, the two are the same account, or the source doesn't have enough money.

## Level 2: top spenders
- `topSpenders(timestamp, n)`: the `n` accounts with the most **outgoing** money, as strings `"accountId(total)"`,
  sorted by total **descending**, ties by account id **ascending**. Outgoing = successful transfers sent
  (and, from Level 3, executed payments). Accounts with 0 outgoing are included. If `n` exceeds the number of
  accounts, return all of them.

## Level 3: scheduled payments
- `schedulePayment(timestamp, accountId, amount, delay)`: schedule a withdrawal at `timestamp + delay`.
  Returns a payment id: `"payment1"`, `"payment2"`, ... (one global counter, counting every successful schedule),
  or `null` if the account doesn't exist.
- At the start of **every** call, first execute all payments due at or before that call's timestamp, in order of due
  time (ties: the one scheduled first). A payment whose account lacks the money when it's due is **skipped** (not retried).
  An executed payment counts as outgoing for `topSpenders`.
- `cancelPayment(timestamp, accountId, paymentId)`: cancel a pending payment. Returns `true`, or `false` if it doesn't
  exist, belongs to another account, or has already executed, been skipped, or been cancelled.

## Level 4: merging and history
- `mergeAccounts(timestamp, accountId1, accountId2)`: merge account 2 **into** account 1. Account 1 gains account 2's
  balance and outgoing total. Account 2's pending payments now belong to account 1 (same ids). Account 2 stops
  existing. Returns `false` if the ids are equal or either account doesn't exist, else `true`.
- `getBalance(timestamp, accountId, timeAt)`: the account's balance at time `timeAt` (`timeAt <= timestamp`), i.e.
  after every operation at or before `timeAt`. Returns `null` if the account didn't exist at `timeAt`
  (not created yet, or already merged away).

Think about it: what's the one data structure decision at Level 1 that makes Level 4's `getBalance` easy?
