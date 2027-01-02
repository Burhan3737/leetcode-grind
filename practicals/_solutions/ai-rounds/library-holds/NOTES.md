# Library holds: what was wrong, and the later parts

Read this after you have finished, or given up on, the parts. `reference/` has one solution in each language.

| Part | Cause or idea |
|---|---|
| 1 | `isActive` asks for `until > today`, so the last day does not count. The README says that both days count, so it has to be `until >= today` |
| 2 | Filter the active holds, then order them by `placed` and `id`. Sort a new list, never the one you were given. For a place, count how many are not behind this hold |
| 3 | First the line at this branch. If that is empty, the line at the other branch, but only holds that are still active tomorrow |
| 4 | Sort once. Keep one line for each book and branch, and a position in it that only moves forward |

## The trap in part 3

The quick solution calls `nextInLine` twice with `today`: first for this branch, then for the other one. It works in most cases. But a sent copy arrives one day later, and a hold that ends today is over by then. The README says so under "Branches". Checking only tomorrow is not right either: a hold that starts tomorrow is not in line today.

What to say in an interview: "There are two different days here: the day on which I choose, and the day on which the copy arrives. I check both."

## Part 4: why there are two positions

A hold that ends today is too late for a sent copy, but it can still get a copy at its own branch later the same day. With one position for both, you would skip it forever. So every line has one position for copies that came back here and one for copies that are sent here. Both only move forward, because days only move forward.

Asking part 3 again for every copy reads all the holds 100,000 times.

## Questions to ask yourself

- Part 1: which other functions use `isActive`, and do they change too? Is that right for each of them?
- Which two tests would you write first for part 3, before you ask an assistant for code?
- Part 4: what would change if a copy that nobody gets could be handed out later?
