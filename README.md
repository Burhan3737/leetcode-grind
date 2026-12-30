# LeetCode Grind: the 14-day system

**Goal:** pass the OA and the coding rounds for co-ops and internships at companies like Amazon, Shopify, Google, Microsoft, Meta,
Uber, Lyft, DoorDash, Stripe and the rest of the list, **in JavaScript (or Python: everything exists in both), starting from rusty, in 14 days.**

**The bet:** these companies don't ask "all of LeetCode". Across every reported intern process for your targets,
the same ~15 patterns cover nearly everything (see the heatmap in [COMPANY_INTEL.md](COMPANY_INTEL.md)). So we learn
**patterns, not problems**: ~70 core problems, each solved, logged, and **re-solved from blank** on a spaced schedule
until you own it. Volume without retention is how people grind 300 problems and still freeze.

**Honest framing:** no plan can guarantee an offer. Interviews have variance, and some depend on team matching and
headcount. What this system does guarantee, if you follow it, is that **coding skill won't be the reason you
don't get one.** On Day 14 you'll be able to clear the OA format each company uses and handle a live medium out loud.

---

## The Grind board (web app)
Double-click **`grind.bat`**, or run `node app/server.js` and open **http://localhost:4321**. No install needed.
- **Today**: your review queue, today's core problems, tasks, stretch, and anything you've fallen behind on.
  Each problem has **Start timer** (a stopwatch that warns you at the time caps) and **Log** (writes the same `tracker.csv` the terminal tools use).
- **The 14-column strip** at the top is your whole two weeks: one square per problem, filled green / yellow / red as you log.
- **Journal**: your learning notes, one page per day. **Start timer** opens a notes box under the problem, so you can
  write down approaches, dead ends and what clicked *while* you work. Each day also has a "What I learned today" section
  for techniques and patterns. Notes save as you type to `notes/YYYY-MM-DD.md`, plain markdown you can also open in VS Code.
  The search covers all your days.
- **14-day plan**, **Notebook** (every attempt + your insight lines, searchable), and every guide in this repo, rendered.
- **Agent**: chats with Claude about your prep, listed in a sidebar like any chat app (search them, filter by mode,
  reopen and continue them). Six modes:
  - **Chat** (the default): ask anything, with no coaching rules. Every turn it knows your full attempt log, your
    progress, the catalog and a fresh listing of every file in this project, and it can read any of them (worked
    solutions, Learn pages, your notes, past chats, your code) with read-only look-ups. New files are visible as soon
    as they exist. It cannot read outside this folder, or `.git`, `.claude`, `.env*` and `node_modules`, and it cannot
    write, run commands or browse the web.
    To let it read your own folders or single files too (say, your resumes or a profile), list them in `tools/config.json`,
    which is gitignored, so the paths stay on your machine:
    `"agentFolders": ["C:\\path\\to\\folder", "C:\\path\\to\\profile.md"]`. Up to 5, read-only, with the same exclusions; a drive
    root or your whole home folder is ignored. Only the Chat mode uses them, and new files in them show up by themselves.
    **Your own context goes in `me/`** (gitignored): your goals, target companies, where each application stands, and
    assessment results. The first run creates `me/profile.md` from the committed `me/_template.md`; fill it in. Every
    `.md` file in `me/` is given to Chat, Understand and the Rounds coach and mocks on every message, so they know your
    situation without being told. An unchanged copy of the template is skipped.
  - **Understand**: a tutor. Pick a problem (or click **Understand** on any problem row) or just ask anything: a
    pattern, a data structure, "what should I work on today?". It teaches in small steps with traced examples, then
    makes you explain it back, and ticks off the same checklist the Grill uses, but only when *you* show it.
    It knows your log, your weak patterns and your plan.
  - **Grill**: an interviewer questions you on one problem until you can explain all of it: restate, brute force, key
    insight, optimal approach, complexity, edge cases, dry run, code. It never gives you the answer, it knows your log
    history, and it is brutal when you miss the target (every checkpoint, inside the time cap, no hints). At the end,
    **Log this attempt** fills in the result for you.
  - **Patterns**: **Learn a pattern** from zero (the signals in a problem statement, the template you write from
    memory, then a ladder of catalog problems), or a **Recognition drill**: 10 original problem statements where you
    name the pattern, the reason and your first step. This trains the step that fails on unseen OA questions.
  - **Rescue**: repairs your red and yellow problems. Run it with no problem to triage your log by *why* each one
    failed. On one problem it diagnoses, makes you re-derive the insight, solve a near-variant it writes, code it from
    blank, and then sends you to the Grill.
  - **Rounds**: the non-coding rounds (behavioral, system design, LLD, fundamentals). For any Interview Prep item,
    **Learn** (a coach that teaches from the item's Learn page and grades you against the round's rubric; behavioral
    stories you finish are saved and reused) or **Mock** (an interviewer on the clock, then a scorecard). Pick
    **General** at the top of a track for an open chat (or a general mock) about that whole round, no specific item.

  The loop that gets you through interviews: **Understand** a problem until every checkpoint is green, then
  **Grill me on this** to prove it under the clock. A new chat also lists what's up next (reviews due, today's problems).
  **It can draw.** When something moves or has a shape, the reply holds a picture you step through (Back, Next, Play, arrow
  keys, full screen): arrays with pointers and windows, bars, hash maps, stacks, queues, heaps, grids and DP tables, trees,
  linked lists, graphs, intervals, box diagrams and free sketches. The agent does not type the values: it writes a few lines of
  the real algorithm, and the page runs them step by step, so you can put in **your own input** and watch it again. That code
  runs in a sandbox in your browser with no network and no access to the app. Ask for one any time ("show me", "draw it").
  Grill only draws your own approach failing; drills and mocks don't draw.
  Replies stream in as they are written. Effort is `medium` for the teaching modes and `high` for Grill;
  set `agentEffort` (or `agentModel`) in `tools/config.json` to override it for every mode.
  Runs on the Claude Agent SDK with your Claude account: `grind.bat` installs it on first run (or run `npm install`), then
  the Agent tab has a **Sign in to Claude** button (or run `npm run login`, or set `ANTHROPIC_API_KEY`). Your login stays
  in your user profile, not in this folder. Every chat is saved as a readable markdown file in `chats/`.
- **OA Simulator**: a separate tab that feels like the real test. Pick a platform (CodeSignal, HackerRank, Codility, HackerEarth,
  HireVue CodeVue, CoderPad Screen or Coderbyte) and a test. Claude first writes a new one in that platform's format, which takes a few
  minutes; the clock starts when you say so. Then: the question on the left, a real code editor on the right (Monaco, the one in
  VS Code) in JavaScript or Python, syntax errors marked as you type, and your code run against examples, hidden tests and large inputs in a sandboxed
  process on your machine. Scoring, locking, timers and button names follow the platform. You get a report with every
  hidden test, the reference solution and a debrief. The topics are drawn at random from researched lists and nothing about you is used.
  [OA_PLATFORMS.md](OA_PLATFORMS.md) says what is official, what is reported and what is assumed. Tests are saved in `oa_sessions/`.
- **Interview Prep**: every behavioral, system design, LLD and fundamentals item has a **Learn page** (what the
  interviewer scores, the material, a worked example, common mistakes, the follow-ups you will get, an exercise). They
  live in `rounds/*.md`, and each item has buttons to learn it with the coach or run a mock.
- It reads `ROADMAP.md` and `tracker.csv` live: edit the markdown or log from the terminal, refresh, and it's there.

**Your data stays on your machine.** The first run creates `tools/config.json`, which sets your start date: today is
Day 0 (setup) and tomorrow is Day 1. To pick another day, click **"Day 1: ... · change"** under the big day number. Your attempt log (`tracker.csv`),
task checkmarks (`progress.json`), journal (`notes/`), Agent chats (`chats/`), OA tests (`oa_sessions/`), solution files and `config.json` are all in `.gitignore`, so you
can fork or pull this repo without ever committing your progress.

## Start here (in order)
1. This file (10 min)
2. [ROADMAP.md](ROADMAP.md): the day-by-day plan with every problem linked. **Your daily driver.**
3. [JS_SURVIVAL_KIT.md](JS_SURVIVAL_KIT.md): the 12 JS traps that silently fail OAs (10 min, re-read on Day 7).
   Interviewing in Python instead? Read [PYTHON_SURVIVAL_KIT.md](PYTHON_SURVIVAL_KIT.md), set `"language": "py"` in
   `tools/config.json`, and pick **Python** in the app's header so Patterns shows Python code. Decide by Day 2.
4. [PATTERNS.md](PATTERNS.md): read **only the section for the day**. Don't read ahead.
5. [INTERVIEW_PLAYBOOK.md](INTERVIEW_PLAYBOOK.md): the solving protocol (now), the OA and live-round scripts (Day 7+)
6. [COMPANY_INTEL.md](COMPANY_INTEL.md): what each company asks + Day 13 company packs
7. [RESEARCH.md](RESEARCH.md): the GitHub frequency data behind the problem choices, and what changed because of it

| Folder | What it is |
|---|---|
| `toolkit/ds.js` | Heap, Queue, UnionFind + helpers. JS doesn't have them. **You'll type Heap from memory by Day 8.** |
| `toolkit/ds.py` | Python equivalent: how to use `heapq` / `deque`, plus `UnionFind`, `freq`, `grid`, `lower_bound` (Python has the heap and queue built in) |
| `solutions/` | One file per attempt (`node tools/new.js` creates `.js` or, with `--py` or the config setting, `.py`) |
| `practicals/` | Three multi-level "build then extend" problems with tests: Dasher payout (DoorDash), in-memory DB and banking system (CodeSignal's multi-level format: Instacart, Intuit, Stripe-style) |
| `tools/` | `log.js` (record an attempt), `review.js` (today's review queue + stats), `new.js` (scaffold a file) |
| `tracker.csv` | Every attempt you make. Your stats and your personal cheat sheet (the `insight` column). |
| `me/` | Your own context for the Agent: goals, applications, assessment results. Gitignored; start from `me/_template.md` (copied to `me/profile.md` on first run). |
| `private/` | Anything made for one of your own applications: company prep, cheat sheets for a test you were sent, drafts. Gitignored. |
| `notes/` | Your journal: one markdown file per day (`2026-12-03.md`). Written by the app's Journal and timer notes box. Hand edits are fine; keep the `<!-- section: ... -->` lines. |
| `app/` | The Grind board web app (`server.js` + `index.html`, no build step). `app/oa/` is the OA Simulator, `app/draw/` the Agent's drawings. `progress.json` stores task checkmarks. |

**Keeping personal details out of git.** Run `npm run hooks` once per clone. Every commit and push is then checked against
your own list of private words in `me/private-terms.txt` (gitignored, one per line). A match stops the commit or push and
shows where it is. Start a line with `ask:` for a word that is sometimes fine, like a company name: that one stops too,
until you confirm with `git -c private.ok=true push`. It cannot read PDFs, Word files or images, so it asks about those.

---

## The rules (non-negotiable)
1. **No AI while practising.** Turn off Copilot/autocomplete for this folder (VS Code: click the Copilot icon in the
   status bar → disable for workspace; or `"github.copilot.enable": {"*": false}` in `.vscode/settings.json`).
   You're rebuilding the muscle that years of AI-assisted work let go. OAs are proctored, and Scotiabank bans AI outright.
2. **Timer on every problem.** Caps in [INTERVIEW_PLAYBOOK.md](INTERVIEW_PLAYBOOK.md#time-caps-practice). When you hit
   the cap: read the approach (not the code), close it, write it yourself, log it **R**. No shame. That's the system working.
3. **Log every attempt, honestly.** G/Y/R drives the review queue. Logging a Y as G only hurts you.
4. **The review queue comes first every day.** Re-solving yesterday's reds from a blank file is worth more than new problems.
5. **Write the one-line insight.** "Sorted + pair → two pointers from both ends." That line is what you'll remember in the interview.
6. **Sleep ≥ 7 hours.** Memory consolidation happens in sleep. An all-nighter undoes the spaced repetition.

## The daily loop

**Full day (~6 h).** Do this on most days:
| Block | Time | What |
|---|---|---|
| 1. Review | 30-60 min | `node tools/review.js` → re-solve everything due, from a **blank file** (`node tools/new.js` makes a fresh `.r2.js`). Log each. |
| 2. Learn | 30 min | Read today's [PATTERNS.md](PATTERNS.md) section. **Type the template twice from memory** in a scratch file. |
| 3. Core | 2.5-3 h | Today's core problems in [ROADMAP.md](ROADMAP.md), in order (they're sequenced easy → hard). Protocol + timer. |
| — | 15 min | Break. Walk. Away from the screen. |
| 4. Stretch / mock | 1 h | Stretch problems, or the mock if today has one. |
| 5. Talk-aloud rep (Day 6+) | 20 min | One problem out loud, plain editor, phone recording (below). |
| 6. Close | 10 min | `node tools/review.js` → check stats, check off ROADMAP boxes, write 3 lines in the Journal's "What I learned today", note tomorrow's first problem. |

**Minimum day (~3 h)**, when life happens: Block 1 + Block 3 (core only) + Block 6. **Never zero.** One bad day is
fine. Two zero days in a row breaks the spaced repetition.

### The talk-aloud rep (from Day 6)
Live rounds fail for people who can solve the problem but can't **think out loud while coding**. Once a day: pick a
problem you solved yesterday, open a plain text editor (no autocomplete, don't run it), start a voice recorder,
and do the full [45-minute script](INTERVIEW_PLAYBOOK.md#the-45-minute-live-round-script) as if an interviewer were
there. Listen to 2 minutes of it back. You'll hear the silences. Fixing those silences is the skill.

## Commands
```bash
node tools/new.js 49 group-anagrams          # creates solutions/0049-group-anagrams.js from the template, start timer
node tools/new.js 49 group-anagrams --py     # same, as solutions/0049-group-anagrams.py (Python track)
node solutions/0049-group-anagrams.js        # runs your tests
node tools/log.js 49 "Group Anagrams" hashing M 22 G "key = sorted chars; Map key -> list"
node tools/review.js                         # what's due today + weak patterns
node toolkit/ds.test.js                      # sanity check for the toolkit (Python: python toolkit/test_ds.py)
node practicals/p1-dasher-payout/test.js 2   # practical, levels 1-2 (Python: python practicals/p1-dasher-payout/test.py 2)
```
Patterns for `log.js`: `hashing two-pointers sliding-window prefix-sum stack binary-search linked-list tree-dfs
tree-bfs bst heap intervals graph-grid graph-bfs topo-sort union-find dijkstra design simulation trie monotonic-deque line-sweep bits dp-1d dp-2d
backtracking greedy string practical`

**Using LeetCode directly?** Totally fine (and faster for submitting against hidden tests). Solve on LeetCode, then
still run `node tools/log.js`. The tracker is the system, the editor isn't.

## Checkpoints: are you on track?
| When | Target | If you miss it |
|---|---|---|
| Day 3 | Easy problems mostly G; you can name the pattern within 2 min for Day 1-3 problems | Cut stretch, add a minimum-day review session |
| Day 5 (mini-mock) | Both mini-mock problems solved in 45 min | Day 6 morning: redo Days 1-4 reds before trees |
| Day 7 (Mock #1) | Q1 + Q2 solved in 70 min | Normal at this point. Q3/Q4 come with Phase 2. |
| Day 10 (Mock #2) | Q1 + Q2 + partial Q3 | Day 11: swap 2 core problems for re-solving your weakest pattern |
| Day 14 (Final) | Q1 + Q2 + Q3 (or Q4) in 70 min; ≥ 70% of patterns at ≥ 50% green in `review.js` | Maintenance mode targets your weakest 2 patterns first |

## If you fall behind
- **Never skip the review queue to catch up on new problems.** Drop stretch first, then the last core problem of the day.
- If you're more than 1 day behind by Day 8: **drop Day 12 (DP/backtracking) to a half day.** It's the lowest-yield
  day for your target list.
- If an OA invite arrives: [INTERVIEW_PLAYBOOK.md → "An OA invite just landed"](INTERVIEW_PLAYBOOK.md#an-oa-invite-just-landed).

## Optional spend
**LeetCode Premium (one month)** is worth it *only once an invite arrives*: it unlocks company-tagged problem lists
sorted by recent frequency. Not needed before then. The roadmap only uses free problems.
