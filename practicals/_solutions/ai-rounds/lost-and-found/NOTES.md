# Lost and found: what was wrong

Read this after you have finished, or given up on, the tickets. `reference/service.js` has all three fixes.

| Ticket | Cause | Fix |
|---|---|---|
| 1 | `claimItem` changes the object that `getItem` returned. That object is a copy, so the store never hears about the claim | Send the new fields to the store: `store.update({ id }, { status, claimedBy, claimedOn })` |
| 2 | `listItems` compares the typed category with `===`, so letter case matters | Lower-case both sides of the comparison. The stored category stays as it was typed |
| 3 | `reopenItem` updates `where` the status is `claimed`, which is every claimed item | Update `where` the `id` is this one |

## The trap in ticket 1

The quick fix is one line: `store.update({ id }, item)`. The list is right, and the ticket looks solved. But `item` is what visitors see, with the phone number already hidden. Saving all of it writes `*** 42` over the real number, and the number is gone. The README says that the full number stays on file after a claim, and the contact test checks it.

What to say in an interview: "`getItem` returns a view, not the record. I save only the fields that changed, so a hidden value can never be written back." `moveItem`, a few lines higher, already does it that way.

## Questions to ask yourself

- Did you find the cause by following one request from `routes.js` to `store.js`, or by trying changes?
- Ticket 2: what happens to `Bags and cases` if the filter uses `includes`?
- Which test would you have written for ticket 1 before the fix? Would it have caught the trap?
