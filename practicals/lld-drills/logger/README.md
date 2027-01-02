# Logger

A program writes log messages. Each message goes to some targets, such as a screen or a file. Every target has a level, and it takes only messages that are important enough.

Write `run(commands)`. It gets a list of commands and returns a list with one string for each command.

Time: about 20 minutes. This is our estimate.

## Commands

| Command | Returns |
|---|---|
| `target <name> <level>` | `ok`. Adds a target. If there already is a target with this name, it gets the new level |
| `log <level> <text>` | `sent to ` and the names of the targets that take the message, such as `sent to screen, file`. When no target takes it: `sent to nobody` |
| `show <name>` | The messages of this target, oldest first, such as `info started; error disk full`. `empty` when it has none, `no target` when there is no target with this name |

`<level>` is one of these, from low to high: `debug`, `info`, `warn`, `error`. `<text>` is one word or more.

Any other command, one with another level, or one with too few or too many words, returns `invalid` and changes nothing.

## Example

```
target screen info     -> ok
target phone error     -> ok
log info started       -> sent to screen
log error disk full    -> sent to screen, phone
log debug x is 3       -> sent to nobody
show screen            -> info started; error disk full
show phone             -> error disk full
```

## Rules

- A target takes messages of its own level and of every higher level. A target with level `warn` takes `warn` and `error`.
- What counts is the level of the target when the message is logged. A new level does not add or remove older messages.
- A new target starts with no messages. It does not get older ones.
- `log` names the targets in the order in which they were added. A new level does not change this order.
- The text is kept as it is. It can have a word such as `error` in it.
- Every call of `run` starts with nothing saved.

## Design it

We suggest a class for a target, which has a name, a level and messages and decides if it takes a message. A logger knows the targets and passes each message on, without looking at levels. The tests only check what `run` returns.

## Say it out loud

When you are done: "One target should send an email for each message." What would you change, so that the logger does not have to know about email?
