// Shared building blocks for the Agent's modes (app/modes*.js): what the agent knows about you, your plan and a problem,
// and small helpers every mode uses.
const fs = require('fs');
const path = require('path');
const { ROOT, readRows, readConfig, today, dayNumber } = require('../tools/csv');
const { analyze } = require('../tools/schedule');
const { parseRoadmap } = require('./roadmap');
const { getCatalog, findCatalogProblem } = require('./catalog');

// what "understanding the problem completely" means: every one of these, in your own words
const TARGETS = [
  { id: 'restate', label: 'Restate the problem: input, output, constraints' },
  { id: 'brute', label: 'Brute force and its complexity' },
  { id: 'insight', label: 'The key insight and the pattern it belongs to' },
  { id: 'optimal', label: 'Optimal approach, step by step' },
  { id: 'complexity', label: 'Time and space complexity of the optimal approach, with reasons' },
  { id: 'edges', label: 'Edge cases' },
  { id: 'dryrun', label: 'Dry run on an example' },
  { id: 'code', label: 'Correct code' },
];
const TARGET_IDS = [];
for (const t of TARGETS) TARGET_IDS.push(t.id);

const CAPS = { E: [10, 20], M: [20, 40], H: [25, 50] };   // [approach cap, total cap] in minutes, same as the timer
const DIFF = { E: 'Easy', M: 'Medium', H: 'Hard' };
const RESULT_WORDS = { G: 'green (solved alone in time)', Y: 'yellow (slow or hinted)', R: 'red (needed the solution)' };

// ---------------------------------------------------------------- what the agent knows about you and the problem
function findProblem(lc) {
  const cat = findCatalogProblem(lc);
  if (cat) return { lc: String(cat.lc), name: cat.title, diff: cat.diff || 'M', slug: cat.slug, pattern: cat.pattern || '' };
  const { days } = parseRoadmap(ROOT);
  for (const d of days) {
    for (const it of d.items) {
      if (it.kind === 'problem' && String(it.lc) === String(lc)) {
        return { lc: String(lc), name: it.title, diff: it.diff || 'M', slug: it.slug, pattern: d.pattern || '' };
      }
    }
  }
  return null;
}

// the worked solution from PATTERNS.md
function answerKey(lc) {
  let text = '';
  try { text = fs.readFileSync(path.join(ROOT, 'PATTERNS.md'), 'utf8'); } catch { return ''; }
  const start = text.indexOf(`<details id="lc-${lc}">`);
  if (start === -1) return '';
  const end = text.indexOf('</details>', start);
  let block = text.slice(start, end === -1 ? undefined : end);
  if (block.length > 12000) block = block.slice(0, 12000) + '\n[...]';
  return block;
}

// your log on one problem
// A logged insight is often pasted code. noteOf: the first line that reads as a note (not code, not a comment);
// codeOf: the code itself, capped, so a coach can judge the attempt.
const CODE_LINE = /^\s*(\/\*\*?|\*|\/\/|#|def |class |function |const |let |var |for |while |if |return |import |from |[}\]);]|.*[{;]\s*$|.*=>)/;
function codeOf(insight, cap) {
  const text = String(insight || '').replace(/\r/g, '').replace(/\n[ \t]*(?:\n[ \t]*)+/g, '\n');
  const codeLines = text.split('\n').filter((l) => l.trim() && CODE_LINE.test(l.trim())).length;
  if (codeLines < 2) return '';
  return text.length > cap ? text.slice(0, cap) + '\n[... cut]' : text;
}
function noteOf(insight) {
  const isCode = !!codeOf(insight, 1);
  for (const line of String(insight || '').split('\n')) {
    const t = line.trim();
    if (!t || CODE_LINE.test(t)) continue;
    if (isCode && /[=;{}()[\]<>]/.test(t)) continue;   // inside pasted code: a statement, not a note
    return t.slice(0, 160);
  }
  return '';
}

function readRowsSafe() { try { return readRows(); } catch { return []; } }

function history(lc) {
  const lines = [];
  const rows = readRows().filter((r) => r.lc === String(lc));
  rows.forEach((r, i) => {
    const note = noteOf(r.insight);
    lines.push(`- ${r.date}: ${RESULT_WORDS[r.result] || r.result}, ${r.minutes} min${note ? `, wrote: "${note}"` : ''}`);
    const code = i === rows.length - 1 ? codeOf(r.insight, 1500) : '';   // the latest attempt's code, if they logged any
    if (code) lines.push(`  Code they wrote in that attempt:\n\`\`\`\n${code}\n\`\`\``);
  });
  return lines.join('\n');
}

function language() {
  try { return readConfig().language === 'py' ? 'Python' : 'JavaScript'; } catch { return 'JavaScript'; }
}

// where you are overall: results, weak patterns, reviews due
function progress() {
  const rows = readRows();
  const now = today();
  const a = analyze(rows, now);
  const lines = [];
  lines.push(`Self-paced Big Tech technical interview prep.`);
  lines.push(`Problems tried: ${a.totals.unique} (green ${a.totals.G}, yellow ${a.totals.Y}, red ${a.totals.R}).`);
  const weak = [];
  for (const p of a.patterns) if (p.pct < 100) weak.push(`${p.pattern} (${p.G} of ${p.total} green)`);
  if (weak.length) lines.push(`Weakest patterns first: ${weak.slice(0, 8).join(', ')}.`);
  const notGreen = [];
  for (const p of a.problems) if (p.last !== 'G') notGreen.push(`${p.lc}. ${p.name} [${p.pattern}, last ${p.last}]`);
  if (notGreen.length) lines.push(`Not green yet: ${notGreen.slice(0, 20).join('; ')}.`);
  const due = [];
  for (const p of a.due) due.push(`${p.lc}. ${p.name}`);
  if (due.length) lines.push(`Due for review today: ${due.slice(0, 12).join('; ')}.`);
  return lines.join('\n');
}

// every problem in the catalog, grouped by pattern, so a free chat can point you at the right ones
function planList() {
  const { categories } = getCatalog();
  const lines = [];
  for (const cat of categories) {
    const probs = cat.items.map((it) => `${it.lc}. ${it.title}${it.tier === 'must' ? ' [Must]' : ''}`);
    if (probs.length) lines.push(`${cat.title} (${cat.id}): ${probs.join('; ')}`);
  }
  return lines.join('\n');
}

function targetList() {
  const out = [];
  for (const t of TARGETS) out.push(`- ${t.id}: ${t.label}`);
  return out.join('\n');
}

function fmtElapsed(sec) {
  return `${Math.floor(sec / 60)} min ${sec % 60} s`;
}

// timed: prefix each of your messages with the minute it was sent (modes on a clock use this to judge pace)
function transcript(chat, youLabel, agentLabel, timed) {
  const lines = [];
  for (const m of chat.messages.slice(-60)) {
    const at = timed && m.role === 'you' && m.at ? ` [${fmtElapsed(Math.max(0, Math.floor((m.at - chat.startedAt) / 1000)))}]` : '';
    if (m.role === 'run') { lines.push(`TEST RESULTS (run by the app): ${m.detail || m.text}`); continue; }
    // each message in its own delimiters, so text the candidate types can't pose as an app section or another speaker
    const body = String(m.text).slice(0, 50000).replace(/<\/?msg\b/gi, (x) => x.replace('<', '‹'));
    lines.push(`<msg from="${m.role === 'you' ? youLabel : agentLabel}"${at ? ` at="${at.trim().slice(1, -1)}"` : ''}>\n${body}\n</msg>`);
  }
  return lines.length ? lines.join('\n\n') : '(empty)';
}

// keep every checkpoint that was ever met, add the new ones, in checklist order
function mergeMet(chat, out, targets) {
  const ids = (targets || chat.targets || TARGETS).map((t) => t.id);
  const met = [];
  for (const id of ids) {
    if (chat.met.includes(id) || (Array.isArray(out.met) && out.met.includes(id))) met.push(id);
  }
  return met;
}

function checkList(targets) {
  return targets.map((t) => `- ${t.id}: ${t.label}`).join('\n');
}

// your red and yellow problems, worst first, with what you wrote about them
function weakProblems() {
  const rows = readRows();
  const a = analyze(rows, today());
  const out = [];
  for (const p of a.problems) {
    if (p.last === 'G') continue;
    const logs = rows.filter((r) => r.lc === String(p.lc));
    out.push({ lc: String(p.lc), name: p.name, pattern: p.pattern, last: p.last, logs });
  }
  out.sort((x, y) => (x.last === y.last ? 0 : x.last === 'R' ? -1 : 1));
  return out;
}

// Your own folders outside this project that the Chat mode may read (read-only): "agentFolders" in tools/config.json,
// which is gitignored, so the paths never reach the repo. Read fresh on every call. Only existing folders count, at
// most 5, and never a drive root or your whole home folder.
function agentFolders() {
  let cfg = {};
  try { cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'config.json'), 'utf8')); } catch { return []; }
  if (!Array.isArray(cfg.agentFolders)) return [];
  const home = (() => { try { return fs.realpathSync(require('os').homedir()); } catch { return ''; } })();
  const out = [];
  for (const raw of cfg.agentFolders) {
    if (typeof raw !== 'string' || !raw.trim() || !path.isAbsolute(raw.trim())) continue;
    let real;
    try { real = fs.realpathSync(raw.trim()); if (!fs.statSync(real).isDirectory()) continue; } catch { continue; }
    if (path.parse(real).root === real) continue;                         // C:\ or /
    if (home && path.relative(real, home) === '') continue;               // the whole home folder
    if (!out.some((x) => path.relative(x, real) === '')) out.push(real);
    if (out.length === 5) break;
  }
  return out;
}

// Your own context for the agent: the me/ folder (gitignored, so it never reaches the repo). Every .md file in it is
// read fresh on every call, except files starting with "_" (me/_template.md is the committed starting point for anyone
// who clones the project). A file still identical to the template is skipped, so an unfilled profile adds nothing.
const ME_DIR = path.join(ROOT, 'me');
const ME_TEMPLATE = path.join(ME_DIR, '_template.md');
const ME_CAP = 12000;
function aboutMe() {
  let names;
  try { names = fs.readdirSync(ME_DIR).filter((n) => /\.md$/i.test(n) && !n.startsWith('_')).sort(); } catch { return ''; }
  let template = '';
  try { template = fs.readFileSync(ME_TEMPLATE, 'utf8').trim(); } catch { /* no template: nothing to compare */ }
  const parts = [];
  for (const n of names) {
    let text;
    try { text = fs.readFileSync(path.join(ME_DIR, n), 'utf8').trim(); } catch { continue; }
    if (!text || text === template) continue;
    parts.push(`--- me/${n} ---\n${text}`);
  }
  const all = parts.join('\n\n');
  return all.length > ME_CAP ? `${all.slice(0, ME_CAP)}\n... (the rest of me/ is cut for length)` : all;
}
// the block a mode's system prompt appends: empty when there is no profile yet
function aboutMeBlock() {
  const me = aboutMe();
  if (!me) return '';
  return `

ABOUT THEM (their own notes in the me/ folder, written for you: goals, target companies, where each application
stands, assessment results so far)
Use it when it bears on the answer (what to prioritise, which company's format to practise, a story for "tell me
about yourself"). Don't recite it back to them, and don't bring it up when the question is about something else.
${me}`;
}
// first run: create me/profile.md from the template, so there is a file to fill in
function ensureProfile() {
  try {
    const mine = path.join(ME_DIR, 'profile.md');
    if (fs.existsSync(ME_TEMPLATE) && !fs.existsSync(mine)) {
      fs.copyFileSync(ME_TEMPLATE, mine);
      console.log('Created me/profile.md: fill it in so the Agent knows your goals and applications (it stays out of git).');
    }
  } catch { /* best effort */ }
}

module.exports = {
  agentFolders, aboutMe, aboutMeBlock, ensureProfile,
  TARGETS, TARGET_IDS, CAPS, DIFF, RESULT_WORDS,
  findProblem, answerKey, history, noteOf, codeOf, readRowsSafe, language, progress, planList, targetList, fmtElapsed, transcript, mergeMet, checkList,
  weakProblems, getCatalog,
};
