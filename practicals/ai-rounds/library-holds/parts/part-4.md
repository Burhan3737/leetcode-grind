# Part 4: a whole year

Suggested time: 15 minutes.

The library wants to replay a whole year. Write one function:

- `handOut(holds, returns)`, in Python `hand_out(holds, returns)`: a list with one entry for each returned copy, in the same order: the `id` of the hold that gets it, or `null` (`None`).

A returned copy looks like this: `{ "day": 12, "book": "River Maps", "branch": "North" }`.

- `returns` is sorted by `day`. Copies of the same day are handed out in the order of the list.
- Each copy follows the same rules as in part 3, with `day` as today.
- A hold gets one copy. After that it is not in line any more, also when the copy is still on its way.
- A copy that nobody gets stays on the shelf. It is not handed out later.

## Size

There can be 100,000 holds and 100,000 returned copies. The biggest test counts how often your code reads a value of a hold, such as `placed`. It allows 400 reads per hold on average. It also allows at most 20 seconds of computing. A good solution needs far less of both.
