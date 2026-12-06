// Daily learning journal: one markdown file per day in notes/YYYY-MM-DD.md.
//
// Each file holds a "What I learned today" section plus one section per problem you took notes on.
// Sections are delimited by <!-- section: KEY --> comments so the app can update one section without
// touching the rest. You can edit the files by hand in VS Code: keep the comment lines and it all
// round-trips. A file with no section comments at all is read as one block of day notes.
const fs = require('fs');
const path = require('path');
const { ROOT, dayNumber } = require('./csv');

const DIR = path.join(ROOT, 'notes');
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const KEY_RE = /^(day|lc-\d+)$/;
const MARK_RE = /^<!--\s*section:\s*(\S+)\s*-->\s*$/;
const DAY_TITLE = 'What I learned today';

const fileFor = (date) => path.join(DIR, `${date}.md`);

function parse(src) {
  const lines = src.replace(/\r/g, '').split('\n');
  const sections = [];
  let cur = null;
  for (const line of lines) {
    const m = line.match(MARK_RE);
    if (m) { cur = { key: m[1], title: null, lines: [] }; sections.push(cur); continue; }
    if (!cur) continue;                                        // preamble: the "# Day N" header and the hint
    if (cur.title === null && !cur.lines.some((l) => l.trim())) {
      const h = line.match(/^##\s+(.*)$/);
      if (h) { cur.title = h[1].trim(); continue; }
    }
    cur.lines.push(line);
  }
  if (!sections.length) {                                      // hand-written file without markers
    const first = lines.findIndex((l) => l.trim());
    const body = (first >= 0 && /^#\s/.test(lines[first]) ? lines.slice(first + 1) : lines).join('\n').trim();
    return body ? [{ key: 'day', title: DAY_TITLE, text: body }] : [];
  }
  return sections.map((s) => ({ key: s.key, title: s.title || (s.key === 'day' ? DAY_TITLE : s.key), text: s.lines.join('\n').trim() }));
}

function render(date, sections) {
  let n = null;
  try { n = dayNumber(date); } catch { /* config missing */ }
  const out = [`# ${n !== null ? `Day ${n} · ` : ''}${date}`, '',
    '<!-- Written by the Grind board. Edit freely, but keep the "section" comment lines. -->', ''];
  const ordered = [...sections.filter((s) => s.key === 'day'), ...sections.filter((s) => s.key !== 'day')];
  for (const s of ordered) out.push(`<!-- section: ${s.key} -->`, `## ${s.title}`, '', s.text, '');
  return out.join('\n');
}

function readDay(date) {
  const f = fileFor(date);
  return fs.existsSync(f) ? parse(fs.readFileSync(f, 'utf8')) : [];
}

// Create, replace or (with empty text) remove one section. Re-reads the file first, so edits made
// in another editor to OTHER sections are kept.
function writeSection(date, key, title, text) {
  if (!DATE_RE.test(date)) throw new Error('Bad date.');
  if (!KEY_RE.test(key)) throw new Error('Bad section key.');
  const clean = String(text ?? '').replace(/\r/g, '').trim();
  const sections = readDay(date);
  const i = sections.findIndex((s) => s.key === key);
  const t = key === 'day' ? DAY_TITLE : String(title || key).replace(/\s+/g, ' ').trim().slice(0, 200);
  if (!clean) { if (i >= 0) sections.splice(i, 1); }
  else if (i >= 0) sections[i] = { key, title: t, text: clean };
  else sections.push({ key, title: t, text: clean });
  const f = fileFor(date);
  if (!sections.length) { if (fs.existsSync(f)) fs.unlinkSync(f); return sections; }
  fs.mkdirSync(DIR, { recursive: true });
  fs.writeFileSync(f, render(date, sections));
  return sections;
}

// Every day that has a notes file, newest first.
function readAll() {
  if (!fs.existsSync(DIR)) return [];
  return fs.readdirSync(DIR)
    .filter((f) => DATE_RE.test(f.replace(/\.md$/, '')) && f.endsWith('.md'))
    .map((f) => f.replace(/\.md$/, ''))
    .sort().reverse()
    .map((date) => ({ date, sections: readDay(date) }))
    .filter((d) => d.sections.length);
}

module.exports = { DIR, DATE_RE, KEY_RE, DAY_TITLE, parse, render, readDay, writeSection, readAll };
