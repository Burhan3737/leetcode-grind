# Plant reminders: what was wrong

Read this after you have finished, or given up on, the tickets. `reference/` has the three files that change.

| Ticket | Cause | Fix |
|---|---|---|
| 1 | `routes.js` passes `{ day }`, but `listReminders` reads `{ date }`. The value is `undefined`, so the service uses today and nobody sees an error | Use the same name on both sides, and see the trap below |
| 2 | `store.js` remembers the index of every plant. `remove` takes one plant out of the array, every later plant moves up by one, and the remembered indexes stay the same | Search by `id` every time, or build the map again in `remove` |
| 3 | `listPlants` stops at `plants.length - 1`, as if `slice` included its end. It does not, so the last plant is left out | `plants.slice(start, start + PAGE_SIZE)`. `slice` stops at the end of the array by itself |

## The trap in ticket 1

The quick fix is one word in `routes.js`. The list is right, and the ticket looks solved. But `late` compares with `lastDay`, the day somebody is looking at. Until now that was always today, so the difference never showed. With the date working, a plant that is due today is called late as soon as you look at tomorrow. The README says that late is always about today, so `listReminders` has to compare with `today()`.

What to say in an interview: "This value was always today because of the bug. Now that it can be another day, I check every line that uses it."

## Ticket 2: look past the one button

The ticket is about snoozing, but the cause is in the store, so watering and removing hit the wrong plant too. A repair inside `snoozePlant` would leave those two broken. Ask "who else uses this?" before you decide where to change something. The last plant in the array has its own symptom: its remembered index points past the end, and the app says that the plant does not exist.

## Questions to ask yourself

- Which one request showed you where the date was lost?
- Ticket 2 needs a removal first. How would you have found that out from the words "it was fine last week"?
- Which number of plants would you test for ticket 3, and why is 12 not enough?
