# Library holds

A library with two branches keeps a list of holds. A hold means: this member is waiting for this book. When a copy comes back, these functions say who gets it.

```
node desk.js                # the holds of the sample day     (Python: python desk.py)
node --test                 # the tests of this project       (Python: python holds.test.py)
```

Node 22 or Python 3, no packages.

## Files

| File | What it does |
|---|---|
| `holds.js`, `holds.py` | The rules below. The functions that are not written yet say so when you call them |
| `desk.js`, `desk.py` | Prints the active holds of the sample day |
| `sample.json` | Sample holds |
| `holds.test.js`, `holds.test.py` | Tests of this project. Add your own here |

## Data

```json
{ "id": 7, "member": "Lena", "book": "River Maps", "branch": "North", "placed": 9, "until": 12 }
```

- A day is a whole number, and day 13 comes after day 12. There are no dates, clock times or time zones. Functions that need the current day get it as `today`.
- `id` is a whole number. No two holds have the same one.
- `branch` is `North` or `South`: the branch where the member wants to pick up the book.
- `placed` is the first day of the hold. `until` is the last day of the hold.
- A list of holds can be in any order.

## Rules

**Active.** A hold is active from `placed` to `until`, and both days count.

**The line.** All active holds for one book form one line. The hold with the lowest `placed` is first. When holds were placed on the same day, the lowest `id` is first.

**Branches.** A copy comes back at one branch.

1. It goes to the first in line who picks up at that branch, on the same day.
2. When nobody in line picks up there, it is sent to the other branch, for the first in line there. A sent copy arrives one day later. It is only sent for a hold that is in line today and still active on the day when the copy arrives.
3. When there is no such hold either, nobody gets the copy.

**Everywhere.** When there is nobody, the answer is `null` (`None` in Python). No function changes the lists or the holds that it gets.
