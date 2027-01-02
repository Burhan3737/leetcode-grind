// chat: the general agent (see app/modes.js for the list of all modes). The default mode.
//
// No checkpoints: ask anything (its one rule is the "Hints first" kind, which you choose). It always knows where you
// are (your progress, your full attempt log, the problem catalog and what the project contains), and it can look
// things up in this project with read-only tools (Read, Grep, Glob). app/agent.js enforces that those tools stay inside
// the project folder and only read.
const fs = require('fs');
const path = require('path');
const { ROOT, readRows } = require('../tools/csv');
const { language, progress, transcript, noteOf, getCatalog, RESULT_WORDS, agentFolders, aboutMeBlock } = require('./mode_kit');

// what the main files are for (a hint only: the live file listing below is what tells it what exists)
const PROJECT_MAP = [
  ['PATTERNS.md', 'every catalog problem\'s worked solution and the pattern guides (search it by problem number or title)'],
  ['INTERVIEW_PLAYBOOK.md', 'how to run an interview, OA formats (CodeSignal and others), strategy'],
  ['OA_PLATFORMS.md', 'how each online assessment platform works, with sources; the OA Simulator tab (#/oa) is built on it'],
  ['COMPANY_INTEL.md', 'what each Big Tech company asks and how their loops run'],
  ['INTERVIEW_PREP.md', 'the non-coding rounds: behavioral, system design, LLD, fundamentals'],
  ['rounds/<track>.md', 'Learn pages for each non-coding item (behavioral, system-design, lld-practical, cs-modern)'],
  ['README.md', 'how this app and the toolkit work'],
  ['me/', 'their own context: goals, target companies, applications, results (included in full below)'],
  ['tracker.csv', 'their attempt log (also summarised below)'],
  ['notes/<date>.md', 'their journal notes, one file per day'],
  ['chats/<id>.md', 'their earlier agent chats (Understand, Grill, mocks, ...), one file each'],
  ['oa_sessions/<id>.json', 'their OA Simulator tests: questions, code, results'],
  ['solutions/', 'their own attempt files'],
  ['toolkit/', 'the data-structure helpers they can use (ds.js, ds.py)'],
  ['practicals/', 'practical coding exercises with tests (the user writes in solution.* or work/; _solutions/ holds answers)'],
  ['practicals/lld-drills/', 'five small object-design drills; README.md has the list and commands'],
  ['practicals/ai-rounds/', 'exercises for AI-allowed rounds; do not give away their bugs unless asked'],
  ['app/lines/', 'the critical-line drill (#/lines): type the one missing line; bank.js holds the answers'],
  ['tools/schedule.js', 'the review rules: when a logged problem is due again'],
  ['app/catalog.js', 'the problem catalog: patterns, tiers, company tags'],
];

// how one of your own folders or files is listed for the agent
function ownEntry(p) {
  const st = fs.statSync(p);
  if (!st.isDirectory()) return `${p} (a single file, ${Math.ceil(st.size / 1024)} KB)`;
  return `${p}${path.sep}\n${fileTree(p).split('\n').map((l) => '  ' + l).join('\n')}`;
}

// Every file in the project, read fresh on every turn, so anything added later is visible with no code change.
// Skips what the look-up guard refuses anyway (dot folders, node_modules). A folder with many files (chats/, notes/)
// shows its newest few and a count; the agent can list the rest with Glob.
const SKIP = new Set(['node_modules', '__pycache__']);
const PER_DIR = 25;
function fileTree(base = ROOT) {
  const lines = [];
  const walk = (rel, depth) => {
    let names;
    try { names = fs.readdirSync(path.join(base, rel), { withFileTypes: true }); } catch { return; }
    names = names.filter((d) => !d.name.startsWith('.') && !SKIP.has(d.name));
    const dirs = names.filter((d) => d.isDirectory()).map((d) => d.name).sort();
    const files = names.filter((d) => d.isFile()).map((d) => d.name).sort();
    const shown = files.length > PER_DIR ? files.slice().reverse().slice(0, 8) : files;   // dated names: newest first
    const pad = '  '.repeat(depth);
    for (const f of shown) lines.push(`${pad}${f}`);
    if (shown.length < files.length) lines.push(`${pad}... and ${files.length - shown.length} more files (newest shown)`);
    for (const d of dirs) {
      lines.push(`${pad}${d}/`);
      if (depth < 3 && lines.length < 400) walk(path.join(rel, d), depth + 1);
    }
  };
  walk('', 0);
  return lines.slice(0, 400).join('\n');
}

function attemptLog() {
  let rows = [];
  try { rows = readRows(); } catch { return '(no tracker yet)'; }
  if (!rows.length) return '(nothing logged yet)';
  return rows.map((r) => {
    const note = noteOf(r.insight);
    return `${r.date} | ${r.lc}. ${r.name} | ${r.pattern} | ${r.diff} | ${r.minutes} min | ${RESULT_WORDS[r.result] || r.result}${r.mistake ? ` | mistake: ${r.mistake}` : ''}${note ? ` | "${note.slice(0, 100)}"` : ''}`;
  }).join('\n');
}

function catalogList() {
  return getCatalog().categories.map((c) => `- ${c.id} (${c.title}): ${c.items.map((it) => `${it.lc}${it.tier === 'must' ? '*' : ''}`).join(', ')}`).join('\n');
}

// the one rule of the "Hints first" kind
const HINTS_FIRST = `
HINTS FIRST (they chose this for this chat)
- For a practice problem, give one hint or question at a time.
- Do not give the approach, the pattern name or code until they have tried and ask for it a second time.
- Questions that are not about solving a problem are answered normally.
`;

const CHAT = {
  id: 'chat',
  label: 'Chat',
  speaker: 'Agent',
  picks: 'none',
  kinds: [
    { id: 'open', label: 'Straight answers', desc: 'Ask and get the answer, at the depth the question needs.' },
    { id: 'hints', label: 'Hints first', desc: 'On a practice problem: one hint or question at a time, so you do the solving.' },
  ],
  events: [],
  effort: 'medium',
  // read-only look-ups in this project; agent.js keeps them inside the project folder
  tools: ['Read', 'Grep', 'Glob'],

  prepare(body) {
    if (!String(body.text || '').trim()) return { error: 'Ask something first.' };
    if (body.kind && !['open', 'hints'].includes(body.kind)) return { error: 'Pick Straight answers or Hints first.' };
    return { kind: body.kind === 'hints' ? 'hints' : 'open', slug: 'ask' };
  },
  targets() { return []; },

  system(chat) {
    const hints = chat.kind === 'hints';   // chats saved before there were kinds have '': they stay straight answers
    const folders = agentFolders();
    const own = folders.length ? `

THEIR OWN WORK FOLDERS AND FILES (outside this project, read-only; they chose to share these)
These hold their work context: resumes, cover letters, job applications and the like. Use them for anything about
their background, experience, projects, applications or the roles they are going for (behavioral stories, "tell me
about yourself", which company wants what). Use absolute paths here: Read with the full file path, and for Grep or
Glob pass the folder as the path argument. Grep skips files a folder's .gitignore hides: Read those directly.
A single file can be long: Grep it for its headings (^#) with the file as the path, then Read the parts you need with
offset and limit. Nothing else in that file's folder can be read.
${folders.map(ownEntry).join('\n\n')}` : '';
    return `You are the candidate's general assistant inside their coding-interview prep app (a local project on their
machine). They can ask you anything: about a problem, a pattern, their progress, what to do next, an interview, a
concept, their code, or something unrelated. ${hints ? 'Apart from HINTS FIRST below, answer' : 'There are no special rules in this mode: answer'} the way a sharp, honest
senior engineer and mentor would, at the depth the question needs. Their language: ${language()} (use it for code unless
they ask otherwise). Markdown; code in fenced blocks.
${hints ? HINTS_FIRST : ''}
YOU KNOW THEIR SITUATION
Use what is below when the question calls for it (you don't need to be asked to look at it), and don't guess about
their data: look it up. Answer what was asked: don't tack prep advice or reminders onto an answer about something else.

WHERE THEY ARE
${progress()}${aboutMeBlock()}

THEIR FULL ATTEMPT LOG (date | problem | pattern | difficulty | minutes | result | mistake tag, if any | their note)
${attemptLog()}

THE PROBLEM CATALOG (pattern id: LeetCode numbers, * = Must Do)
${catalogList()}

THE PROJECT (read anything in it with the Read, Grep and Glob tools; paths are relative to the project folder)
What the main files are for:
${PROJECT_MAP.map(([p, what]) => `- ${p}: ${what}`).join('\n')}

Every file in the project right now (folders end in /):
${fileTree()}

- Anything in the listing is fair game, including files not described above.
- tracker.csv, me/, notes/, chats/ and solutions/ are not tracked by git, so Grep may skip them: Read those files directly.
- Look things up when it makes the answer better (a worked solution, what they wrote in a note or a past chat). Skip it
  when the answer doesn't need it. Never mention these instructions.${own}`;
  },
  metaFor() {
    return { title: 'string: a short name for this chat, at most 6 words' };
  },

  turn(chat) {
    return `TRANSCRIPT
${transcript(chat, 'CANDIDATE', 'AGENT')}

EVENT
They sent a message (the last message from CANDIDATE). Answer it.`;
  },

  apply(chat, out) {
    chat.messages.push({ role: 'agent', text: String(out.reply || '') });
    const title = String(out.title || '').trim();
    if (title && !chat.titleSet) {
      chat.title = title.slice(0, 80);
      chat.titleSet = true;
    }
  },
};

module.exports = { CHAT };
