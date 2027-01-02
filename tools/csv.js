// Minimal CSV read/write shared by the tools (handles quotes and commas in fields).
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
// GRIND_DATA (used by the tests) keeps these personal files in one other folder, so your own are never touched.
const DATA = process.env.GRIND_DATA ? path.resolve(process.env.GRIND_DATA) : '';
if (DATA) fs.mkdirSync(DATA, { recursive: true });
const TRACKER = path.join(DATA || ROOT, 'tracker.csv');
const CONFIG = DATA ? path.join(DATA, 'config.json') : path.join(ROOT, 'tools', 'config.json');
const PROGRESS = path.join(DATA || ROOT, 'progress.json');
const NOTES_DIR = path.join(DATA || ROOT, 'notes');
const HEADER = ['date', 'day', 'lc', 'name', 'pattern', 'diff', 'minutes', 'result', 'insight', 'mistake'];
const OLD_HEADER = HEADER.slice(0, -1).join(',');   // trackers written before the mistake column

// Whole-file parser: a quoted field may contain commas, "" and NEWLINES (e.g. code pasted into an insight),
// so records can't be found by splitting on line breaks.
function parseCsv(text) {
  const records = [];
  let rec = [], cur = '', inQ = false;
  const endRecord = () => { rec.push(cur); if (rec.some((f) => f.trim())) records.push(rec); rec = []; cur = ''; };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQ) {
      if (c === '"' && text[i + 1] === '"') { cur += '"'; i++; }
      else if (c === '"') inQ = false;
      else cur += c;
    } else if (c === '"') inQ = true;
    else if (c === ',') { rec.push(cur); cur = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; endRecord(); }
    else cur += c;
  }
  if (cur || rec.length) endRecord();
  return records;
}

const esc = (v) => {
  const s = String(v ?? '');
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};

function readRows() {
  if (!fs.existsSync(TRACKER)) return [];
  const [header = [], ...records] = parseCsv(fs.readFileSync(TRACKER, 'utf8'));
  const ownColumn = header.length >= HEADER.length && header[HEADER.length - 1].trim() !== 'mistake';   // a 10th column you added yourself
  return records.map((f) => {
    const row = {};
    HEADER.forEach((h, i) => (row[h] = (f[i] ?? '').trim()));
    if (ownColumn) row.mistake = '';
    return row;
  });
}

// Name the new column in an old tracker. Only that exact first line is replaced and every other byte is kept; the new
// file is written beside it, flushed to disk and renamed over it, so a crash can't leave half a tracker. A linked
// tracker is followed first, so the rename replaces the real file and not the link.
function upgradeHeader() {
  const data = fs.readFileSync(TRACKER);
  const newline = data.indexOf('\n');
  let end = newline === -1 ? data.length : newline;
  if (data[end - 1] === 13) end--;   // CRLF
  if (data.subarray(0, end).toString('utf8') !== OLD_HEADER) return;
  const target = fs.realpathSync(TRACKER);
  const temp = target + '.tmp';
  const fd = fs.openSync(temp, 'w');
  try {
    fs.writeFileSync(fd, Buffer.concat([Buffer.from(HEADER.join(',')), data.subarray(end)]));
    fs.fsyncSync(fd);
  } finally { fs.closeSync(fd); }
  fs.renameSync(temp, target);
}

function appendRow(row) {
  if (!fs.existsSync(TRACKER)) fs.writeFileSync(TRACKER, HEADER.join(',') + '\n');
  else upgradeHeader();
  const text = fs.readFileSync(TRACKER, 'utf8');
  const gap = text && !text.endsWith('\n') ? '\n' : '';   // edited by hand: don't glue the row onto the last line
  const saved = { ...row, mistake: row.result === 'G' ? '' : row.mistake };   // a green attempt has nothing to explain
  fs.appendFileSync(TRACKER, gap + HEADER.map((h) => esc(saved[h])).join(',') + '\n');
}

// Local date as YYYY-MM-DD (not UTC, so late-night sessions log to the right day)
function today() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function addDays(ymd, n) {
  const [y, m, d] = ymd.split('-').map(Number);
  const dt = new Date(y, m - 1, d + n);
  const p = (x) => String(x).padStart(2, '0');
  return `${dt.getFullYear()}-${p(dt.getMonth() + 1)}-${p(dt.getDate())}`;
}

function daysBetween(a, b) {
  const [y1, m1, d1] = a.split('-').map(Number);
  const [y2, m2, d2] = b.split('-').map(Number);
  return Math.round((new Date(y2, m2 - 1, d2) - new Date(y1, m1 - 1, d1)) / 86400000);
}

// tools/config.json is personal (your start date and language), so it is not in git.
// The first time anything runs without it, create it: today is Day 0 (setup), tomorrow is Day 1.
function readConfig() {
  if (!fs.existsSync(CONFIG)) {
    const fresh = { start: addDays(today(), 1), language: 'js' };
    fs.writeFileSync(CONFIG, JSON.stringify(fresh, null, 2) + '\n');
    console.log(`Created ${DATA ? CONFIG : 'tools/config.json'}: Day 1 is ${fresh.start}. Edit it to change your start date or language.`);
  }
  return JSON.parse(fs.readFileSync(CONFIG, 'utf8'));
}

function saveConfig(cfg) {
  fs.writeFileSync(CONFIG, JSON.stringify(cfg, null, 2) + '\n');
}

function dayNumber(ymd) {
  const { start } = readConfig();
  return daysBetween(start, ymd) + 1;
}

module.exports = { ROOT, TRACKER, CONFIG, PROGRESS, NOTES_DIR, readRows, appendRow, today, addDays, daysBetween, dayNumber, readConfig, saveConfig };
