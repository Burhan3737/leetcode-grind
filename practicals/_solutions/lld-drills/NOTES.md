# Object-design drills: what each one looks for

Read this after you have finished a drill, or given up on it. Each folder has `reference/` with one solution in each language, and `wrong-fix/` with a naive version: the same code with one rule done the quick way.

| Drill | Key case | Naive mistake | The idea |
|---|---|---|---|
| Seat booking | Two people hold the same seat | Only a booked seat counts as taken, so the second hold replaces the first | The seat has one state, and it refuses a change that does not fit the state |
| Logger | A target gets a new level after some messages | One list for all messages, filtered when it is shown. A new level then also changes the past | Decide when the message comes, and store it with the target |
| Room dates | One guest leaves on the day the next one comes | `a <= d and c <= b` counts a shared day as a shared night | `a < d and c < b`, for a stay from `a` to `b` and one from `c` to `d` |
| Lost update | A write is based on an old version | The last write wins | Compare and change in one place, with "equal" and not with "not older" |
| Bounded queue | Many producers wait, and one place gets free | The one who came last goes first | A first-in, first-out list of who waits, and the free place is given away at once |

## Seat booking

The check is easy to forget because `confirm` still works for the second person. Nobody sees an error, but the first person has lost the seat. Ask for each method: in which states is this allowed, and for whom?

## Logger

Both ways give the same answer as long as no level changes. That is why a test with one level finds nothing. Comparing levels as text is another trap: in the alphabet, `error` comes before `info`.

## Room dates

Two stays do not overlap when `b <= c` or `d <= a`: one ends before the other starts, or on the same day. Turn that around and you get `a < d and c < b`. This one line also covers a stay inside another one and a stay around another one. A check that only asks if the first or the last day is inside the other stay misses the second case.

With many bookings, keep the stays sorted by first day. Then only the two neighbours of the new stay can overlap it, and a binary search finds them.

## Lost update

- After a conflict, read again, make the change again with the new value, and write again. Do not send the old value with the new version: that is the lost update with one more step.
- After a delete the version goes on. If it started at 0 again, a write based on the old version 1 could fit the new version 1, although the value is another one.
- In a real program the check and the change must be one step. In the reference that is the method `change`, and it is the part that needs the lock.

## Bounded queue

Producers wait only when the queue is full, and consumers only when it is empty. So they never wait at the same time, and `show` can put both in one list.

The free place is filled inside `take`. If `take` only leaves it open, a new producer can come first, and the ones who wait can wait for a long time. With threads, a thread that wakes up checks again if there is a place, because another thread can have taken it. That is why the wait is in a `while` and not in an `if`.

For real programs, use the queue that your language has. In Python that is `queue.Queue(maxsize=2)`: it does the locking and the waiting.
