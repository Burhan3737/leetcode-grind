# P2: In-memory database (practical, 4 levels)

**Style:** the multi-level "implement a small system, then extend it" format. CodeSignal's industry-style
assessments use it, and Stripe's practical rounds and Shopify's Craft pairing feel like it. This is an
**original practice problem**. **One 90-minute sitting for all 4 levels**, the same as the real assessment
(1 problem, 4 levels, 90 min). Finishing all 4 isn't expected; Levels 1-3 clean plus a partial Level 4 is a strong result.

```
node practicals/p2-inmemory-db/test.js        # all levels, stops at first failure
node practicals/p2-inmemory-db/test.js 2      # levels 1-2 only
python practicals/p2-inmemory-db/test.py        # Python version (same tests)
python practicals/p2-inmemory-db/test.py 2
```
Write your code in `solution.js` (running the tests the first time creates it from `starter.js`; it stays out of git) (class `InMemoryDB`). Reference answer in `../_solutions/` (after you finish).
**Python track:** write in `solution.py` instead; the reference is `../_solutions/p2-inmemory-db.py`. Python method names are snake_case: `scan_by_prefix`, `set_with_ttl`; a missing value is `None`. The text below uses the JS names (`camelCase`, `null`).

Every method takes a `timestamp` (integer) as its first argument. Timestamps **strictly increase** across calls.
You can ignore it until Level 3.

---

## Level 1: records
A record is identified by a `key` and holds several `field → value` pairs (all strings).
- `set(timestamp, key, field, value)`: insert or overwrite. Returns nothing.
- `get(timestamp, key, field)`: the value, or `null` if the key or field doesn't exist.
- `delete(timestamp, key, field)`: remove the field. Returns `true` if it existed, else `false`.

## Level 2: scanning
- `scan(timestamp, key)`: all fields of the record as strings `"field(value)"`, **sorted by field name**.
  Returns `[]` if the key doesn't exist.
- `scanByPrefix(timestamp, key, prefix)`: same, but only fields whose name starts with `prefix`.

## Level 3: TTL (time to live)
- `setWithTtl(timestamp, key, field, value, ttl)`: like `set`, but the field only exists for
  `timestamp <= t < timestamp + ttl`.
- From now on, **every** method treats an expired field as non-existent: `get` returns `null`, `delete`
  returns `false`, scans skip it.
- A plain `set` on a field removes any TTL it had.

## Level 4: backup and restore
- `backup(timestamp)`: saves a snapshot of all **live** data. For each field with a TTL, remember its
  **remaining** lifetime at backup time. Returns the number of keys that have at least one live field.
- `restore(timestamp, timestampToRestore)`: replace the whole database with the **latest backup taken at or before**
  `timestampToRestore`. Restored TTL fields expire at `timestamp + remainingLifetimeAtBackup`
  (the clock restarts from the restore time). It's guaranteed such a backup exists.

Think about it: what would you have done differently in Level 1 if you had known Level 4 was coming?
(This is the question interviewers love. Have an answer.)
