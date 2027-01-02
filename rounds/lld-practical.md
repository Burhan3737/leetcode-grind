# Low-Level Design & Practical Coding: Learn pages

<!-- item: lld-01 -->
## Practical P1: Dasher Payout Calculator (4 Levels)

### What the interviewer is scoring
- **Spec reading.** Integer cents, start-inclusive and end-exclusive peak windows, "earliest time wins" for duplicates, "cancel wins on a tie". Every one of these is a test.
- **A Level 1 shape that survives Level 3.** The grader (or the live interviewer) watches whether new levels are small additions or a rewrite.
- **Small, pure, named helpers.** `parseTime`, `overlap`, `payForDelivery`. Readable code is part of the score in Stripe and Shopify style rounds, and graders do read OA code at some companies.
- **Correctness on edges.** Zero-length deliveries, overlapping deliveries for one dasher, an interval spanning both peaks.
- **Pace and test discipline.** Levels 1-2 in 45 minutes, all 4 in 90, running the tests after every level.

### Learn it
#### Think in a pipeline, not a loop
The whole practical is one pipeline:

`raw events -> normalize -> group by delivery -> resolve each delivery to [start, end] or nothing -> price it -> sum (or group by dasher)`

Each arrow is one function. Levels 2, 3 and 4 each change exactly one arrow. If you write Level 1 as a single loop that walks sorted events and pairs `ACCEPTED` with the next `DELIVERED`, Level 3 (unsorted, duplicates) forces a rewrite.

#### Level 1: group first, even though the input is sorted
Build `Map<deliveryId, record>` where a record holds the dasher and one time per event type. Then compute pay per record. Grouping costs nothing at Level 1 and it is exactly what Level 3 needs.

Convert `'HH:MM'` to minutes since midnight once, at the edge of the system. Never compare or subtract time strings.

```js
const toMinutes = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
```

This already handles `'9:05'` (Level 3) for free, because it splits instead of slicing fixed positions.

#### Level 2: windows are data, the overlap is one formula
Put the peaks in a table, not in `if` branches:

```js
const PEAKS = [[11 * 60, 14 * 60], [17 * 60, 20 * 60]]; // [start, end)
const overlap = (a, b, s, e) => Math.max(0, Math.min(b, e) - Math.max(a, s));
```

Price an interval as: peak minutes = sum of `overlap` with each window; off-peak minutes = total minus peak. Because the windows are half-open and do not overlap each other, summing is safe. Check yourself on the README example: 10:50 to 11:10 overlaps lunch for 10 minutes, so 10 x 45 + 10 x 30 = 750.

#### Level 3: one normalize step and one resolve step
- **Normalize:** while grouping, keep the **earliest** time seen for each `(id, type)`. One `Math.min`, not an overwrite.
- **Resolve:** a single function that turns a record into a paid interval or `null`. Apply the rules in this order: no `ACCEPTED` means null; pick the terminal event (earlier of `DELIVERED` and `CANCELLED`, and `CANCELLED` on a tie); if the terminal is a cancel or missing, null; if delivered is before accepted, null.

Pricing does not change at all in Level 3. That is the sign your design is right.

#### Level 4: reuse, do not copy
The leaderboard is "group by dasher, then sum the same per-delivery price". Register every dasher you see on **any** event, so zero earners (cancelled only, or invalid only) still appear. Sort with a comparator that returns a number: cents descending, then name ascending with an explicit `<` / `>` check. Slice to `k`.

### Worked example
A strong 90-minute run looks like this:

1. **Minutes 0-5.** Read Level 1 only. Write the contract as a comment: "returns integer cents; cancelled pays 0; overlapping deliveries each paid".
2. **Minutes 5-20.** Write `toMinutes`, the grouping step (record per delivery id), and `payForDelivery(record)` that returns `(end - start) * 30`. Run `node practicals/p1-dasher-payout/test.js 1`.
3. **Minutes 20-40.** Add `PEAKS`, `overlap`, and change only the pricing line to `peakMin * 45 + (total - peakMin) * 30`. Hand-check the "spans both peaks" test: 10:00 to 21:00 is 660 minutes, 360 of them peak, so 300 x 30 + 360 x 45. Run with `2`.
4. **Minutes 40-65.** Level 3: switch the grouping to keep the earliest time, add `resolve(record)`, and let `payForDelivery` call it. Re-run levels 1-3, because Level 3 rules must not break Level 1 behavior.
5. **Minutes 65-85.** Level 4: group records by dasher, sum `payForDelivery`, sort, slice. Run all levels.
6. **Remaining time.** Re-read names, delete dead code, write one line on complexity: O(E) to group plus O(D log D) to sort dashers.

The record shape you are aiming for (not the whole solution):

```js
// deliveryId -> { dasher, ACCEPTED: 480, DELIVERED: 500, CANCELLED: undefined }
```

### Common mistakes
- Pairing events by position in a sorted walk. It passes Level 1 and collapses at Level 3.
- Comparing time strings: `'9:05' > '10:00'` is `true` as strings.
- Using dollars as floats (`minutes * 0.3`). Stay in integer cents end to end.
- Inclusive peak end: 13:59 to 14:01 must be 1 x 45 + 1 x 30 = 75, not 90.
- Overwriting a duplicate with the later time instead of keeping the earliest.
- Dropping zero earners from the leaderboard, or writing a comparator that returns a boolean (`a > b`), which JavaScript's sort does not treat as a proper ordering.
- Copy-pasting the Level 3 logic into `leaderboard` instead of calling the same function.

### Follow-ups you will get
- **"Add a late-night peak at a 60 cent rate."** Windows become `[start, end, rate]` rows; pricing loops the table, no branching change.
- **"Different rates per market or per dasher tier."** Inject a rate card (Strategy) into the pricing function instead of reading constants.
- **"Pay the pickup leg differently."** `resolve` returns segments (`ACCEPTED -> PICKED_UP`, `PICKED_UP -> DELIVERED`) and pricing sums segments.
- **"Deliveries can cross midnight."** Only `toMinutes` changes (use full timestamps); everything downstream already works on numbers.
- **"Events now stream in one at a time."** Keep the record map as state; price a delivery when it has a terminal event. Earliest-time dedupe makes replays idempotent.
- **"Top k out of millions of dashers."** Min-heap of size k, O(n log k), instead of a full sort.
- **"What is the complexity?"** Linear in events plus a sort over dashers.

### Practice it
Do it as a timed sitting. Write your code in `practicals/p1-dasher-payout/solution.js` and run `node practicals/p1-dasher-payout/test.js 2` with a 45-minute timer for Levels 1-2, then `node practicals/p1-dasher-payout/test.js` for all 4 within 90 minutes total (Python track: `python practicals/p1-dasher-payout/test.py`). Do not open `practicals/_solutions/` until you finish. Afterwards, write three lines at the top of your file: which function each level changed, what you would design differently, and your complexity. If any level forced you to rewrite an earlier function, redo the practical in a week.

Then run a Mock in the Agent (Rounds mode) on this item.

<!-- item: lld-02 -->
## Practical P2: In-Memory Database (4 Levels)

### What the interviewer is scoring
- **Exact method names and return shapes.** `scanByPrefix`, `"field(value)"` strings, `null` versus `false`. A wrong shape fails every test in a level.
- **One source of truth for "is this field alive".** The checklist item is literal: a single `isAlive(entry, timestamp)` that every method uses.
- **A data model that absorbs TTL and backups.** If Level 1 stores raw strings, Level 3 forces you to touch every method.
- **Correct snapshot semantics.** Remaining TTL, deep copies, "latest backup at or before".
- **Your answer to "what would you do differently in Level 1 knowing Level 4?"** Interviewers ask it almost every time.

### Learn it
#### The data model to start with
`Map<key, Map<field, Entry>>` where `Entry = { value, expiresAt }` and `expiresAt` is `null` for "never expires". Storing an object instead of a bare string at Level 1 is the whole trick: Level 3 adds a property, not a new structure.

Keep the `timestamp` parameter in every method signature from Level 1, even while you ignore it.

#### Level 1: records
`set` creates the inner map if missing and writes an entry. `get` returns `null` if the key or field is missing. `delete` returns whether the field existed. Write one private lookup helper (for example `#getLive(ts, key, field)`) that returns the entry or `null`. At Level 1 it ignores time; at Level 3 it is the only place you add the expiry check.

#### Level 2: scanning
Collect the live entries of one record, sort by field name, format as `field(value)`. `scanByPrefix` is the same pipeline with a `startsWith` filter. Write one `#liveFields(ts, key)` helper and build both scans on it. Default string sort is fine for field names; sort the field names first and format afterwards (sorting the formatted strings can give a different order when a field name contains a character that sorts before `(`, such as a space or `!`).

#### Level 3: TTL
- `setWithTtl` stores `expiresAt = timestamp + ttl`. The field is alive for `timestamp <= t < timestamp + ttl`, so the check is strict:

```js
const isAlive = (entry, ts) => entry.expiresAt === null || ts < entry.expiresAt;
```

- A plain `set` writes `expiresAt: null`, which "removes any TTL" automatically.
- Expired entries can stay in the map (lazy expiry). Every read goes through `isAlive`, so they are invisible. `delete` on an expired field returns `false` because the lookup helper already says it does not exist.

#### Level 4: backup and restore
- **Backup:** walk all live entries and store `{ value, remaining }` where `remaining = expiresAt - ts` (or `null` for no TTL). Store the snapshot with its backup timestamp in a list. Backups are taken in increasing time, so the list is already sorted. Return the number of keys with at least one live field, not the number of keys in the map.
- **Restore:** find the latest backup with `backupTs <= timestampToRestore` (reverse scan or binary search), then rebuild the live map with `expiresAt = timestamp + remaining` (the current call's timestamp, not the backup's).
- **Deep copy on both sides.** Copy when you take the backup and copy again when you restore. The test restores the same backup twice after mutating the database in between.

### Worked example
Talk through it like this in a live round:

1. "I will store entries as `{ value, expiresAt }` from the start, because TTL-style requirements usually arrive later, and every read will go through one liveness check."
2. Level 1: three methods on top of `#getLive`. Run `node practicals/p2-inmemory-db/test.js 1`.
3. Level 2: `#liveFields(ts, key)` returns `[field, entry]` pairs; both scans sort and format. Run with `2`.
4. Level 3: add `setWithTtl`, then change only `#getLive` and `#liveFields` to call `isAlive`. Trace the test by hand: set at 10 with ttl 5 means alive at 14, dead at 15.
5. Level 4: walk through the test's first backup at 6. Key `a` is live with no TTL, `b` has `expiresAt` 12 so `remaining` 6, `c` expired at 5 so it is skipped and the count is 2. Restoring at 20 makes `b` expire at 26.
6. Close with the Level 1 answer: "Entries as objects with an expiry, one liveness helper, and timestamps on every method. With those, Levels 3 and 4 were additions."

### Common mistakes
- Storing bare strings at Level 1, then patching expiry checks into five methods at Level 3 and missing one (usually `delete` or a scan).
- Using `<=` in the liveness check. The end is exclusive.
- Counting keys in the map for `backup`'s return value, including keys whose fields are all expired or deleted.
- Storing `expiresAt` in the backup instead of the remaining lifetime, so restored fields are already dead.
- Restoring a reference to the stored snapshot, so later writes corrupt the backup.
- Picking the earliest or the closest backup instead of the latest one at or before `timestampToRestore`.
- Sorting formatted strings instead of field names.

### Follow-ups you will get
- **"Expired data is filling memory."** Add a periodic sweep or a min-heap of `(expiresAt, key, field)` that purges on access; reads still trust `isAlive`.
- **"Add `getWhen(ts, key, field, atTimestamp)`, a historical read."** Store a list of versions per field and binary search; the liveness helper takes the query time.
- **"Make `scanByPrefix` fast for huge records."** Keep fields in a sorted structure or a trie per key; the method's contract is unchanged.
- **"Backups are too big."** Copy-on-write or store deltas since the last backup; restore replays them.
- **"Make it thread safe."** One lock around each method, or a read-write lock since reads dominate; restore must swap the whole map atomically.
- **"Add transactions."** A stack of delta maps over the base store (see lld-05).
- **"What would you change at Level 1?"** Have the three-part answer above ready.

### Practice it
Sit down once for 90 minutes. Write `practicals/p2-inmemory-db/solution.js` (class `InMemoryDB`) and run `node practicals/p2-inmemory-db/test.js` (Python track: `python practicals/p2-inmemory-db/test.py`). Use `node practicals/p2-inmemory-db/test.js 3` to check progress level by level. Levels 1-3 clean plus a partial Level 4 is a strong result. When you finish, count how many places call your liveness check: if it is more than one function body, refactor until it is one, and re-run all tests. Then write your answer to "what would you do differently knowing Level 4" in two sentences and say it out loud.

Then run a Mock in the Agent (Rounds mode) on this item.

<!-- item: lld-03 -->
## Practical P3: Banking System (4 Levels)

### What the interviewer is scoring
- **Validation order and return values.** `null` for missing accounts, same account, or insufficient funds; `true`/`false` for create and cancel.
- **Time handled in one place.** A single `processDuePayments(timestamp)` call at the top of every public method.
- **A history structure designed before you need it.** Append-only `(timestamp, balance)` per account plus binary search makes Level 4's `getBalance` easy.
- **State transitions for payments.** Pending, executed, skipped, cancelled, and ownership after a merge.
- **Calm partial credit.** This is the canonical CodeSignal shape (1 problem, 4 levels, 90 minutes). Levels 1-3 clean and part of Level 4 is a strong score.

### Learn it
#### Data model from Level 1
- `accounts: Map<id, { balance, outgoing }>` for live accounts.
- `history: Map<id, Array<[timestamp, balanceOrNull]>>`, appended every time a balance changes, including creation (balance 0). A `null` entry means "this id stopped existing here". You will not read it until Level 4, but writing it from Level 1 costs one line per mutation, through one helper.

```js
#record(id, ts) { /* push [ts, current balance or null] onto history for id */ }
```

Every balance change goes through a small set of internal helpers (`#credit`, `#debit`) that also call `#record`. Then later levels cannot forget to log.

#### Level 1: accounts and transfers
Check in this order: both accounts exist, source differs from target, source has enough. Only then mutate both balances. Return the source's new balance. An exact-balance transfer is allowed (balance becomes 0).

#### Level 2: top spenders
Add `outgoing` on successful transfers only (failed transfers count for nothing). Build `"id(total)"` strings after sorting by total descending, then id ascending. Include accounts with 0. Do not keep a sorted structure yet; sorting on demand is fine and simpler.

#### Level 3: scheduled payments
- A payment is `{ id, accountId, amount, dueAt, seq, status }` with status `PENDING | EXECUTED | SKIPPED | CANCELLED`. Store all payments in a `Map` by id, so `cancelPayment` is a lookup.
- The id counter is global and only increments on a successful schedule.
- `processDuePayments(ts)`: take every pending payment with `dueAt <= ts`, ordered by `(dueAt, seq)`, and execute or skip each. A linear scan plus sort is acceptable at interview scale; a min-heap is the upgrade if asked.
- **Execute at the due time, not the call time.** Record history with `dueAt`. The test checks the balance at the exact due time.
- A skipped payment is final. It is not retried and does not count as outgoing.
- `cancelPayment` returns `false` unless the payment exists, is `PENDING`, and belongs to the caller.

#### Level 4: merge and point-in-time balance
- **Merge:** add balance and outgoing from account 2 into account 1, reassign account 2's pending payments by changing their `accountId` (ids stay the same), delete account 2 from the live map, record account 1's new balance and a `null` for account 2 at the merge time.
- **getBalance:** binary search the id's history for the last entry with `timestamp <= timeAt`. No entry, or a `null` entry, means `null`. Because entries are appended in time order, the latest entry at a timestamp wins.
- **Id reuse:** after a merge, `createAccount` with the same id must work and append `[ts, 0]` to the same history list. Old queries still see the old balances because history is never overwritten.

A generic helper is all you need for the lookup:

```js
// index of the last element with list[i][0] <= t, or -1
function lastAtOrBefore(list, t) { let lo = 0, hi = list.length - 1, ans = -1;
  while (lo <= hi) { const mid = (lo + hi) >> 1; if (list[mid][0] <= t) { ans = mid; lo = mid + 1; } else hi = mid - 1; }
  return ans; }
```

### Worked example
1. Read Level 1 and write the class with all eight method stubs, each starting with `this.#processDuePayments(timestamp)` (a no-op for now). Add `#record`, call it on create and on every balance change.
2. Level 1 done in about 15 minutes; run `node practicals/p3-banking-system/test.js 1`.
3. Level 2: add `outgoing`, write `topSpenders`. Run with `2`.
4. Level 3: fill in the payment map and `#processDuePayments`. Trace the test: the balance is 101 after the deposit at 9. At the start of the call at 10, payments 1 and 2 are both due; payment 1 (scheduled first) runs and leaves 71, payment 2 needs 500 and is skipped; only then does the deposit of 1 apply, giving 72. Tracing like this catches ordering bugs before you run anything.
5. Level 4: write `mergeAccounts`, then `getBalance` on top of `lastAtOrBefore`. Check the trap tests by hand: `getBalance('a', 16)` must reflect the payment that executed at 16, even though the next call was at 17.
6. Say the design answer out loud: "The Level 1 decision that made Level 4 easy was appending `(timestamp, balance)` on every change."

### Common mistakes
- Forgetting `processDuePayments` in one method (often `topSpenders` or `cancelPayment`), so a due payment shows as pending.
- Recording executed payments at the call's timestamp instead of `dueAt`.
- Retrying skipped payments, or counting them as outgoing.
- Incrementing the payment counter on a failed schedule.
- Checking funds before checking source equals target, or mutating before all checks pass.
- On merge, copying account 2's history into account 1, or deleting account 2's history, which breaks "history before merge still visible".
- Keying history by a fresh object per account instead of by id, so a reused id loses or shadows old history.

### Follow-ups you will get
- **"Add withdrawals and an overdraft limit."** One more caller of `#debit`; the limit is a policy object, not scattered `if`s.
- **"Recurring payments."** After executing, schedule the next occurrence with a new `seq`; the processor loop already handles it.
- **"Millions of payments."** Replace the scan with a min-heap keyed by `(dueAt, seq)` and lazy deletion for cancels.
- **"Top spenders called constantly."** Maintain a sorted structure or heap updated on each outgoing change.
- **"Concurrent transfers."** Lock both accounts in a fixed order (by id) to avoid deadlock; or a single-writer queue.
- **"Unmerge or audit trail."** Store an immutable event log (`MERGED a <- b at t`); balances become a projection of events.
- **"Currency."** Amounts in integer minor units plus a currency code per account; transfers across currencies go through a rate provider.

### Practice it
Warm up with LeetCode 2043 (Simple Bank System) for 15 minutes. Then do one 90-minute sitting: write `practicals/p3-banking-system/solution.js` (class `Bank`) and run `node practicals/p3-banking-system/test.js` (Python track: `python practicals/p3-banking-system/test.py`), using `node practicals/p3-banking-system/test.js 2` to check partial progress. Do not open `practicals/_solutions/` until you finish. Afterwards, list every public method and confirm its first line calls the payment processor, and confirm every balance change goes through one recording helper.

Then run a Mock in the Agent (Rounds mode) on this item.

<!-- item: lld-04 -->
## SOLID Principles & The 5 Interview Design Patterns

### What the interviewer is scoring
- **Scoping before coding.** You state the core operations and what is out of scope.
- **Entities with one clear responsibility each**, and relationships that prefer composition.
- **Interfaces that hide variation.** The part most likely to change sits behind an interface.
- **Pattern use with a reason.** Naming a pattern is worth nothing; explaining what change it absorbs is worth a lot. Using six patterns on a small problem is a negative signal.
- **Extensibility under a live curveball** and readable, testable code.

### Learn it
#### SOLID, interview version
- **Single Responsibility:** a class has one reason to change. `ParkingLot` allocates spots; it does not compute prices or print receipts.
- **Open/Closed:** add behavior by adding a class, not by editing a `switch`. A new pricing rule is a new `PricingStrategy`.
- **Liskov Substitution:** a subclass must work anywhere its parent does. If `Square extends Rectangle` breaks `setWidth`, use composition instead.
- **Interface Segregation:** small interfaces. A `Printer` that must also `fax()` is a smell.
- **Dependency Inversion:** high-level code depends on interfaces passed in (constructor injection), not on concrete classes it creates. This is also what makes it testable: inject a fake clock or a fake payment gateway.
- **Composition over inheritance:** "has a policy" beats "is a subtype" for anything that varies at runtime.

#### The 7-step LLD flow
1. **Scope** (5 min): operations, scale, single process or distributed, out-of-scope list.
2. **Entities and relationships** (5 min): nouns from the requirements; enums for fixed sets (`VehicleSize`, `OrderStatus`); who owns whom, composition.
3. **Interfaces** (8 min): public method signatures and the strategy interfaces.
4. **Main path** (12 min): write the code for the most important operation, from start to end.
5. **Trace** (5 min): follow one scenario through your code out loud, with real values. Fix what you find.
6. **Edge cases and concurrency** (5 min): validation, money in integer cents, locking.
7. **Extension** (5 min, if asked): absorb the interviewer's new requirement and show which file changes.

Together this is 45 minutes, or 40 without the extension. The split is our suggestion, not a company rule. Ask at the start if the interviewer wants code that runs, or only the classes and methods. If they want no code, use the 12 minutes for the methods that are hardest to get right.

#### The five patterns and when each one fits
| Pattern | Use when | Interview examples |
| --- | --- | --- |
| Strategy | One step has several interchangeable rules | pricing, payment method, eviction policy, split rule |
| State | Allowed actions depend on the current lifecycle stage | vending machine, order, elevator, document approval |
| Observer | Other parts react to events without the source knowing them | notifications, audit log, metrics |
| Factory | Creation logic depends on input type | `VehicleFactory.from('truck')`, parsing commands |
| Singleton | Exactly one shared instance is truly required | config, an ID generator; mention it is hard to test, prefer injection |

```js
class PricingStrategy { price(ticket, now) { throw new Error('abstract'); } }
class HourlyPricing extends PricingStrategy {
  constructor(centsPerHour) { super(); this.rate = centsPerHour; }
  price(t, now) { return Math.ceil((now - t.entryTime) / 3_600_000) * this.rate; }
}

class EventBus {               // Observer
  #subs = new Map();
  on(type, fn) { (this.#subs.get(type) ?? this.#subs.set(type, []).get(type)).push(fn); }
  emit(type, payload) { for (const fn of this.#subs.get(type) ?? []) fn(payload); }
}
```

### Worked example
**Prompt: design a vending machine.**
1. **Scope:** select a product, insert money, dispense, return change, cancel. Out of scope: card payments, networked inventory (mention them as extensions).
2. **Entities and relationships:** `Product { code, name, priceCents }`, `Inventory` (code to count), `VendingMachine`, `CoinBox`, state classes. The machine has an inventory, a coin box, and a current state.
3. **Interfaces:** every state implements `selectProduct`, `insertMoney`, `dispense`, `cancel`; the machine delegates to `this.state`.
4. **Main path:** select, pay, dispense, with a product that is there and enough money. The first state:

```js
class IdleState {
  constructor(m) { this.m = m; }
  selectProduct(code) { if (!this.m.inventory.has(code)) throw new Error('sold out');
    this.m.selected = code; this.m.setState(new HasSelectionState(this.m)); }
  insertMoney() { throw new Error('select a product first'); }
}
```

Invalid actions in a state throw or return an error result. That removes the tangle of `if (status === ...)` checks in every method.
5. **Trace:** "A cola costs 150. I select it, so the state is now `HasSelection`. I insert 200. The machine dispenses, gives back 50, the count goes from 3 to 2, and the state is `Idle` again."
6. **Edge cases and concurrency:** exact change unavailable (refund and return to idle), product sells out between selection and payment, money in integer cents. A physical machine is single-user, but if it were networked, guard the inventory decrement.
7. **Extension:** "accept cards". Add a `PaymentMethod` Strategy (`CashPayment`, `CardPayment`); states call `paymentMethod.charge(amount)`. "Notify ops when stock is low": `Inventory` emits `lowStock` on an `EventBus`; the machine code does not change.

### Common mistakes
- Jumping into code before step 1, then discovering a requirement halfway.
- Polishing edge cases before the main path works. After 30 minutes you have perfect input checks and nothing to show. Write the edge case down, say "I will come back to this", and go on.
- Going silent after a hint. The interviewer cannot see if you understood it. Say it in your own words, say what you will change, then change it. If you do not agree, say why.
- God class: one `System` class with every method.
- Inheritance for things that vary at runtime (`CardVendingMachine extends VendingMachine`).
- Pattern stuffing: Singleton plus Factory plus Builder on a 40-line problem.
- Status enums with `switch` in every method where the State pattern would localize the rules.
- Floats for money, and no word about concurrency when shared resources exist.
- Silent failure on invalid transitions instead of a clear error.

### Follow-ups you will get
- **"Add a new pricing rule (weekend rate)."** New Strategy class; nothing else changes (Open/Closed).
- **"Add a new state, such as Maintenance."** New State class plus the transitions that lead to it.
- **"Send an email and log an audit event on each sale."** Two Observers subscribed to a `sale` event.
- **"How do you unit test this?"** Inject strategies, clock and repositories through constructors; assert on fakes.
- **"Why not a Singleton for the machine?"** Global state hurts tests; one instance wired at startup gives the same effect.
- **"Two users at once."** Lock or serialize the critical section (inventory decrement plus payment) and keep it small.
- **"Where would you NOT use a pattern?"** Anywhere there is only one implementation and no stated reason for a second.

### Practice it
Start small: the five [object-design drills](../practicals/lld-drills/README.md) take 15-25 minutes each and come with tests. Then do a full one. In 40 minutes, design and code a vending machine in JavaScript or Python: run steps 1 to 6 out loud with a timer, and write the State classes and a `PricingStrategy`. After that, add two curveballs (card payments, low-stock alert) and note which files changed. If either curveball edits more than one existing class, refactor. Repeat with an order lifecycle (`PLACED -> PAID -> SHIPPED -> DELIVERED`, plus `CANCELLED`).

Then run a Mock in the Agent (Rounds mode) on this item.

<!-- item: lld-05 -->
## OOD: Versioned Key-Value Store with Transactions

### What the interviewer is scoring
- **Clarified semantics.** What `commit` commits (innermost only, or everything), what `rollback` returns with no transaction, whether reads inside a transaction see uncommitted writes.
- **The right representation.** A stack of delta maps, a tombstone for deletes, and an explanation of why.
- **Complexity of each operation**, especially O(1) `rollback`.
- **Correct nested behavior** across `set`, `delete`, `get`, `commit`, `rollback`.
- **Extension to timestamped versions** without a redesign.

### Learn it
#### Entities
- `base: Map<key, value>`: committed data.
- `frames: Array<Map<key, value | TOMBSTONE>>`: one delta map per open transaction, innermost last.
- `TOMBSTONE`: a unique sentinel (`Symbol('deleted')`) meaning "deleted in this frame". You need it because "not in this frame" and "deleted in this frame" are different facts.

#### Operations
- `set(k, v)`: write into the top frame if one exists, else into `base`.
- `delete(k)`: write `TOMBSTONE` into the top frame, else delete from `base`.
- `get(k)`: look from the top frame down to the bottom frame, then `base`. The first frame that has the key decides: a tombstone means `null`.
- `begin()`: push an empty `Map`. O(1).
- `rollback()`: pop the top frame. O(1), because nothing was written to the layers below. Return an error or `false` if no transaction is open.
- `commit()`: merge the top frame into the frame below it (or into `base` if it is the last frame). When merging into `base`, a tombstone becomes an actual delete; when merging into a parent frame, the tombstone is copied as-is, because the parent might shadow a value in `base`. Cost is O(size of the top frame).

```js
const TOMBSTONE = Symbol('deleted');
class TxKV {
  #base = new Map(); #frames = [];
  get(k) {
    for (let i = this.#frames.length - 1; i >= 0; i--) {
      if (this.#frames[i].has(k)) { const v = this.#frames[i].get(k); return v === TOMBSTONE ? null : v; }
    }
    return this.#base.has(k) ? this.#base.get(k) : null;
  }
  begin() { this.#frames.push(new Map()); }
  rollback() { if (!this.#frames.length) return false; this.#frames.pop(); return true; }
}
```

`get` is O(depth). If reads dominate and nesting is deep, mention the alternative: an undo log (write to `base` directly and push the old value onto the frame's undo list), which makes `get` O(1) and `rollback` O(writes in frame).

#### Timestamped versions
Keep `versions: Map<key, Array<[ts, value | TOMBSTONE]>>` appended in increasing time. `getAt(k, ts)` binary searches for the last version at or before `ts`. Commit stamps all writes of the frame with the commit time. This is the core idea behind MVCC: readers pick a snapshot timestamp and never block writers.

#### Concurrency notes
In one process, a single lock around commit is enough. For concurrent transactions, discuss optimistic concurrency: record the version of each key a transaction read, and at commit abort if any changed (write conflict detection). That is snapshot isolation in one paragraph.

### Worked example
1. **Clarify:** "Nested transactions allowed. `commit` merges only the innermost into its parent; I can add `commitAll` if needed. `rollback` without a transaction returns false." Some HackerRank versions say commit closes all transactions; ask.
2. **Trace a scenario out loud** before coding:
   - `set a 1`, `begin`, `set a 2`, `begin`, `delete a`, `get a` returns `null` (tombstone in top frame).
   - `rollback` pops the inner frame; `get a` returns 2.
   - `commit` merges `{a: 2}` into base; `get a` returns 2 and no transaction is open.
3. **Code** `get`, `set`, `delete`, `begin`, `rollback`, `commit` with the sentinel. Point at `rollback` and say "O(1), nothing to undo".
4. **Test** the nasty case: base has `a = 1`; `begin`, `begin`, `delete a`, `commit` (tombstone moves to the outer frame, `a` still hidden), `rollback` (outer frame gone, `a` is 1 again).
5. **Extend:** add `count(value)` (how many keys equal a value). Keep a `counts` map for base and recompute deltas on commit, or say you would compute it on demand at interview scale.

### Common mistakes
- Deleting the key from the top frame on `delete`, which makes the base value reappear.
- Copying the whole store on `begin` (O(n) per begin, and it misses the point of the question).
- Turning a tombstone into a delete when committing into a parent frame, losing the shadowing.
- Applying `commit` to every frame when the spec meant the innermost one, or the reverse.
- Using `null` as the tombstone when `null` might be a legitimate value.
- Not defining behavior for `rollback` or `commit` with no open transaction.

### Follow-ups you will get
- **"`commit` should commit everything."** Fold frames bottom-up into base; same merge helper in a loop.
- **"Add `count(value)` in O(1)."** Maintain value counts per frame as deltas; merge them on commit.
- **"Read a key as of a past time."** Versions list plus binary search, as above.
- **"Make it thread safe with concurrent transactions."** Per-transaction frames, optimistic validation at commit, a commit lock.
- **"Persist it."** Write-ahead log of committed frames, replay on startup, periodic snapshots.
- **"Memory grows with old versions."** Garbage collect versions older than the oldest active snapshot.
- **"Deep nesting makes `get` slow."** Switch to an undo-log design and state the trade-off.

### Practice it
In 40 minutes, implement `TxKV` with `get`, `set`, `delete`, `begin`, `rollback`, `commit` in a scratch file and write at least 8 assertions with Node's `assert`, including the double-nested delete case above and both "no transaction" cases. Then add `getAt(key, ts)` with a versions list in 15 more minutes. Explain out loud the O() of each method and the undo-log alternative.

Then run a Mock in the Agent (Rounds mode) on this item.

<!-- item: lld-06 -->
## OOD: Parking Lot / Portfolio / Ride-Booking Model

### What the interviewer is scoring
- **Domain modeling.** Clean entities and enums named the way the business talks.
- **Separated concerns.** Allocation policy, pricing and persistence or I/O are not mixed into the domain objects.
- **Correct money and quantity math** (integer cents, average cost).
- **A concrete concurrency answer** for double allocation.
- **Absorbing a live extension** (electric charging spots, short selling, surge pricing) with a small change.

### Learn it
#### Parking lot model
- Enums: `VehicleSize { MOTORCYCLE, CAR, TRUCK }`, `SpotSize { SMALL, MEDIUM, LARGE }`.
- `Vehicle { plate, size }`, `Spot { id, floor, size, vehicle }`, `Floor { number, spots }`, `Ticket { id, plate, spotId, entryTime }`.
- `ParkingLot` coordinates; it owns floors, an `AllocationPolicy` and a `PricingStrategy`.

```js
class ParkingLot {
  constructor(floors, allocation, pricing, clock = () => Date.now()) {
    Object.assign(this, { floors, allocation, pricing, clock });
    this.activeTickets = new Map();          // ticketId -> Ticket
  }
  park(vehicle) {
    const spot = this.allocation.findSpot(this.floors, vehicle);   // e.g. nearest fitting spot
    if (!spot) return null;
    spot.occupy(vehicle);
    const ticket = new Ticket(vehicle.plate, spot.id, this.clock());
    this.activeTickets.set(ticket.id, ticket);
    return ticket;
  }
}
```

`unpark(ticketId)` frees the spot, asks `pricing.price(ticket, now)` for the fee in cents, and returns a receipt. Printing, HTTP and the database live outside this class: that is "business logic separate from I/O".

Allocation policies: first fit, nearest to entrance, smallest fitting spot (best fit, saves large spots for trucks). Keep free spots indexed per size (a set or a min-heap by distance) so allocation is not a full scan.

#### Portfolio model
`Portfolio { cashCents, positions: Map<symbol, { qty, costCents }> }`.
- `buy(symbol, qty, priceCents)`: check cash, subtract `qty * priceCents`, add `qty` and the same amount to `costCents`.
- `sell(symbol, qty, priceCents)`: check holdings; average cost per share is `costCents / qty` before the sale; reduce `costCents` proportionally so the average stays the same; realized profit is `proceeds - removedCost`; add proceeds to cash.
- `position(symbol)` and `averageCost(symbol)`; clarify rounding (keep cost totals, divide only when reporting).

#### Ride-booking model
`Rider`, `Driver { status: OFFLINE | AVAILABLE | ON_TRIP, location }`, `Trip { status: REQUESTED | MATCHED | IN_PROGRESS | COMPLETED | CANCELLED }`, a `MatchingStrategy` (nearest available driver) and a `FareStrategy` (base plus per km plus per minute, times surge). Trip status is a State machine.

#### Preventing double allocation
- **One process:** make "find and claim" one atomic step. Hold a lock around `findSpot` plus `occupy`, or let `spot.tryOccupy(vehicle)` succeed only if the spot is still free and retry on failure.
- **Database:** `UPDATE spots SET plate = ? WHERE id = ? AND plate IS NULL` and check the affected row count (a conditional write), or `SELECT ... FOR UPDATE SKIP LOCKED`, or a version column for optimistic locking.
- **Distributed drivers:** the same conditional write on the driver's status (`AVAILABLE -> ON_TRIP`); the loser of the race picks the next candidate.

### Worked example
**Prompt: parking lot, three floors, three spot sizes, hourly pricing.**
1. Scope: park, unpark, fee, availability per floor. Out of scope: reservations, payment processing.
2. Entities, enums and who owns what, as above; fit rule: a vehicle fits a spot of equal or larger size.
3. Interfaces: `AllocationPolicy.findSpot(floors, vehicle)`, `PricingStrategy.price(ticket, now)`.
4. Main path: code `park` and `unpark` with an injected clock so tests control time.
5. Trace out loud: a car comes at 10:00 and gets the first free medium spot. It leaves at 11:20, so it pays for two hours. The spot is free again, and the ticket is gone.
6. Edge cases and concurrency: lot full returns `null`; unknown or reused ticket is an error; fee rounds up partial hours; money in cents. Explain the atomic claim.
7. Extension "EV charging spots": add a `features` set on `Spot` and an `EVAwareAllocation` policy; `ParkingLot` is untouched.

### Common mistakes
- Putting the fee calculation inside `Vehicle` or `Spot`.
- A `Car`, `Truck`, `Motorcycle` class tree with no behavior differences; an enum is enough.
- Scanning every spot on every `park` without mentioning an index.
- "Use a lock" with no detail of what is locked and for how long, or locking the whole lot during payment.
- Float money; average cost recomputed from rounded per-share values.
- Allowing `sell` of more shares than held, or `buy` beyond cash, without a clear error.

### Follow-ups you will get
- **"Add reservations."** A `Reservation` entity holds a spot for a window; allocation skips reserved spots.
- **"Weekend and overnight pricing."** New `PricingStrategy`, or a composite strategy that sums rules.
- **"Display free spots per floor in real time."** Spots emit events; a display board observes them.
- **"Short selling" or "FIFO tax lots".** Positions hold a list of lots; a `CostBasisStrategy` (average or FIFO) decides which lots a sale consumes.
- **"Surge pricing for rides."** A multiplier provider feeds `FareStrategy`; the trip code is unchanged.
- **"Several entrances, many concurrent cars."** Per-size free-spot pools with atomic pop; database conditional writes.
- **"How do you test it?"** Fake clock, deterministic allocation policy, assertion on fees at boundaries (exactly 60 minutes, 61 minutes).

### Practice it
Pick the parking lot. In 40 minutes, write the enums, entities, `ParkingLot.park/unpark`, a `SmallestFitAllocation` and an `HourlyPricing`, with an injected clock and five `assert` tests (full lot, fit rules, fee rounding, bad ticket, freed spot reused). Then spend 15 minutes on the portfolio's `buy/sell/averageCost` with integer cents and write down your answer to the double-allocation question in three sentences.

Three of the [object-design drills](../practicals/lld-drills/README.md) train parts of this item: "Seat booking" (who may change what), "Room dates" (bookings that overlap) and "Lost update" (the version column from the list above).

Then run a Mock in the Agent (Rounds mode) on this item.

<!-- item: lld-07 -->
## OOD: Production-Clean LRU/LFU Cache & Rate Limiter

### What the interviewer is scoring
- **Going past the LeetCode answer.** The O(1) data structure is the entry ticket; an interface, an injected policy and a testable clock are the score.
- **Policy behind an interface.** Eviction or rate-limit algorithm can be swapped without touching the public class.
- **TTL and time handling** with an injectable clock.
- **Concurrency awareness** that is specific (what is locked, why) and honest about the language runtime.
- **Tests at the boundaries.**

### Learn it
#### Cache design
```js
class EvictionPolicy {            // interface
  recordAccess(key) {}            // on get or put of an existing key
  recordInsert(key) {}
  remove(key) {}
  victim() {}                     // key to evict
}
class Cache {
  constructor(capacity, policy, clock = () => Date.now()) { /* Map<key, {value, expiresAt}> */ }
  get(key) {} put(key, value, ttlMs) {} delete(key) {}
}
```

- **LRU:** a hash map plus a doubly linked list; move a node to the front on access, evict from the tail. In JavaScript you can use one `Map`, because it keeps insertion order: on access, `delete` then `set` to move a key to the end; the victim is `map.keys().next().value`. Say that out loud, then offer the linked-list version if they want the classic answer.
- **LFU:** `keyToFreq`, `freqToKeys: Map<freq, Set>` (a `Set` keeps insertion order, so ties break by least recently used), and a `minFreq` counter. On access, move the key from bucket `f` to `f + 1` and bump `minFreq` if bucket `f` emptied and was the minimum. On insert, `minFreq = 1`. All O(1).
- **TTL:** store `expiresAt`; check on `get` (lazy expiry) and treat expired as missing. Optionally a periodic sweep or a min-heap by expiry to reclaim memory. Expired entries must also be removed from the policy.
- **Capacity edges:** capacity 0 stores nothing; `put` on an existing key updates without evicting.

#### Rate limiter design
```js
class RateLimiter { allow(clientId) { throw new Error('abstract'); } }
class TokenBucket extends RateLimiter {
  constructor(capacity, refillPerSec, clock) { super(); Object.assign(this, { capacity, refillPerSec, clock }); this.buckets = new Map(); }
}
```

- **Token bucket:** per client `{ tokens, lastRefill }`. On each request, refill lazily: `tokens = min(capacity, tokens + elapsedSec * rate)`, then take one token if `tokens >= 1`. Allows bursts up to capacity; no background timer needed.
- **Fixed window:** a counter per window; simple but allows 2x bursts at the boundary.
- **Sliding window log:** a queue of timestamps per client; drop those older than the window; exact but memory heavy.
- **Sliding window counter:** weight the previous window's count by overlap; a good approximation in O(1) memory.

#### Concurrency
- Node.js runs your JavaScript on one thread, so a synchronous `get` or `allow` cannot interleave. Races appear only across `await` points (for example, a cache that loads from a database on a miss: use a "pending promise" map so concurrent misses share one load).
- In Java or Go: a lock per cache (simple), lock striping by key hash (more throughput), or a concurrent map plus a lock for the eviction list. For the limiter, an atomic compare-and-set on the bucket, or a lock per client key.
- Distributed limiter: keep the bucket in Redis and update it atomically with a Lua script.

### Worked example
**Prompt: build a cache with pluggable eviction and TTL.**
1. Clarify: capacity in entries, per-entry TTL optional, single process, eviction policy chosen at construction.
2. Write the `Cache` class against `EvictionPolicy`; `get` checks expiry via the injected clock and calls `policy.recordAccess`.
3. Implement `LRUPolicy` with an ordered `Map` of keys. On `put` at capacity, evict `policy.victim()` from both stores.
4. Tests with a fake clock: capacity 1 replaces; capacity 0 never stores; a get at exactly `expiresAt` misses; updating an existing key does not evict; LRU order changes after `get`.
5. Swap in `LFUPolicy` without touching `Cache`; that is the extensibility signal they want.
6. Concurrency: explain the single-thread runtime, the `await` race, and what you would lock in Java.

### Common mistakes
- Hard-coding LRU inside the cache so LFU needs a rewrite.
- Using `Date.now()` directly, which makes TTL and limiter tests flaky or impossible.
- Forgetting to remove expired or deleted keys from the policy's structures, so the policy evicts a ghost.
- LFU without the `minFreq` update when a bucket empties.
- Token bucket refilled by a timer per client (does not scale), or refilling without capping at capacity.
- Claiming "JavaScript has no concurrency problems" without mentioning async interleaving.

### Follow-ups you will get
- **"Add a new eviction policy (FIFO, random)."** New `EvictionPolicy` class only.
- **"Cache must load missing values from a slow source."** Read-through with a loader function and request coalescing.
- **"Per-user limits plus a global limit."** Compose limiters: `allow` only if all children allow.
- **"Different limits per API plan."** A limit config lookup feeds the limiter; the algorithm is unchanged.
- **"Return how long to wait."** `allow` returns `{ allowed, retryAfterMs }`; the HTTP layer sends 429 with `Retry-After`.
- **"Run on 20 servers."** Central store (Redis) with atomic scripts, or local limiters with a split quota.
- **"Memory bound by bytes, not entries."** Track size per entry; evict until under the byte budget.

### Practice it
In 45 minutes, write `Cache` with an `EvictionPolicy` interface, an `LRUPolicy`, TTL with an injected clock, and 8 `assert` tests covering capacity 0, capacity 1, exact-expiry boundary, update-without-evict and LRU reordering. Then add `LFUPolicy` without editing `Cache`. Next session, write a `TokenBucket` limiter with a fake clock and test burst, refill and cap.

Then run a Mock in the Agent (Rounds mode) on this item.

<!-- item: lld-08 -->
## OOD: In-Memory File System

### What the interviewer is scoring
- **Clean tree modeling** with the Composite pattern.
- **Path handling** that is centralized and robust (root, trailing slashes, missing parents).
- **Precise method semantics.** `ls` on a file versus a directory, `mkdir -p` behavior, append versus overwrite.
- **Composable search** that adds new filters without editing the search code.
- **Extension and concurrency discussion** (move, delete, permissions, locking).

### Learn it
#### Composite model
```js
class Node { constructor(name, parent) { this.name = name; this.parent = parent; } isDir() { return false; } }
class File extends Node { constructor(name, parent) { super(name, parent); this.content = ''; }
  get size() { return this.content.length; } get extension() { const i = this.name.lastIndexOf('.'); return i > 0 ? this.name.slice(i + 1) : ''; } }
class Directory extends Node { constructor(name, parent) { super(name, parent); this.children = new Map(); } isDir() { return true; } }
```

A `Directory` holds a `Map<name, Node>`, so the tree is trie-like: each path segment is one map lookup. Treat `File` and `Directory` uniformly where it makes sense (both have `name`, `parent`, a path), and keep directory-only behavior on `Directory`.

#### One path helper
```js
const parts = (path) => path.split('/').filter(Boolean);   // '/a//b/' -> ['a', 'b']
```

Write `#walk(path, { create })` once: start at root, follow each segment, create directories when `create` is true, throw or return `null` when a segment is missing or a file is in the middle of the path. Every public method uses it.

#### Operations (LeetCode 588 semantics)
- `ls(path)`: if the path is a file, return `[fileName]`; if a directory, return the sorted child names.
- `mkdir(path)`: create all missing directories (like `mkdir -p`).
- `addContentToFile(path, content)`: create the file (and parents) if missing, else **append**.
- `readContentFromFile(path)`: return the content.

#### Search with the Specification pattern
```js
class Filter { matches(node) { throw new Error('abstract'); } }
class ExtensionFilter extends Filter { constructor(ext) { super(); this.ext = ext; } matches(n) { return !n.isDir() && n.extension === this.ext; } }
class MinSizeFilter extends Filter { constructor(b) { super(); this.b = b; } matches(n) { return !n.isDir() && n.size >= this.b; } }
class AndFilter extends Filter { constructor(...fs) { super(); this.fs = fs; } matches(n) { return this.fs.every((f) => f.matches(n)); } }
class OrFilter extends Filter { constructor(...fs) { super(); this.fs = fs; } matches(n) { return this.fs.some((f) => f.matches(n)); } }
```

`find(startPath, filter)` does a DFS (or BFS) from the start directory and collects nodes where `filter.matches(node)`. The traversal never changes when you add `NameRegexFilter` or `ModifiedAfterFilter`; that is Open/Closed in action. Use an explicit stack if the tree can be deep.

### Worked example
1. Clarify: absolute paths only, `/` separator, names unique within a directory, content as strings, single process.
2. Draw the tree for `/a/b/c.txt` and say "root is a `Directory` with name empty; each segment is a map lookup".
3. Code the classes, `parts`, and `#walk`. Then the four operations, each 2-5 lines on top of `#walk`.
4. Trace: `mkdir('/a/b')`, `addContentToFile('/a/b/c.txt', 'hi')`, `addContentToFile('/a/b/c.txt', '!')`, `ls('/a/b')` returns `['c.txt']`, `ls('/a/b/c.txt')` returns `['c.txt']`, `readContentFromFile` returns `'hi!'`.
5. Add search: `find('/', new AndFilter(new ExtensionFilter('txt'), new MinSizeFilter(2)))`. Show that adding `OrFilter` was a new class only.
6. Discuss: `size` of a directory as a recursive sum (cache it and update ancestors on write if it is queried often).

### Common mistakes
- Splitting paths in every method, with slightly different handling of `'/'` and trailing slashes.
- `ls` on a file returning the parent's listing, or forgetting to sort.
- Overwriting content in `addContentToFile` instead of appending.
- One `Node` class with an `isDir` flag and `if` branches everywhere, or a `File` that has a `children` field.
- Search implemented as a growing `if (byExt) ... if (bySize) ...` function with flags.
- Recursion with no mention of depth limits, or no plan for symlink cycles.

### Follow-ups you will get
- **"Add `rm` and `mv`."** `#walk` to the parent, then delete or re-link the child in the parent's map; update `parent`.
- **"Add file permissions or owners."** Metadata on `Node`; a permission check before each operation (or a decorator).
- **"Add symlinks."** A `Link` node type; `#walk` resolves it and tracks visited nodes to stop cycles.
- **"Search by last-modified time or by name pattern."** New `Filter` subclasses; add `modifiedAt` on writes.
- **"Huge files."** Store content as chunks or a rope; `size` stays a stored number.
- **"Concurrent writers."** A lock per file for content, a lock per directory for its children; take locks in path order to avoid deadlock, or use a read-write lock on the tree.
- **"Make `ls` paginated."** Keep children in a sorted structure and return a cursor.

### Practice it
In 40 minutes, implement the file system (`ls`, `mkdir`, `addContentToFile`, `readContentFromFile`) and check it against LeetCode 588's examples. Then add `find(path, filter)` with `ExtensionFilter`, `MinSizeFilter`, `NameContainsFilter`, `AndFilter`, `OrFilter`, and `NotFilter`, with 6 `assert` tests. Finally add `mv` and confirm no existing method changed.

Then run a Mock in the Agent (Rounds mode) on this item.

<!-- item: lld-09 -->
## OOD: Splitwise / Transaction Fee & Ledger Engine

### What the interviewer is scoring
- **Money correctness.** Integer cents everywhere, an explicit rounding rule, and remainders that never lose or invent a cent.
- **Immutable records.** Expenses and transactions are never edited in place; corrections are new records.
- **Strategy for split or fee rules**, so a new rule is a new class.
- **Validation** (percentages sum to 100, exact amounts sum to the total, unknown users).
- **Clear balance and settlement logic**, and for Stripe-style prompts, clean parsing and reporting.

### Learn it
#### Splitwise entities
- `User { id, name }`.
- `Expense { id, paidBy, amountCents, splits: Array<{ userId, amountCents }>, createdAt }`, frozen with `Object.freeze` after creation.
- `SplitStrategy.split(amountCents, participants, params)` returns the per-user amounts.
- `Ledger`: an append-only list of expenses plus a derived `balances: Map<userId, netCents>` (positive means others owe them).

#### Split strategies and remainders
```js
class EqualSplit {
  split(total, users) {
    const base = Math.floor(total / users.length), extra = total % users.length;
    return users.map((u, i) => ({ userId: u, amountCents: base + (i < extra ? 1 : 0) }));
  }
}
```
1000 cents among 3 users gives 334, 333, 333. The sum always equals the total. Decide (and say) who gets the extra cent: first participants, the payer, or a deterministic order.
- **Exact:** validate that the amounts sum to the total; reject otherwise.
- **Percentage:** store basis points (1% = 100 bps) to avoid decimals; validate the sum is 10,000; compute floors and give leftover cents to the largest fractional remainders.

#### Balances and settlement
On each expense: the payer gains `amountCents`, each participant loses their share. Balances always sum to zero; assert it in tests.
To settle: put creditors and debtors in two max-heaps by amount; repeatedly match the largest debtor with the largest creditor and transfer the smaller of the two. This yields at most n - 1 payments. Finding the true minimum number of payments is NP-hard (it reduces to subset-sum style grouping); mention it, do not attempt it.

#### Fee engine and ledger (Stripe style)
- Fee rule example: 2.9% + 30 cents. Compute `Math.round(amount * 290 / 10000) + 30` in integers, and state the rounding mode (half up, or banker's rounding) because the spec will care.
- Rules vary by card type, country, currency: a `FeeStrategy` per rule, chosen by a resolver; or a rules table.
- **Double-entry ledger:** every transaction is a set of entries across accounts that sums to zero (customer -fee, merchant +net, platform +fee). Refunds are new reversing entries, never edits.
- **CSV reconciliation:** parse both sources into maps keyed by transaction id; report missing on either side and amount or status mismatches. Keep parsing, matching and reporting as three functions.

### Worked example
**Prompt: build Splitwise with equal, exact and percentage splits.**
1. Clarify: groups optional, single currency, balances per pair or net per user (choose net, then derive pairs on settlement).
2. Entities and `SplitStrategy` interface; factory `SplitStrategy.for(type)`.
3. Code `addExpense(paidBy, amountCents, type, participants, params)`: get the strategy, compute splits, validate the sum, freeze, append, update balances.
4. Test: 1000 cents split equally among A, B, C and paid by A gives shares 334, 333, 333, so the balances are A +666 (paid 1000, own share 334), B -333, C -333. Say the numbers aloud and check they sum to zero. Percentages of 3333, 3333 and 3334 basis points on 1000 cents give 333, 333, 334, which also sum to the total.
5. `settle()` with the two heaps; walk a 3-person example.
6. Curveball: "add multiple currencies". Amounts carry a currency code; balances are kept per currency, or converted through an injected rate provider at expense time and the rate is stored on the immutable record.

### Common mistakes
- Using `amount / 3` on dollars and ending up with 333.33333 or a lost cent.
- Rounding each split independently so the parts do not sum to the total.
- Editing an expense in place, which breaks history and audit.
- Recomputing balances from scratch with floats, or forgetting the payer's own share.
- A `switch (splitType)` inside `addExpense` instead of strategies.
- No validation of percentages or exact amounts.
- Claiming the greedy settlement is optimal.

### Follow-ups you will get
- **"Add a shares-based split (2:1:1)."** New strategy using the same remainder distribution.
- **"Delete or edit an expense."** Append a reversing expense; balances update by applying it.
- **"Show history between two users."** Filter the immutable expense list; balances remain derived.
- **"Volume discount on fees above 1M dollars a month."** A strategy that reads monthly volume; or a tiered rule in the table.
- **"Currency conversion."** Store rate and source amount on the record; never re-convert historical records.
- **"Reconciliation file has duplicates or late rows."** Key by id, keep first or flag duplicates, report.
- **"Concurrent expense additions."** Append-only log with a lock or a single writer; balances are a projection that can be rebuilt.

### Practice it
In 45 minutes, implement `Ledger` with `EqualSplit`, `ExactSplit` and `PercentSplit` (in basis points), `addExpense`, `balances()` and `settle()`. Write tests: 1000 cents three ways, 1 cent among 3 users, percentages that do not sum to 100 (rejected), and a check that balances always sum to zero. Then write a 15-minute fee calculator for "2.9% + 30 cents" with an explicit rounding mode and three boundary tests.

Then run a Mock in the Agent (Rounds mode) on this item.

<!-- item: lld-10 -->
## OOD: Elevator System / Delayed Task Scheduler

### What the interviewer is scoring
- **State machines that are explicit.** Named states and allowed transitions, not booleans.
- **Policy separated from mechanism.** The dispatcher (which elevator, which task next) is a strategy; the elevator or worker just executes.
- **Time handled testably.** A tick-based simulation or an injected clock.
- **Lifecycle edges:** idle, direction changes, cancellation, graceful shutdown.
- **Concurrency reasoning** for the scheduler (timer thread, workers, wake-ups).

### Learn it
#### Elevator model
- `Direction { UP, DOWN, IDLE }`, `ElevatorState { IDLE, MOVING, DOORS_OPEN, MAINTENANCE }`.
- `Elevator { id, currentFloor, direction, state, stops: Set<floor> }` with `step()` that moves one floor or opens doors.
- Requests: **hall calls** `{ floor, direction }` from a floor button, and **car calls** `{ floor }` from inside a car.
- `Dispatcher` (Strategy) assigns hall calls to an elevator: nearest idle car, or the nearest car already moving toward the floor in the same direction.
- `ElevatorSystem` owns elevators and the dispatcher and calls `tick()` on each.

**LOOK algorithm** (the practical version of SCAN): keep moving in the current direction while there are stops ahead; when none remain ahead, reverse if there are stops behind, else go idle. SCAN goes all the way to the end floor before reversing; LOOK reverses at the last request, which is what real elevators do.

```js
class LookPolicy {
  nextDirection(e) {
    const ahead = [...e.stops].some((f) => (e.direction === 'UP' ? f > e.currentFloor : f < e.currentFloor));
    if (ahead) return e.direction;
    return e.stops.size ? (e.direction === 'UP' ? 'DOWN' : 'UP') : 'IDLE';
  }
}
```

#### Delayed task scheduler model
- `Task { id, runAt, fn, status }`, a **min-heap** by `runAt` (ties by sequence number), a timer loop, and a worker pool.
- `schedule(fn, delayMs)` pushes into the heap and wakes the timer loop if the new task is now the earliest.
- The timer loop waits until the top task's `runAt` (or until woken), pops all due tasks and hands them to workers. It never runs task code itself, so a slow task does not delay others.
- `cancel(id)`: mark the task cancelled (lazy deletion) and skip it when popped.
- **Shutdown:** stop accepting new tasks, then either drain due tasks or drop pending ones (clarify), signal the timer loop, wait for workers to finish in-flight tasks with a timeout.
- In Java this is `ScheduledThreadPoolExecutor`: a `DelayQueue`, a lock and a condition variable. In Node, you keep one `setTimeout` armed for the earliest task and re-arm it when a new earliest arrives.

### Worked example
**Prompt: design an elevator system for a 20-floor building with 3 cars.**
1. Clarify: capacity ignored at first, one tick moves one floor, doors open for one tick, a hall call is assigned once.
2. Entities and enums as above. Show the state transitions: `IDLE -> MOVING` on a new stop, `MOVING -> DOORS_OPEN` at a stop, `DOORS_OPEN -> MOVING` or `IDLE` after.
3. `ElevatorSystem.requestPickup(floor, dir)` calls `dispatcher.assign(elevators, request)`, which adds a stop to the chosen car. `pressButton(carId, floor)` adds a car call.
4. `tick()`: each car asks its `LookPolicy` for a direction, moves or opens doors, and removes the stop when served.
5. Simulate: car at 1 idle, calls at 5 up and 3 down. Walk through which car takes which and the order of stops.
6. Curveball "a VIP or fire mode": a new dispatcher strategy or a `FireServiceState` that overrides normal transitions; the car mechanism does not change.

### Common mistakes
- Booleans like `isMoving` and `isGoingUp` that can contradict each other.
- Dispatch logic inside `Elevator`, so changing the policy means editing the car.
- Real `sleep` calls in the elevator simulation instead of ticks, which makes testing slow and nondeterministic.
- Scheduler that runs tasks on the timer thread, or polls every few milliseconds instead of waiting for the earliest deadline.
- Removing cancelled tasks from the middle of a heap (O(n)) without mentioning lazy deletion.
- No answer for shutdown, or shutdown that kills tasks mid-run.

### Follow-ups you will get
- **"Add capacity limits."** The car rejects pickups when full; the dispatcher filters full cars.
- **"Minimize average wait time."** A new dispatcher strategy using estimated arrival time; measure it in the simulator.
- **"Recurring tasks."** After a run, reschedule at `runAt + period` (fixed rate) or `finishTime + period` (fixed delay); clarify which.
- **"Task priorities."** Heap key becomes `(runAt, -priority, seq)`, or separate heaps per priority.
- **"Retries with backoff."** On failure, reschedule with `delay * 2` plus jitter, up to a max attempts count.
- **"Survive restarts."** Persist tasks with `runAt`; on startup, load and schedule; tasks must be idempotent because one may run twice.
- **"Distributed workers."** A shared store with a lease per task (claim with a conditional write, lease expiry for crashed workers).

### Practice it
In 45 minutes, build the elevator simulator: enums, `Elevator.step()`, `LookPolicy`, a `NearestCarDispatcher`, and a `tick()` loop. Write a test that feeds a fixed request sequence and asserts the exact floor visit order for one car. Next session, build a `DelayedScheduler` in Node with a min-heap, one armed `setTimeout`, `cancel`, and `shutdown`, tested with an injected clock.

Then run a Mock in the Agent (Rounds mode) on this item.

<!-- item: lld-11 -->
## Shopify Robot Grid Extension & Stripe API Hygiene

### What the interviewer is scoring
- **Shopify (pairing, extend existing code):** reading the base problem fast, refactoring before extending, an extensible command design, and clear collision rules you clarified first.
- **Stripe (API hygiene):** knowing why idempotency keys exist and how they work, choosing cursor or offset pagination with reasons, and handling HTTP 409, 429 and 503 correctly as a client and as a server.
- In both: readable code, tests you write unprompted, and calm handling of a new requirement.

### Learn it
#### Base problem: LeetCode 874 (Walking Robot Simulation)
A robot starts at (0, 0) facing north. Commands: `-2` turn left, `-1` turn right, `1..9` move forward that many unit steps. Obstacles are grid cells; the robot stops before an obstacle and continues with the next command. Return the maximum squared distance from the origin reached at any point.
Key ideas: directions as an array `[[0,1],[1,0],[0,-1],[-1,0]]` with an index (right turn is `+1 mod 4`, left is `+3 mod 4`); obstacles in a `Set` of `"x,y"` strings; move one step at a time so obstacles are checked on every cell.

#### Extension: multiple robots
Model it before you code:
- `Robot { id, x, y, dir }` and a `Grid { obstacles, robotsByCell: Map<"x,y", robotId> }`.
- **Clarify the simulation order.** Robots run their whole command list one after another, or one command per robot per round, or one step per robot per tick? Each gives different collisions. Pick one, state it, and isolate it in a `Simulator` so it can change.
- **Collision rule:** a robot treats other robots' cells like obstacles and stops before them (most common), or both stop, or an error is reported. Update `robotsByCell` on every step.
- **Position reporting:** `report()` returns robots sorted by id with `(x, y, dir)`; keep formatting separate from the simulation.

#### Command registry
Replace the `if (cmd === -2) ... else if (cmd === -1)` chain with a registry, so a new command is one registration:

```js
const commands = new Map([
  ['L', (robot) => robot.turn(-1)],
  ['R', (robot) => robot.turn(1)],
  ['F', (robot, grid, n) => { for (let i = 0; i < n && grid.canEnter(robot.nextCell()); i++) grid.move(robot); }],
]);
// parse "F 3" -> ['F', 3]; look up, run; unknown command -> clear error
```

This is the Command pattern plus a registry (Open/Closed): adding `B` (move back) or `U` (U-turn) touches neither the parser nor the loop.

#### Stripe API hygiene
- **Idempotency keys:** the client sends a unique `Idempotency-Key` header on a POST (for example a charge). The server stores `key -> { request fingerprint, status, response }` for a retention window (Stripe documents 24 hours). A retry with the same key returns the stored response instead of charging twice. The same key with different parameters is rejected. A second request with a key whose first request is still in progress gets a **409 Conflict**.
- **Cursor vs offset pagination:**

| | Offset (`?offset=200&limit=100`) | Cursor (`?starting_after=obj_123&limit=100`) |
| --- | --- | --- |
| Jump to page N | Yes | No |
| Cost on deep pages | Grows (the database skips N rows) | Constant with an index on the sort key |
| Inserts during paging | Duplicates or skipped rows | Stable |
| Fits | Small admin tables with page numbers | Feeds, APIs, large lists (Stripe uses `starting_after`, `ending_before`, `has_more`) |

- **409 Conflict:** the request conflicts with current state (idempotency key in use, version mismatch). Do not blindly retry; re-read state or wait for the first request.
- **429 Too Many Requests:** rate limited. Retry with exponential backoff plus jitter and honor `Retry-After` if present.
- **503 Service Unavailable:** temporary server problem. Retry with backoff, which is only safe for idempotent requests or requests carrying an idempotency key.

### Worked example
1. **Robot base (10 min):** solve LC 874 cleanly with the direction array and obstacle set.
2. **Refactor before extending (5 min):** pull out `Robot`, `Grid`, and the command registry; tests still pass. Say "I am refactoring first so the extension is additive."
3. **Extend (15 min):** add `Simulator` with round-robin, one command per robot per round; `Grid.canEnter` checks obstacles and occupied cells. Test: two robots facing each other three cells apart, both `F 5`: the first moves until adjacent, the second cannot move.
4. **Report and curveball (5 min):** `report()` sorted by id. "Add a teleport command" is one registry entry.
5. **API discussion (10 min):** design `POST /v1/charges` with idempotency (table with a unique key, store the response after success, return it on replay), `GET /v1/charges?limit&starting_after` with cursor pagination, and the client retry policy for 409, 429 and 503.

### Common mistakes
- Moving `n` cells at once and only checking the destination, which jumps over obstacles and robots.
- Mixing direction math with parsing and printing in one function.
- Not asking about simulation order, then building one that the interviewer did not intend.
- Forgetting to update the occupied-cell map when a robot moves, so a robot collides with its own old position.
- Saying "idempotency key" without explaining storage, the in-progress case, or parameter mismatch.
- Retrying 409 like 503, or retrying a non-idempotent POST without a key.
- Claiming cursor pagination supports "go to page 50".

### Follow-ups you will get
- **"Add a new command."** One registry entry, no changes to the loop.
- **"Robots on a bounded grid or with wrap-around."** Change `Grid.canEnter` or a `nextCell` policy only.
- **"Report the number of collisions per robot."** The simulator emits collision events; a counter observes them.
- **"Undo the last command."** Commands return an inverse, or store previous robot states on a stack.
- **"The idempotency store is down."** Fail closed for money movement (reject), and explain why.
- **"Sort a paginated list by a non-unique field."** The cursor encodes `(sortValue, id)` to break ties.
- **"A client got a timeout on a charge. What now?"** Retry with the same idempotency key; the server returns the original result.

### Practice it
Solve LeetCode 874 in 15 minutes. Then, in 30 minutes, refactor it into `Robot`, `Grid`, a command registry and a `Simulator`, and add two robots with stop-before-collision and a `report()`, with three `assert` tests including a head-on case. Finally, write a half-page design for `POST /charges` with idempotency keys and `GET /charges` with cursor pagination, including the retry rule for 409, 429 and 503, and explain it out loud in 5 minutes.

Then run a Mock in the Agent (Rounds mode) on this item.

<!-- item: lld-12 -->
## OOD: Connect Four

### What the interviewer is scoring
- **A clear border between two classes.** `Board` owns the rules of the grid: where a piece lands, when it is full, what a line of four is. `Game` owns the turns and the end: whose move it is, who won, when nobody can move any more.
- **The main path first.** A legal move that lands, is checked and passes the turn. Full columns come later.
- **A cheap win check.** Only the last piece can make a new line, so you look only at the lines through that piece.
- **The right order at the end.** A win with the last free cell is a win, not a draw.
- **Code that you can test without a screen.** No printing and no reading of input inside the two classes.

Our sources have no report of Connect Four itself. The nearest problem is LeetCode 348 (Design Tic-Tac-Toe), which is on the Databricks list in [RESEARCH.md](../RESEARCH.md).

### Learn it
#### The rules
Two players, red and yellow, drop pieces into a board that stands upright, with 7 columns and 6 rows. A piece falls to the lowest free cell of its column. The first player with four pieces in a line wins: across, up, or on one of the two diagonals. When the board is full and nobody has won, it is a draw.

#### Who knows what
| Question | Class | Why |
| --- | --- | --- |
| In which row does the piece land? | `Board` | It knows how high each column is |
| Is there a line through this cell? | `Board` | It knows the cells |
| Is the board full? | `Board` | It knows its size |
| Whose turn is it? | `Game` | The board does not care who plays |
| Is it over, and who won? | `Game` | A win stops the turns |

`Game` has one method for a move, `play(column)`. It does not ask who is playing, because it knows. So nobody can play twice in a row, and you need no check for that.

#### Store columns, not a grid
Keep one list for each column, from the bottom up. Then the row of a new piece is the length of the list, and a column is full when its list has 6 pieces. You never search for a free cell.

#### Check only the lines through the last move
There are four directions, and each one has two ends: across, up, and the two diagonals. For each direction, count the pieces of the same player on one side of the new piece, then on the other side, and add 1 for the piece itself. Four or more is a win.

You need both sides, because the last piece can land in the middle of a line. You need "or more", because it can join two pieces on the left and three on the right.

No side can have more than 3 pieces of one player in a row, or the game would be over already. So this check takes the same short time on a board of any size. A scan of the whole board gets slower with every row and column, and the code is longer.

#### The order after a move
1. Drop the piece. If there is no place, it is an error, nothing changes, and the same player tries again.
2. Is there a line through it? Then the game is won.
3. If not: is the board full? Then it is a draw.
4. If not: the other player is next.

#### The whole solution
Try it yourself first. "Practice it" below says how.

<details>
<summary>Show the code in JavaScript and Python</summary>

<!-- code: connect-four -->
```js
const DIRECTIONS = [[0, 1], [1, 0], [1, 1], [1, -1]];   // across, up, and the two diagonals

// The board knows the rules of the grid. It does not know whose turn it is.
class Board {
  #columns;   // one list for each column, from the bottom up
  #rows;
  #need;
  constructor(rows = 6, columns = 7, need = 4) {
    this.#columns = Array.from({ length: columns }, () => []);
    this.#rows = rows;
    this.#need = need;
  }
  // the row where the piece lands, or null when there is no place in this column
  drop(column, player) {
    const pieces = this.#columns[column];
    if (!pieces || pieces.length === this.#rows) return null;
    return pieces.push(player) - 1;
  }
  isFull() {
    return this.#columns.every((pieces) => pieces.length === this.#rows);
  }
  hasLineThrough(row, column) {
    const player = this.#at(row, column);
    const count = (up, right) => {   // pieces of this player next to the cell, on one side
      let n = 0;
      while (this.#at(row + up * (n + 1), column + right * (n + 1)) === player) n++;
      return n;
    };
    return DIRECTIONS.some(([up, right]) => 1 + count(up, right) + count(-up, -right) >= this.#need);
  }
  #at(row, column) {
    return this.#columns[column]?.[row];   // undefined for a free cell and outside the board
  }
}

// The game knows the turns and when it is over. It does not know what a line is.
class Game {
  #board;
  #players = ['red', 'yellow'];
  #turn = 0;
  status = 'playing';   // then 'won' or 'draw'
  winner = null;
  constructor(board = new Board()) {
    this.#board = board;
  }
  get player() {
    return this.#players[this.#turn];
  }
  // columns count from 0 at the left; returns the row where the piece lands
  play(column) {
    if (this.status !== 'playing') throw new Error('the game is over');
    const row = this.#board.drop(column, this.player);
    if (row === null) throw new Error('no free place in this column');
    if (this.#board.hasLineThrough(row, column)) {   // before isFull: the last free cell can win
      this.status = 'won';
      this.winner = this.player;
    } else if (this.#board.isFull()) {
      this.status = 'draw';
    } else {
      this.#turn = 1 - this.#turn;
    }
    return row;
  }
}
```
```python
DIRECTIONS = [(0, 1), (1, 0), (1, 1), (1, -1)]   # across, up, and the two diagonals


class Board:
    """The board knows the rules of the grid. It does not know whose turn it is."""

    def __init__(self, rows=6, columns=7, need=4):
        self._columns = [[] for _ in range(columns)]   # one list for each column, from the bottom up
        self._rows = rows
        self._need = need

    def drop(self, column, player):
        """The row where the piece lands, or None when there is no place in this column."""
        if not 0 <= column < len(self._columns) or len(self._columns[column]) == self._rows:
            return None
        self._columns[column].append(player)
        return len(self._columns[column]) - 1

    def is_full(self):
        return all(len(pieces) == self._rows for pieces in self._columns)

    def has_line_through(self, row, column):
        player = self._at(row, column)

        def count(up, right):   # pieces of this player next to the cell, on one side
            n = 0
            while self._at(row + up * (n + 1), column + right * (n + 1)) == player:
                n += 1
            return n
        return any(1 + count(up, right) + count(-up, -right) >= self._need for up, right in DIRECTIONS)

    def _at(self, row, column):
        # check the edges: in Python, index -1 is the last element and not an error
        if 0 <= column < len(self._columns) and 0 <= row < len(self._columns[column]):
            return self._columns[column][row]
        return None   # a free cell, or outside the board


class Game:
    """The game knows the turns and when it is over. It does not know what a line is."""

    def __init__(self, board=None):
        self._board = board or Board()
        self._players = ['red', 'yellow']
        self._turn = 0
        self.status = 'playing'   # then 'won' or 'draw'
        self.winner = None

    @property
    def player(self):
        return self._players[self._turn]

    def play(self, column):
        """Columns count from 0 at the left. Returns the row where the piece lands."""
        if self.status != 'playing':
            raise ValueError('the game is over')
        row = self._board.drop(column, self.player)
        if row is None:
            raise ValueError('no free place in this column')
        if self._board.has_line_through(row, column):   # before is_full: the last free cell can win
            self.status = 'won'
            self.winner = self.player
        elif self._board.is_full():
            self.status = 'draw'
        else:
            self._turn = 1 - self._turn
        return row
```

</details>

### Worked example
These are [the seven steps](../INTERVIEW_PREP.md#the-7-step-lld-protocol), with what you say in each one.

1. **Scope:** "Two players on one computer, 7 columns and 6 rows, four in a line. I return results and leave the drawing out. No computer player, no undo. Is that fine?"
2. **Entities and relationships:** `Game` has one `Board`. A player is only a name, so it needs no class. A piece is the name of its player, so it needs no class either.
3. **Interfaces:** `game.play(column)`, `game.player`, `game.status`, `game.winner`. For the board: `drop(column, player)`, `hasLineThrough(row, column)`, `isFull()`.
4. **Main path:** write `drop`, then `play` without errors, then `hasLineThrough`.
5. **Trace:** "The columns are 3, 3, 4, 4, 5, 5, 6. Red has the bottom row in columns 3, 4 and 5, and yellow is on top of them. Red plays 6 and lands in row 0. To the left I count 3, to the right 0, plus 1 is 4. Red wins, and the turn does not change."
6. **Edge cases and concurrency:** a full column, a column that does not exist, a move after the end, a win with the last free cell. One game has one move at a time. On a server, two requests can come together, so each game needs a lock, or a version number that the move has to match.
7. **Extension:** "Make it five in a line on a bigger board." The size and the number are values of `Board`, so only the line that creates it changes.

### Common mistakes
- One class that has the grid, the turns, the input and the printing.
- Counting only to one side, so a piece that lands in the middle of a line does not win.
- Forgetting one of the two diagonals. Test both.
- Checking for a full board before checking for a win.
- Changing the turn before you store the winner, so the wrong player wins.
- Changing the turn after a move that was refused.
- Python: looking at column -1, which is the last column. A line then goes on at the other side of the board.
- Writing classes for `Piece`, `Player` and `Cell` that do nothing.

### Follow-ups you will get
- **"Use another board size, or five in a line."** Values of `Board`. Nothing else changes.
- **"Three players."** `Game` gets a longer list of players, and the next turn is `(turn + 1) % players.length`. The board stays the same.
- **"Undo the last move."** `Game` keeps a list of the columns that were played. Undo takes the last piece off that column, sets the status back to `playing`, and gives the turn back. Show that this also works after a win.
- **"Add a computer player."** Something with one method, `chooseColumn(board)`. First a random one, later one that looks ahead. The board needs a way to read its cells for this.
- **"Two people play over the internet."** The server has the `Game`. Now `play` has to know who sends the move, so add a check that it is this player's turn.
- **"Show the line that won."** `hasLineThrough` returns the cells and not only yes or no.
- **"How do you test it?"** A list of columns is a whole game. Write one game for each direction, one for each edge, one draw, and one where the last free cell wins.

### Practice it
Close the solution. In 40 minutes, write `Board` and `Game` in your language with steps 1 to 6, out loud and with a timer. Then write at least 8 tests: a win in each of the four directions, a last piece in the middle of a line, a full column, a move after the end, and a win with the last free cell. For that one use a small board, such as 3 rows, 3 columns and three in a line. Then open the solution and compare who knows what. Last, add undo in 10 minutes and write down which class you had to change.

For smaller designs with ready tests, do the [object-design drills](../practicals/lld-drills/README.md).

Then run a Mock in the Agent (Rounds mode) on this item.
