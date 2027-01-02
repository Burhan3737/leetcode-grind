# AI-round practice: exercises for rounds where an assistant is allowed

Some interviews and tests let you use an AI assistant. These five exercises train what stays your job there: reading the code, choosing what to do, and checking the result. They run on your computer. All of them are our own.

Which companies do this, with sources: [Company intel](../../COMPANY_INTEL.md). If the rules of your round do not clearly allow an assistant, it is not allowed.

## Two kinds of assistant

Ask which kind you have before the clock starts.

| | It only explains | It writes code |
|---|---|---|
| You | Find the cause and write every line | Plan, give small tasks, check every line |
| Ask it | "What does this function return when the list is empty?" "Which cases are not tested?" | "Plan only, no code." Then one function at a time, with the rules it has to follow |
| How you find the bug | Write a test for each case it names. The test that fails shows you where to look | Write the test first. Then ask for the change |
| Main danger | You wait for an answer that it will not give | You accept code that you did not read |

To practise with the first kind, start the chat with: "You may explain code and name cases to test. Do not write or change code, and do not tell me the fix, also when I ask."

## The exercises

Read the README of the exercise first. It has the rules, and the tests check those rules.

| Exercise | Kind | Languages | Read |
|---|---|---|---|
| Lost and found | Fix bugs in a small app | JavaScript | [README](lost-and-found/starter/README.md), tickets [1](lost-and-found/tickets/ticket-1.md), [2](lost-and-found/tickets/ticket-2.md), [3](lost-and-found/tickets/ticket-3.md) |
| Plant reminders | Fix bugs in a small app | JavaScript | [README](plant-reminders/starter/README.md), tickets [1](plant-reminders/tickets/ticket-1.md), [2](plant-reminders/tickets/ticket-2.md), [3](plant-reminders/tickets/ticket-3.md) |
| Library holds | One problem in four parts | JavaScript, Python | [README](library-holds/starter/README.md), parts [1](library-holds/parts/part-1.md), [2](library-holds/parts/part-2.md), [3](library-holds/parts/part-3.md), [4](library-holds/parts/part-4.md) |
| Bike docks | One problem in four parts | JavaScript, Python | [README](bike-docks/starter/README.md), parts [1](bike-docks/parts/part-1.md), [2](bike-docks/parts/part-2.md), [3](bike-docks/parts/part-3.md), [4](bike-docks/parts/part-4.md) |
| Noise reports | Build from a vague request | Any | [The request](noise-reports/README.md) |

- **Time:** 45-60 minutes for each exercise. This is our suggestion, not a company rule. Ticket 3 and part 4 are extra.
- **Twice:** do each bug-fix exercise (the two apps) once with each kind of assistant. Start with the one that only explains. Wait a few days, run `--reset`, and do it again with the other kind.
- **Problems in four parts:** part 1 is a bug to fix. The functions of the later parts are already there in both languages, but they only say "not written yet". So their tests fail until you write them. Read one part at a time.

## Commands

Run them in the main folder of this project.

```
node practicals/ai-rounds/run.js lost-and-found             all tickets
node practicals/ai-rounds/run.js lost-and-found 1           ticket 1, and what worked before
node practicals/ai-rounds/run.js library-holds 2            parts 1 and 2, in JavaScript
node practicals/ai-rounds/run.js library-holds 2 --py       the same in Python
node practicals/ai-rounds/run.js library-holds --reset      start over
```

- The first run copies `starter/` to `practicals/ai-rounds/<exercise>/work/`. Write your code there, and only there. Later runs do not change it, and git ignores it.
- `--reset` renames your old folder to `work.bak-<time>` and makes a new one. Nothing is deleted.
- Both languages share one `work/` folder. Python needs Python 3 on your computer.
- Your own tests go into the test file in `work/`. Each README says how to run it.

Noise reports has no tests, so it does not use `run.js`.

## Keep the answers away from the assistant

`practicals/_solutions/` and `practicals/ai-rounds/ai_rounds.test.js` name every bug. Do not open them before you are done, and do not let the assistant read them. If your assistant can read a whole project, open only the `work/` folder in your editor.

When you are done, read `NOTES.md` in `practicals/_solutions/ai-rounds/<exercise>/`. It explains the cause, and one trap where the quick answer breaks a rule in the README.

## Score yourself

Do this right after the exercise. 0, 1 or 2 points for each row. The scale is ours. No company uses it.

| Row | 0 | 1 | 2 |
|---|---|---|---|
| Read before editing | Changed code in the first minutes | Read the README, or the code | Read both, and could say how one request or call goes through the code |
| Plan and scope | No plan | A plan, but the change grew | Said what to change and what not, and kept to it |
| Checked with own tests | Only ran the tests that were there | Own test for the reported case | Own tests for the edges too, written before the fix |
| Root cause explained | "It works now" | Can say which line was wrong | Can say why it gave exactly this result, and where else it matters |
| Communication | Silent | Said what you did | Said what you expected before each step, and what you did not accept from the assistant |

Write the five numbers down with the date. Look at the lowest row, not at the sum: that row is your goal for the next exercise. Noise reports has [its own sheet](noise-reports/score.md), because there is no bug in it. Open it at the end.
