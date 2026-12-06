# P1: Dasher payout (practical, 4 levels)

**Style:** DoorDash reported a "calculate Dasher payout" OA on HackerRank (Toronto, Nov 2025). The multi-level
format matches CodeSignal's industry-style assessment and Stripe/Shopify "build then extend" rounds. This is an
**original practice problem written in that style**, not the real question.

**Rules:** one sitting, timer on. Levels 1-2 in ≤ 45 min; all 4 in ≤ 90 min. Read only the level you're on.
Each level must keep earlier levels' tests passing, so design Level 1 so it's easy to extend.

```
node practicals/p1-dasher-payout/test.js        # runs all levels, stops at first failure
node practicals/p1-dasher-payout/test.js 2      # runs levels 1-2 only
python practicals/p1-dasher-payout/test.py        # Python version (same tests)
python practicals/p1-dasher-payout/test.py 2
```
Write your code in `solution.js` (running the tests the first time creates it from `starter.js`; it stays out of git). Don't open `../_solutions/` until you're done. It's the reference answer.
**Python track:** write in `solution.py` instead; the reference is `../_solutions/p1-dasher-payout.py`. Python: `payout(events)` and `leaderboard(events, k)`; events are dicts with the same keys, and the leaderboard returns `(dasher, cents)` tuples. The text below uses the JS names (`camelCase`, `null`).

---

## Level 1: basic pay
You get a list of delivery events for a dasher, **sorted by time**:
```js
{ id: 'd1', dasher: 'alice', type: 'ACCEPTED' | 'PICKED_UP' | 'DELIVERED' | 'CANCELLED', time: 'HH:MM' }
```
Every delivery has exactly one `ACCEPTED` and exactly one of `DELIVERED` / `CANCELLED`. A dasher may carry
several deliveries at once; each delivery is paid independently.

Implement `payout(events)` → total pay in **integer cents**:
- A delivered delivery pays **30 cents per minute** from `ACCEPTED` to `DELIVERED`.
- A cancelled delivery pays **0**.
- `PICKED_UP` doesn't affect pay.

## Level 2: peak pay
Minutes inside peak windows pay **45 cents** instead of 30:
- lunch peak `[11:00, 14:00)` and dinner peak `[17:00, 20:00)` (start inclusive, end exclusive).

A delivery from 10:50 to 11:10 earns 10 min × 30 + 10 min × 45 = 750 cents.

## Level 3: messy real-world input
The event feed is now unreliable. `payout` must handle all of this:
- Events can arrive **in any order**.
- Times can have a one-digit hour: `'9:05'`.
- **Duplicate** events (same `id` and `type`) can appear. Use the **earliest** time for that type.
- A delivery missing its `ACCEPTED` or missing a `DELIVERED` pays **0**.
- If a delivery has both `DELIVERED` and `CANCELLED`, the **earlier** one wins. If they're at the same time, `CANCELLED` wins.
- A `DELIVERED` time **before** the `ACCEPTED` time is invalid. That delivery pays **0**.

## Level 4: leaderboard
Events now come from **many dashers** (the `dasher` field). Implement `leaderboard(events, k)`:
- returns the top `k` dashers as `[[dasher, cents], ...]`
- sorted by cents **descending**, ties broken by dasher name **ascending**
- dashers who appear in the events but earned 0 are still included
- if `k` is larger than the number of dashers, return them all

Think about it: which parts of your Level 3 code can be reused unchanged?
