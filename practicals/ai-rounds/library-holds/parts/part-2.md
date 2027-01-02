# Part 2: who is next?

Suggested time: 15 minutes.

Write two functions. The README describes the line.

- `nextInLine(holds, book, today)`, in Python `next_in_line(holds, book, today)`: the hold that is first in line for the book.
- `placeInLine(holds, id, today)`, in Python `place_in_line(holds, hold_id, today)`: the place of this hold in the line for its book: 1 for the first, 2 for the second.

Both answer `null` (`None`) when there is nobody, when the hold is not active today, or when no hold has this `id`.

Example with the sample data: on day 10, hold 7 is first in line for "River Maps", hold 4 has place 2 and hold 8 has place 3.
