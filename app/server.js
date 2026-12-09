// Grind board: local web app for the 14-day system. No dependencies, except the optional Agent (npm install).
//
//   node app/server.js            -> http://localhost:4321
//   PORT=5000 node app/server.js  -> custom port
//
// Reads ROADMAP.md, the other guides and tracker.csv LIVE on every request, so edits to the
// markdown or logging from the terminal show up on refresh. Logging from the app appends to
// the same tracker.csv as tools/log.js. Journal notes are written to notes/YYYY-MM-DD.md (tools/notes.js).
const http = require('http');
const fs = require('fs');
const path = require('path');
const { ROOT, readRows, appendRow, today, dayNumber, readConfig, saveConfig } = require('../tools/csv');
const { analyze } = require('../tools/schedule');
const { parseRoadmap, parseSolved } = require('./roadmap');
const notes = require('../tools/notes');
const agent = require('./agent');   // the Agent: Understand and Grill chats (Claude Agent SDK); optional: needs npm install

const PORT = Number(process.env.PORT || 4321);
const PROGRESS = path.join(ROOT, 'progress.json');
const DOCS = {
  README: 'README.md', ROADMAP: 'ROADMAP.md', PATTERNS: 'PATTERNS.md', JS_SURVIVAL_KIT: 'JS_SURVIVAL_KIT.md',
  PYTHON_SURVIVAL_KIT: 'PYTHON_SURVIVAL_KIT.md',
  INTERVIEW_PLAYBOOK: 'INTERVIEW_PLAYBOOK.md', COMPANY_INTEL: 'COMPANY_INTEL.md', RESEARCH: 'RESEARCH.md',
  P1: 'practicals/p1-dasher-payout/README.md', P2: 'practicals/p2-inmemory-db/README.md', P3: 'practicals/p3-banking-system/README.md',
};
const PATTERNS = ['hashing', 'two-pointers', 'sliding-window', 'prefix-sum', 'stack', 'binary-search', 'linked-list',
  'tree-dfs', 'tree-bfs', 'bst', 'heap', 'intervals', 'graph-grid', 'graph-bfs', 'topo-sort', 'union-find', 'dijkstra',
  'design', 'simulation', 'trie', 'monotonic-deque', 'line-sweep', 'bits', 'dp-1d', 'dp-2d', 'backtracking', 'greedy', 'string', 'practical'];

const readProgress = () => {
  try { return JSON.parse(fs.readFileSync(PROGRESS, 'utf8')); } catch { return {}; }
};

function state() {
  const now = today();
  const rows = readRows();
  const { start, language } = readConfig();
  return {
    now, start, day: dayNumber(now), language: language === 'py' ? 'py' : 'js',
    ...parseRoadmap(ROOT),
    solved: parseSolved(ROOT),          // lc -> PATTERNS.md section that holds its worked solution
    rows,
    ...analyze(rows, now),
    progress: readProgress(),
    notes: notes.readAll(),
    patternList: PATTERNS,
    docs: Object.keys(DOCS).filter((k) => fs.existsSync(path.join(ROOT, DOCS[k]))),
  };
}

const send = (res, code, body, type = 'application/json; charset=utf-8') => {
  res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
};

const readBody = (req) => new Promise((resolve, reject) => {
  let data = '';
  req.on('data', (c) => { data += c; if (data.length > 1e6) req.destroy(); });
  req.on('end', () => { try { resolve(JSON.parse(data || '{}')); } catch (e) { reject(e); } });
});

function validateLog(b) {
  const errors = [];
  if (!/^\d+$/.test(String(b.lc || ''))) errors.push('Problem number must be a whole number.');
  if (!String(b.name || '').trim()) errors.push('Problem name is required.');
  if (!PATTERNS.includes(b.pattern)) errors.push('Pick a pattern from the list.');
  if (!/^[EMH]$/.test(b.diff || '')) errors.push('Difficulty must be E, M or H.');
  if (!/^\d+$/.test(String(b.minutes ?? '')) || Number(b.minutes) > 600) errors.push('Minutes must be a whole number up to 600.');
  if (!/^[GYR]$/.test(b.result || '')) errors.push('Pick a result: G, Y or R.');
  if (!String(b.insight || '').trim()) errors.push('Write the one-line insight. It is the part you will remember.');
  return errors;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  try {
    if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/index.html')) {
      return send(res, 200, fs.readFileSync(path.join(__dirname, 'index.html')), 'text/html; charset=utf-8');
    }
    if (req.method === 'GET' && url.pathname === '/api/state') return send(res, 200, state());

    if (req.method === 'GET' && url.pathname.startsWith('/api/doc/')) {
      const key = decodeURIComponent(url.pathname.slice('/api/doc/'.length));
      const file = DOCS[key];
      if (!file || !fs.existsSync(path.join(ROOT, file))) return send(res, 404, { error: `No document named ${key}.` });
      return send(res, 200, fs.readFileSync(path.join(ROOT, file), 'utf8'), 'text/markdown; charset=utf-8');
    }

    if (req.method === 'POST' && url.pathname === '/api/log') {
      const b = await readBody(req);
      const errors = validateLog(b);
      if (errors.length) return send(res, 400, { errors });
      const date = today();
      appendRow({
        date, day: dayNumber(date), lc: String(b.lc), name: String(b.name).trim(), pattern: b.pattern,
        diff: b.diff, minutes: String(b.minutes), result: b.result, insight: String(b.insight).trim(),
      });
      return send(res, 200, state());
    }

    if (req.method === 'POST' && url.pathname === '/api/config') {
      // set the start date (Day 1) from the app; the language setting is kept as it is
      const b = await readBody(req);
      const start = String(b.start || '');
      const m = start.match(/^(\d{4})-(\d{2})-(\d{2})$/);
      const real = m && new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).getDate() === Number(m[3]);
      if (!real) return send(res, 400, { errors: ['Pick a valid date.'] });
      const cfg = readConfig();
      cfg.start = start;
      saveConfig(cfg);
      return send(res, 200, state());
    }
    if (req.method === 'POST' && url.pathname === '/api/progress') {
      const b = await readBody(req);
      if (!/^d\d+-[a-z0-9]+$/.test(String(b.id || ''))) return send(res, 400, { errors: ['Unknown task id.'] });
      const p = readProgress();
      if (b.done) p[b.id] = today(); else delete p[b.id];
      fs.writeFileSync(PROGRESS, JSON.stringify(p, null, 2));
      return send(res, 200, state());
    }

    if (req.method === 'GET' && url.pathname === '/api/agent/status') {
      return send(res, 200, await agent.status(url.searchParams.has('fresh')));
    }
    if (req.method === 'POST' && url.pathname === '/api/agent/login') return send(res, 200, agent.openLoginTerminal());
    if (req.method === 'GET' && url.pathname === '/api/agent/chats') {
      const r = agent.list();
      return send(res, r.status, r.body);
    }
    if (req.method === 'GET' && url.pathname === '/api/agent/chat') {
      const r = agent.get(url.searchParams.get('id'));
      return send(res, r.status, r.body);
    }
    if (req.method === 'POST' && url.pathname.startsWith('/api/agent/')) {
      const action = url.pathname.slice('/api/agent/'.length);
      const handlers = { start: agent.start, turn: agent.turn, delete: agent.remove, import: agent.importLegacy };
      if (!handlers[action]) return send(res, 404, { error: 'Not found' });
      const r = await handlers[action](await readBody(req));
      return send(res, r.status, r.body);
    }
    if (req.method === 'POST' && url.pathname === '/api/notes') {
      const b = await readBody(req);
      const date = String(b.date || today()), key = String(b.key || '');
      if (!notes.DATE_RE.test(date)) return send(res, 400, { errors: ['Date must look like 2026-12-03.'] });
      if (!notes.KEY_RE.test(key)) return send(res, 400, { errors: ['Unknown notes section.'] });
      if (String(b.text ?? '').length > 200000) return send(res, 400, { errors: ['That note is too long to save in one section.'] });
      const sections = notes.writeSection(date, key, b.title, b.text);
      return send(res, 200, { date, sections });
    }

    send(res, 404, { error: 'Not found' });
  } catch (e) {
    send(res, 500, { error: e.message });
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Grind board running at http://localhost:${PORT}`);
  console.log('Reads ROADMAP.md and tracker.csv live. Ctrl+C to stop.');
});
