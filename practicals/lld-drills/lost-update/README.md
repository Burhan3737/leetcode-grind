# Lost update

**The real problem.** Two people read the same number, for example 10 items in stock. Both change it and write it back. The second write replaces the first one, and nobody sees that a change is gone. One answer is a version: each write says which version it is based on, and a write based on an old one is refused.

**What this drill leaves out.** Here the commands come one after the other, so nothing really happens at the same time. In a real program, checking the version and writing the value have to be one step that nothing can interrupt. A database can do that with one `UPDATE ... WHERE version = ...`, and a program with a lock.

Write `run(commands)`. It gets a list of commands and returns a list with one string for each command.

Time: about 15 minutes. This is our estimate.

## Commands

| Command | Returns |
|---|---|
| `read <key>` | The value and its version, such as `10 v1`. Without a value: `none v0`, or `none` and the version after a delete |
| `write <key> <version> <value>` | `saved v2` with the new version, or `conflict v2` with the current version |
| `delete <key> <version>` | `deleted v3` with the new version, `conflict v2` with the current version, or `none v0` with the current version when there is no value to delete |

`<version>` is the version that the change is based on. It is always a whole number, 0 or more. `<value>` is one word.

Any other command, or one with too few or too many words, returns `invalid` and changes nothing.

## Example

```
read stock          -> none v0
write stock 0 10    -> saved v1
read stock          -> 10 v1
write stock 1 9     -> saved v2
delete stock 2      -> deleted v3
read stock          -> none v3
```

## Rules

- Every key has its own version. It is 0 until the first write.
- `write` and `delete` need exactly the current version. Any other number, lower or higher, is a `conflict`, and nothing changes.
- `delete` looks at the version first, and then if there is a value.
- Every `saved` and every `deleted` makes the version one higher. This is also true when the new value is the same as the old one.
- A version never goes back, also after a delete. The next write is based on the version that `deleted` gave.
- Every call of `run` starts with nothing saved.

## Design it

We suggest a class for one record, which has a value and a version and is the only place that compares versions. A store finds the records by key. The tests only check what `run` returns.

## Say it out loud

When you are done: "A write got a conflict. What does the program do next?" And: why would it be wrong to start again at version 0 after a delete?
