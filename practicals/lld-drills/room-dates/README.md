# Room dates

A small hotel takes bookings. Two stays in the same room cannot share a night. But one guest can leave in the morning, and the next one can come on the same day.

Write `run(commands)`. It gets a list of commands and returns a list with one string for each command.

Time: about 20 minutes. This is our estimate.

## Commands

| Command | Returns |
|---|---|
| `book <room> <from> <to>` | `booked <number>`, such as `booked 1`, or `not free` when the stay shares a night with another stay in this room |
| `cancel <number>` | `cancelled`, or `no booking` when there is no booking with this number now |
| `list <room>` | The stays in this room, such as `3-7, 10-12`, or `empty` |

`<from>` and `<to>` are days. Days and booking numbers are always whole numbers, 1 or more.

Any other command, or one with too few or too many words, returns `invalid` and changes nothing.

## Example

```
book R1 3 7      -> booked 1
book R1 5 9      -> not free
book R2 5 9      -> booked 2
book R1 10 12    -> booked 3
list R1          -> 3-7, 10-12
cancel 1         -> cancelled
list R1          -> 10-12
```

## Rules

- The guest comes on day `<from>` and leaves on day `<to>`. So `3 7` is four nights: 3, 4, 5 and 6. Another stay can end on day 3, and another one can start on day 7.
- `<from>` has to be smaller than `<to>`. If not, `book` returns `invalid`.
- Every name of a room is fine. Stays in different rooms have nothing to do with each other.
- The first booking is number 1, and each new one gets the next number. There is one count for the whole hotel. A booking that is refused does not use a number, and the number of a cancelled booking is not used again.
- After `cancel`, the nights are free again. A second `cancel` of the same number returns `no booking`.
- `list` is sorted by the first day.
- Every call of `run` starts with nothing saved.

## Design it

We suggest a class for a stay, which can say if it overlaps another stay. A room knows its stays and accepts or refuses a new one. A hotel finds the rooms and gives out the numbers. The tests only check what `run` returns.

Before you write the overlap check, draw two lines on paper, and write down when they do **not** overlap. That is easier, and then you turn it around.

## Say it out loud

When you are done: "We have 100,000 bookings in one room." How would you find an overlap without looking at all of them?
