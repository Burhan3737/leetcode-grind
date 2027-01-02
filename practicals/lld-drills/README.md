# Object-design drills: five small designs that you can test

In an object-design interview (also called low-level design, LLD) you choose the classes and then write the code. These five drills train both, one small problem at a time. Each one gives you a list of text commands. Your function `run(commands)` returns one string for each command, so tests can check what your design does. All of them are our own.

| Drill | What you train | Time |
|---|---|---|
| [Seat booking](seat-booking/README.md) | An object that allows only some changes | 15 minutes |
| [Logger](logger/README.md) | Sending one message to many targets, each with its own rule | 20 minutes |
| [Room dates](room-dates/README.md) | Bookings that overlap, or only touch | 20 minutes |
| [Lost update](lost-update/README.md) | Two people who change the same value | 15 minutes |
| [Bounded queue](bounded-queue/README.md) | Waiting when something is full or empty | 25 minutes |

The times are our estimate. Do them in this order. If one takes twice as long, finish it anyway, and do it again a few days later from an empty file.

## How to work

These are [the seven steps](../../INTERVIEW_PREP.md#the-7-step-lld-protocol) for a full interview, made small. The README of a drill already gives you the scope, so start with step 2.

1. Read the README of the drill. Write down the classes you want, and what each one knows.
2. Write the names of the methods. Who decides that a change is not allowed?
3. Write the main path: the example in the README. It is the first test.
4. Follow the example through your code with your finger, out loud.
5. Now run all the tests, and add the other rules.

You can pass the tests with one long function, because they only look at what `run` returns. Do not stop there: the point is to make classes that you can explain. A good check: `run` reads the command and chooses the words of the answer, and it knows none of the rules.

## Commands

Run them in the main folder of this project.

```
node practicals/lld-drills/run.js seat-booking              in JavaScript
node practicals/lld-drills/run.js seat-booking --py         in Python
node practicals/lld-drills/run.js seat-booking --reset      start over
```

- The first run copies `starter/` to `practicals/lld-drills/<drill>/work/`. Write your code in `drill.js` or `drill.py` there. Later runs do not change it, and git ignores it.
- `--reset` renames your old folder to `work.bak-<time>` and makes a new one. Nothing is deleted.
- Python needs Python 3 on your computer.
- All tests are in `tests/cases.json` of the drill: a title, the commands, and the answer to each one. Both languages use the same file.

## The same in every drill

- Words in a command are separated by one space. `<seat>` in a table stands for one word. Names and values are letters and digits.
- A command that is not in the table, or that has too few or too many words, returns `invalid` and changes nothing.
- Every call of `run` starts with nothing saved.
- There are no threads and there is no clock.

## When you are done

Read `NOTES.md` in `practicals/_solutions/lld-drills/`. It names the mistake that each drill looks for. Next to it is one solution in each language. Yours can look different and still be good.
