// Parses ROADMAP.md into structured days/items, so the markdown stays the single source of truth.
const fs = require('fs');
const path = require('path');

const LC_RE = /\[(\d+)\.\s+([^\]]+)\]\(https:\/\/leetcode\.com\/problems\/([^/)]+)\/?\)(?:\s*\((E|M|H)\b[^)]*\))?/g;
const DAY_RE = /^###\s+Day\s+(\d+)\s*\(([^)]*)\):\s*(.+)$/;
const PHASE_RE = /^##\s+(Phase.+)$/;

// Default pattern per day (prefills the log form; the user can change it).
const DAY_PATTERN = {
  0: 'hashing', 1: 'hashing', 2: 'two-pointers', 3: 'sliding-window', 4: 'stack', 5: 'linked-list',
  6: 'tree-dfs', 7: 'tree-bfs', 8: 'heap', 9: 'graph-grid', 10: 'topo-sort', 11: 'design', 12: 'dp-1d',
};

// Stable id from the task text, so editing other lines of ROADMAP.md doesn't move your checkmarks.
// Leave /s+/g as it is, although /\s+/g was meant: these ids are the keys of ticked tasks in progress.json, so another
// result here would lose the ticks that are already saved.
function taskId(dayNum, text) {
  let h = 5381;
  const norm = text.replace(/s+/g, ' ').trim().slice(0, 80);
  for (let i = 0; i < norm.length; i++) h = ((h * 33) ^ norm.charCodeAt(i)) >>> 0;
  return 'd' + dayNum + '-' + h.toString(36);
}

function extractProblems(line) {
  const out = [];
  for (const m of line.matchAll(LC_RE)) {
    out.push({ lc: m[1], title: m[2].trim(), slug: m[3], diff: m[4] || null });
  }
  return out;
}

const companiesIn = (text) => [...text.matchAll(/\*\*([^*]+)\*\*/g)]
  .flatMap((m) => m[1].split(/,\s*|\s+and\s+/))
  .map((s) => s.trim())
  .filter((s) => /^[A-Z][A-Za-z]+$/.test(s) && !/^(MOCK|FULL|MINI|Core|Stretch|Why|Bold|OA|Practical|SetAll|Do)$/i.test(s));

function parseRoadmap(root) {
  const md = fs.readFileSync(path.join(root, 'ROADMAP.md'), 'utf8');
  const lines = md.split(/\r?\n/);
  const days = [];
  const phases = [];
  let phase = null, day = null, section = 'core';
  let para = null; // which paragraph wrapped lines belong to: { key: 'why' } or { key: <notes index> }

  for (const raw of lines) {
    const line = raw.replace(/\s+$/, '');
    const trimmed = line.trim();
    if (!trimmed || trimmed === '---') { para = null; continue; }

    const ph = line.match(PHASE_RE);
    if (ph) { phase = { title: ph[1], intro: '' }; phases.push(phase); day = null; para = null; continue; }
    if (/^##\s+/.test(line)) { phase = null; day = null; para = null; continue; } // left the days area

    const d = line.match(DAY_RE);
    if (d) {
      const n = Number(d[1]);
      day = { day: n, date: d[2], title: d[3].trim(), phase: phase ? phase.title : null, pattern: DAY_PATTERN[n] || '', learn: '', why: '', items: [], notes: [] };
      days.push(day); section = 'core'; para = null;
      continue;
    }

    const isBullet = /^- /.test(trimmed);
    const indented = /^\s+/.test(line);

    // paragraph text (not a bullet, not indented)
    if (!isBullet && !indented) {
      if (!day) { if (phase) phase.intro += (phase.intro ? ' ' : '') + trimmed; continue; }
      if (/^Learn:/.test(trimmed)) { day.learn = trimmed.replace(/^Learn:\s*/, ''); para = null; continue; }
      if (para) {
        if (para.key === 'why') day.why += ' ' + trimmed;
        else day.notes[para.key] += ' ' + trimmed;
        continue;
      }
      if (/^\*\*Why/.test(trimmed)) { day.why = trimmed; para = { key: 'why' }; continue; }
      day.notes.push(trimmed); para = { key: day.notes.length - 1 };
      continue;
    }
    para = null;
    if (!day) continue;

    // wrapped continuation of the previous bullet (indented, not a new bullet)
    if (indented && !isBullet && day.items.length) {
      const last = day.items[day.items.length - 1];
      if (last.kind === 'task') {
        last.text += ' ' + trimmed;
        for (const p of extractProblems(trimmed)) last.problems.push(p);
      } else {
        last.note = (last.note + ' ' + trimmed).trim();
      }
      continue;
    }
    if (/^- Core\s*$/.test(trimmed)) { section = 'core'; continue; }
    if (/^- Stretch\s*$/.test(trimmed)) { section = 'stretch'; continue; }

    const inlineStretch = trimmed.match(/^- Stretch:\s*(.+)$/);
    if (inlineStretch) {
      for (const p of extractProblems(inlineStretch[1])) {
        day.items.push({ kind: 'problem', section: 'stretch', ...p, companies: [], note: '' });
      }
      continue;
    }

    const box = trimmed.match(/^- \[[ xX]\]\s+(.+)$/);
    if (box) {
      const text = box[1];
      const probs = extractProblems(text);
      if (probs.length > 1 && /^Core:/.test(text)) {
        // "Core: [1. Two Sum](...), [217. ...](...)" -> one problem item each
        for (const p of probs) day.items.push({ kind: 'problem', section: 'core', ...p, companies: [], note: '' });
      } else if (probs.length === 1) {
        const note = text.replace(LC_RE, '').replace(/^\s*[-,]\s*/, '').trim();
        day.items.push({ kind: 'problem', section, ...probs[0], companies: companiesIn(text), note });
      } else {
        // a task (setup, mock, practical...), may mention several problems
        day.items.push({ kind: 'task', section: /MOCK/.test(text) ? 'mock' : section, id: taskId(day.day, text), text, problems: probs });
      }
      continue;
    }
    // other bullets inside a day (talk-aloud reps etc.)
    day.notes.push(trimmed.replace(/^- /, ''));
  }
  // a line that lists several problems carries no (E)/(M)/(H): take the difficulty from PATTERNS.md
  let diffs = null;
  for (const d of days) {
    for (const it of d.items) {
      if (it.kind !== 'problem' || it.diff) continue;
      if (!diffs) diffs = difficultiesFromPatterns(root);
      if (diffs[it.lc]) it.diff = diffs[it.lc];
    }
  }
  return { days, phases };
}

// Which problems have a worked solution in PATTERNS.md (<details id="lc-N">), and the pattern section each sits in.
// Returns { "1": "1. Hashing / frequency map", ... }. The app turns the section title into its heading anchor.
function parseSolved(root) {
  let md = '';
  try { md = fs.readFileSync(path.join(root, 'PATTERNS.md'), 'utf8'); } catch { return {}; }
  const solved = {};
  let section = '';
  for (const line of md.split(/\r?\n/)) {
    const h = line.match(/^##\s+(\d+\..+)$/);
    if (h) { section = h[1].trim(); continue; }
    const d = line.match(/^<details id="lc-(\d+)">/);
    if (d && !solved[d[1]]) solved[d[1]] = section;
  }
  return solved;
}

// lc -> 'E' | 'M' | 'H', from each worked solution's header: <summary><b>1. Two Sum</b> (Easy)</summary>
function difficultiesFromPatterns(root) {
  let md = '';
  try { md = fs.readFileSync(path.join(root, 'PATTERNS.md'), 'utf8'); } catch { return {}; }
  const out = {};
  const re = /<details id="lc-(\d+)">\s*<summary>.*?\((Easy|Medium|Hard)\b/g;
  let m = re.exec(md);
  while (m) {
    if (!out[m[1]]) out[m[1]] = m[2][0];
    m = re.exec(md);
  }
  return out;
}

module.exports = { parseRoadmap, extractProblems, parseSolved };
