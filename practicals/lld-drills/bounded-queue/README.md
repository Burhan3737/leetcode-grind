# Bounded queue

**The real problem.** Some threads make work (producers), and other threads do it (consumers). The queue between them has a limited size, so that fast producers cannot fill the memory. When it is full, a producer has to wait. When it is empty, a consumer has to wait. And when something changes, the right one has to go on.

**What this drill leaves out.** There are no threads here: a person who waits is only a name in a list. In a real program a lock protects the queue, and a thread that waits sleeps until another one wakes it up. Many real queues also do not promise that the thread that waits longest is the first to go on.

Write `run(commands)`. It gets a list of commands and returns a list with one string for each command.

Time: about 25 minutes. This is our estimate.

## Commands

| Command | Returns |
|---|---|
| `size <n>` | `ok`. The queue has room for `n` items |
| `put <person> <item>` | `added`. Or `given to <person>` when a consumer waits. Or `waits` when the queue is full |
| `take <person>` | `got <item>`. When this lets a producer go on: `got <item>, <person> adds <item>`. Or `waits` when the queue is empty |
| `show` | The items and the people who wait, both oldest first, such as `items bread, milk; waiting ben, cho`. An empty list is `none`: `items none; waiting none` |

`size` is always the first command, and it comes once. `n` is a whole number, 1 or more.

Any other command, or one with too few or too many words, returns `invalid` and changes nothing.

## Example

```
size 1             -> ok
put ana bread      -> added
put ben milk       -> waits
show               -> items bread; waiting ben
take cho           -> got bread, ben adds milk
take cho           -> got milk
take dan           -> waits
put ana eggs       -> given to dan
show               -> items none; waiting none
```

## Rules

- Items leave the queue in the order in which they came in.
- A producer who waits keeps the item. When `take` makes a place free, the producer who waits longest adds that item at the end of the queue. This is part of the same `take` command.
- When consumers wait, a new item goes at once to the one who waits longest. It is not added to the queue.
- A person who waits sends no command until it is their turn. After that they can send commands again.
- The same person can put and take.
- Every call of `run` starts with nothing saved.

## Design it

We suggest a class for the queue, with `put` and `take`, which knows the items and who waits. Think about this first: can a producer and a consumer wait at the same time? The tests only check what `run` returns.

## Say it out loud

When you are done: "Now use real threads." What does the lock protect? And why does a thread that wakes up have to check again if there is a place?
