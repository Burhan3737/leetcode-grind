# Noise reports: two follow-ups

Read the first one, build it, then read the second one. Before you write code, say which part of your first version changes.

## 1. The same noise, many reports

Hana writes: "Yesterday five students reported the same party in room 6. The desk saw five lines and thought it was five problems. Can we see one line?"

Decide and write down:

- When do two reports belong together? One rule that works: same room, still open, and at most 10 minutes after the last report in the group.
- What does the line show? At least the room, the number of reports, the first time and the last time.
- A new report comes in after the desk marked the line as done. Is that the same line or a new one?

Cases to test: two reports exactly 10 minutes apart; the same minute but two rooms; a chain of reports in which each one is 9 minutes after the one before it.

## 2. Call security

Hana writes: "When a room gets three reports within 10 minutes, we should call security. Can it tell us?"

Decide and write down:

- Three reports in any 10 minutes, or in fixed blocks such as 14:00 to 14:10? With fixed blocks you miss reports at 14:08, 14:09 and 14:11.
- Does a room with six reports tell you once or four times?
- Does "done" start the count again?
- One student can press the button three times. What can you do about that without names? It is fine to say "I do not know yet, I would ask Hana".

Cases to test: the third report after exactly 10 minutes and after 10 minutes and one second; three reports in two rooms; a fourth report after the alarm.
