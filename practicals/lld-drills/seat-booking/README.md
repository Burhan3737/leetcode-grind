# Seat booking

People hold seats in a cinema. Then they confirm them, or cancel. A seat belongs to one person at a time.

Write `run(commands)`. It gets a list of commands and returns a list with one string for each command.

Time: about 15 minutes. This is our estimate.

## Commands

| Command | Returns |
|---|---|
| `hold <person> <seat>` | `held`, or `taken` when the seat is not free |
| `confirm <person> <seat>` | `booked`, or `no hold` when this person has no hold on the seat |
| `cancel <person> <seat>` | `cancelled`, or `not yours` when this person has no hold and no booking on the seat |
| `show <seat>` | `free`, `held by <person>` or `booked by <person>` |

Any other command, or one with too few or too many words, returns `invalid` and changes nothing.

## Example

```
hold ana A1      -> held
show A1          -> held by ana
confirm ana A1   -> booked
show A1          -> booked by ana
show B2          -> free
```

## Rules

- Every seat is free at the start. Every name of a seat is fine, such as `A1` or `C7`.
- A held seat is not free, and a booked seat is not free. This is also true when you hold it yourself: a second `hold` returns `taken`.
- `confirm` turns a hold into a booking. After that there is no hold any more, so a second `confirm` returns `no hold`.
- `cancel` ends a hold or a booking. After that the seat is free for everyone.
- A command that is refused changes nothing.
- One person can have many seats.
- Every call of `run` starts with nothing saved.

## Design it

We suggest a class for one seat, which knows its state and its owner and refuses changes that are not allowed. A second class finds the seats by name. The tests only check what `run` returns.

## Say it out loud

When you are done: "A hold should end after 10 minutes, and every command starts with the minute." Which class changes, and which one stays as it is?
