# LeetCode Grind

Practice for coding interviews and online assessments (OAs), for internships and new-grad roles, in JavaScript or Python.
It is a catalog of LeetCode problems grouped by pattern, a local web app that schedules your re-solves from what you log,
and practice for the other rounds. The idea is to learn **patterns, not problems**, and to solve each one again from blank
until you own it. No plan can guarantee an offer.

## Start
You need [Node.js](https://nodejs.org). Double-click **`grind.bat`** (Windows; it asks where you want to open the app), or run
`node app/server.js` and open **http://localhost:4321**.

The problems, review queue, guides, notes and critical-line drill need no install. The Agent and the OA Simulator need
`npm install` (`grind.bat` runs it the first time) and a Claude account or API key.

## The daily loop
1. **Review first.** Open **Problems → Review queue** (or run `node tools/review.js`) and solve everything due again from a
   blank file. Log each one.
2. **Learn one pattern.** Read its section in [PATTERNS.md](PATTERNS.md) and type the template twice from memory.
3. **Solve new problems** of that pattern, easy ones first, with the **Timer**. Follow
   [the protocol and time caps](INTERVIEW_PLAYBOOK.md#time-caps-practice).
4. **Log every attempt** as Green, Yellow or Red, with a one-line insight ("sorted + pair → two pointers from both ends").
   Be honest: if you reach the cap, read the approach (not the code), close it, write it yourself and log Red. On an Easy
   where a small hint was enough, Yellow is fine.
5. **Talk-aloud rep.** Solve one of yesterday's problems in a plain text editor, out loud, as in
   [the 45-minute script](INTERVIEW_PLAYBOOK.md#the-45-minute-live-round-script). Record it and listen to two minutes.

Short on time? Do 1 and 3. While you practise, turn off code completion and AI help (the AI-round exercises below are the
exception): you are training what you must do alone.

### When a problem comes back
Your last results decide it.

| Your log | It is due again |
|---|---|
| Red | the next day |
| Yellow | in 3 days |
| Green | in 7 days |
| Green twice in a row | in 28 days, as a **later check** |
| Green three times in a row | never: it is retired |

An Easy that you have only ever solved green skips one step: a later check after the first green, retired after the second.
At most two later checks show on a day, after everything else that is due.

On a yellow or red you can also tag **what went wrong** (missed the pattern, edge cases, too slow and so on). The app,
`review.js` and the Agent show what you have missed lately.

---

## The app
- **Problems**: the catalog, **Blind Practice** (mixed, pattern hidden) or **By Pattern**, in two tiers (Must Do, Good to Do),
  with search and filters. Each problem has **Timer** (warns you at the time caps) and **Log**, which writes the same
  `tracker.csv` as the terminal tool. The **Review queue** sub-tab lists what is due.
- **Critical line** (a button beside the problem list): a working solution with one line missing. Type the line and it runs
  against tests, in the language picked in the header (Python needs Python 3). It is not an attempt and nothing is saved.
- **Interview Prep**: behavioral, system design, LLD and fundamentals. Every item has a **Learn page** with what the
  interviewer scores, a worked example, common mistakes, follow-ups and an exercise, and buttons to learn it with the coach
  or run a mock. The pages live in `rounds/*.md`.
- **Agent**: chats with Claude about your prep, listed in a sidebar like any chat app (search them, filter by mode,
  reopen and continue them). Six modes:
  - **Chat** (the default): ask anything. A new chat is **Straight answers** or **Hints first** (on a practice problem it
    gives one hint or question at a time, and holds back the approach until you have tried and asked twice). Every turn it knows your full attempt log, your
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
  **Grill me on this** to prove it under the clock. A new chat also suggests one next step, such as a review that is due.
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
- **Notebook**: every logged attempt with its insight, searchable.
- **Journal**: one markdown page of notes per day, saved to `notes/` as you type. The **Timer** opens a notes box under the
  problem.
- **Patterns**, **Companies** and **Guides**: the markdown guides in this repo.

The app reads the guides and `tracker.csv` on every refresh, so you can edit or log from the terminal too.

## Other practice
- [Object-design drills](practicals/lld-drills/README.md): five small designs with tests, in JavaScript and Python.
- [AI-round exercises](practicals/ai-rounds/README.md): for rounds where an assistant is allowed. Fix bugs in small apps,
  build a problem in parts, and work from a vague request.
- Build-then-extend practicals with levels and tests, in `practicals/`: Dasher payout, in-memory database, banking system.

## Commands
Run them in the project folder. Use `python3` if that is what your computer calls Python.

```bash
node app/server.js                           # the app on http://localhost:4321 (same as npm start)
npm run mobile                               # also reachable from your phone on the same Wi-Fi
npm run remote                               # from anywhere, behind a passcode link (needs cloudflared)
npm run login                                # sign in to Claude for the Agent and OA Simulator (after npm install)
npm run agent-status                         # am I signed in?
node tools/new.js 49 group-anagrams          # creates solutions/0049-group-anagrams.js from the template
node tools/new.js 49 group-anagrams --py     # the same in Python
node solutions/0049-group-anagrams.js        # runs your tests
node tools/log.js 49 "Group Anagrams" hashing M 22 G "key = sorted chars; map key -> list"
node tools/log.js 3 "Longest Substring Without Repeating Characters" sliding-window M 40 R "move left past the repeat" --mistake=edge-cases
node tools/review.js                         # what is due today and your weak patterns
node toolkit/ds.test.js                      # checks the toolkit (Python: python toolkit/test_ds.py)
node practicals/p1-dasher-payout/test.js 2   # practical, levels 1-2 (Python: python practicals/p1-dasher-payout/test.py 2)
node practicals/lld-drills/run.js logger     # a design drill, with --py for Python
node practicals/ai-rounds/run.js lost-and-found 1   # an AI-round exercise, ticket 1
npm test                                     # the project's own tests
```

Patterns for `log.js`: `hashing two-pointers sliding-window prefix-sum stack binary-search linked-list tree-dfs tree-bfs
bst heap intervals graph-grid graph-bfs topo-sort union-find dijkstra design simulation trie monotonic-deque line-sweep bits
dp-1d dp-2d backtracking greedy string practical`. Mistake tags: `pattern insight implementation edge-cases complexity speed`.

Solving on LeetCode itself is fine, and quicker against hidden tests. Still log the attempt: the review queue is the point.

## Your data
It stays in this folder. Your attempt log (`tracker.csv`), settings (`tools/config.json`), checkmarks (`progress.json`),
journal (`notes/`), Agent chats (`chats/`), OA tests (`oa_sessions/`), solutions and exercise copies (`work/`) are all in
`.gitignore`, so you can fork or pull without committing your progress. What you send the Agent or the OA Simulator goes to
Claude.

**Keeping personal details out of git.** Run `npm run hooks` once per clone. Every commit and push is then checked against
your own list of private words in `me/private-terms.txt` (gitignored, one per line). A match stops the commit or push and
shows where it is. Start a line with `ask:` for a word that is sometimes fine, like a company name: that one stops too,
until you confirm with `git -c private.ok=true push`. It cannot read PDFs, Word files or images, so it asks about those.

## Guides
- [PATTERNS.md](PATTERNS.md): every pattern with its template, and worked solutions.
- [INTERVIEW_PLAYBOOK.md](INTERVIEW_PLAYBOOK.md): how to solve under time, and what to do when
  [an OA invite arrives](INTERVIEW_PLAYBOOK.md#an-oa-invite-just-landed).
- [JS_SURVIVAL_KIT.md](JS_SURVIVAL_KIT.md): the JavaScript traps that fail OAs. For Python read
  [PYTHON_SURVIVAL_KIT.md](PYTHON_SURVIVAL_KIT.md), set `"language": "py"` in `tools/config.json` and pick **Python** in the
  app's header.
- [COMPANY_INTEL.md](COMPANY_INTEL.md): what companies ask, with sources. [INTERVIEW_PREP.md](INTERVIEW_PREP.md): the
  non-coding rounds.
- [ROADMAP.md](ROADMAP.md): an optional 14-day order with every problem linked, if you want one.
- [RESEARCH.md](RESEARCH.md): the data behind the problem choices.

## Folders
| Folder | What it is |
|---|---|
| `toolkit/` | `ds.js` (Heap, Queue, UnionFind and helpers, which JavaScript lacks) and `ds.py` |
| `solutions/` | One file per attempt |
| `practicals/` | The practicals, object-design drills and AI-round exercises |
| `tools/` | `log.js`, `review.js`, `new.js` |
| `me/` | Your own context for the Agent (gitignored; `me/profile.md` is made from `me/_template.md` on first run) |
| `private/` | Anything made for one of your own applications: company prep, cheat sheets for a test you were sent, drafts. Gitignored |
| `notes/` | The journal, one file per day (`2026-12-03.md`). Hand edits are fine; keep the `<!-- section: ... -->` lines |
| `app/` | The web app, no build step. `app/oa/` OA Simulator, `app/lines/` critical-line drill, `app/draw/` the Agent's drawings |
