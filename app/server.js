// Technical Interview Prep Board: local web app for self-paced Big Tech prep.
//
//   node app/server.js            -> http://localhost:4321 (this PC only)
//   node app/server.js --mobile   -> also reachable from your phone on the same Wi-Fi
//   node app/server.js --remote   -> reachable anywhere via a passcode-protected Cloudflare Tunnel
//   PORT=5000 node app/server.js  -> custom port
//
// Reads tracker.csv, progress.json, and all markdown guides LIVE on every request.
// Logging from the app appends to the exact same tracker.csv as tools/log.js.
const http = require('http');
const crypto = require('crypto');
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { ROOT, PROGRESS, readRows, appendRow, today, dayNumber, readConfig, saveConfig } = require('../tools/csv');
const { MISTAKES, isMistake, unknownMistake } = require('../tools/mistakes');
const { analyze } = require('../tools/schedule');
const { parseSolved } = require('./roadmap');
const { getCatalog } = require('./catalog');
const { getTracks } = require('./interview_tracks');
const rounds = require('./rounds_learn');   // Learn pages for the interview-prep items (rounds/*.md)
const notes = require('../tools/notes');
require('./mode_kit').ensureProfile();   // first run: me/profile.md from me/_template.md (your own context, gitignored)
const agent = require('./agent');   // the Agent: chats in several modes (Claude Agent SDK); optional: needs npm install
const oa = require('./oa/sessions');   // the OA simulator (#/oa): platform profiles, tests written by Claude, code runner
const lines = require('./lines/lines');   // the critical-line drill: type the one missing line, it runs against tests

const PORT = Number(process.env.PORT || 4321);
const LAN_MODE = process.argv.includes('--lan') || process.argv.includes('--mobile');
const REMOTE_MODE = process.argv.includes('--remote') || process.argv.includes('--tunnel');
const HOST = process.env.HOST || (LAN_MODE ? '0.0.0.0' : '127.0.0.1');
const REMOTE_TOKEN = REMOTE_MODE ? (process.env.GRIND_KEY || crypto.randomBytes(6).toString('hex')) : null;

function isLocalDirect(req) {
  const host = String(req.headers.host || '').toLowerCase();
  const forwarded = Boolean(req.headers['cf-connecting-ip'] || req.headers['cf-ray'] || req.headers['x-forwarded-for']);
  return !forwarded && (host === `localhost:${PORT}` || host === `127.0.0.1:${PORT}`);
}

function parseCookies(req) {
  const out = {};
  for (const part of String(req.headers.cookie || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

const UNLOCK_HTML = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Unlock Grind Board</title>
<style>body{font-family:system-ui,sans-serif;background:#EEF1F4;color:#172033;display:grid;place-items:center;min-height:100vh;margin:0;padding:16px}
form{background:#FBFCFD;border:1.5px solid #C3CBD6;border-radius:8px;padding:24px;max-width:340px;width:100%}
h1{font-size:18px;margin:0 0 8px}p{font-size:14px;color:#4D5A70;margin:0 0 14px}
input{width:100%;box-sizing:border-box;padding:10px;font-size:16px;border:1.5px solid #172033;border-radius:5px;margin-bottom:10px}
button{width:100%;padding:10px;font-size:15px;font-weight:700;background:#172033;color:#FBFCFD;border:0;border-radius:5px;cursor:pointer}</style>
</head><body><form method="GET" action="/"><h1>Big Tech Prep</h1>
<p>Enter the passcode shown in your PC terminal.</p>
<input name="key" type="password" placeholder="Passcode" autocomplete="off" required autofocus>
<button type="submit">Unlock</button></form></body></html>`;

function startCloudflareTunnel() {
  console.log('Starting Cloudflare Tunnel (waiting for public URL)...');
  const child = spawn('cloudflared', ['tunnel', '--url', `http://127.0.0.1:${PORT}`], {
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  });
  let printed = false;
  const scan = (chunk) => {
    const text = chunk.toString('utf8');
    const m = text.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/i);
    if (m && !printed) {
      printed = true;
      console.log('');
      console.log('============================================================');
      console.log('Open on your phone (works anywhere, even outside home Wi-Fi):');
      console.log(`  ${m[0]}/?key=${REMOTE_TOKEN}`);
      console.log(`  Passcode (if prompted): ${REMOTE_TOKEN}`);
      console.log('============================================================');
      console.log('');
    }
  };
  child.stdout.on('data', scan);
  child.stderr.on('data', scan);
  child.on('error', (err) => {
    if (err.code === 'ENOENT') {
      console.error('cloudflared is not installed. Install it with: winget install Cloudflare.cloudflared');
    } else {
      console.error('Could not start Cloudflare Tunnel:', err.message);
    }
  });
  child.on('exit', (code) => {
    if (!printed && code !== 0 && code !== null) {
      console.error(`cloudflared exited with code ${code}. Check your internet connection.`);
    }
  });
  const cleanup = () => { try { child.kill(); } catch {} };
  process.on('exit', cleanup);
  process.on('SIGINT', () => { cleanup(); process.exit(0); });
  process.on('SIGTERM', () => { cleanup(); process.exit(0); });
}

function lanAddresses() {
  const out = [];
  for (const [name, list] of Object.entries(os.networkInterfaces())) {
    for (const info of list || []) {
      if (info.family !== 'IPv4' || info.internal) continue;
      if (info.address.startsWith('169.254.')) continue;
      out.push({ name, address: info.address });
    }
  }
  const rank = (n) => {
    const s = n.toLowerCase();
    if (/wi-?fi|wlan|en0/.test(s)) return 0;
    if (/ethernet|eth\d/.test(s) && !/vethernet/.test(s)) return 1;
    if (/vethernet|wsl|docker|virtual|vmware|vbox|loopback/.test(s)) return 3;
    return 2;
  };
  return out.sort((a, b) => rank(a.name) - rank(b.name));
}
const DOCS = {
  README: 'README.md',
  INTERVIEW_PREP: 'INTERVIEW_PREP.md',
  PATTERNS: 'PATTERNS.md',
  COMPANY_INTEL: 'COMPANY_INTEL.md',
  INTERVIEW_PLAYBOOK: 'INTERVIEW_PLAYBOOK.md',
  OA_PLATFORMS: 'OA_PLATFORMS.md',
  JS_SURVIVAL_KIT: 'JS_SURVIVAL_KIT.md',
  PYTHON_SURVIVAL_KIT: 'PYTHON_SURVIVAL_KIT.md',
  RESEARCH: 'RESEARCH.md',
  ROADMAP: 'ROADMAP.md',
  P1: 'practicals/p1-dasher-payout/README.md',
  P2: 'practicals/p2-inmemory-db/README.md',
  P3: 'practicals/p3-banking-system/README.md',
  LLD_DRILLS: 'practicals/lld-drills/README.md',
  LLD_SEATS: 'practicals/lld-drills/seat-booking/README.md',
  LLD_LOGGER: 'practicals/lld-drills/logger/README.md',
  LLD_ROOMS: 'practicals/lld-drills/room-dates/README.md',
  LLD_UPDATES: 'practicals/lld-drills/lost-update/README.md',
  LLD_QUEUE: 'practicals/lld-drills/bounded-queue/README.md',
  AI_ROUNDS: 'practicals/ai-rounds/README.md',
  AI_LOST: 'practicals/ai-rounds/lost-and-found/starter/README.md',
  AI_LOST_1: 'practicals/ai-rounds/lost-and-found/tickets/ticket-1.md',
  AI_LOST_2: 'practicals/ai-rounds/lost-and-found/tickets/ticket-2.md',
  AI_LOST_3: 'practicals/ai-rounds/lost-and-found/tickets/ticket-3.md',
  AI_PLANTS: 'practicals/ai-rounds/plant-reminders/starter/README.md',
  AI_PLANTS_1: 'practicals/ai-rounds/plant-reminders/tickets/ticket-1.md',
  AI_PLANTS_2: 'practicals/ai-rounds/plant-reminders/tickets/ticket-2.md',
  AI_PLANTS_3: 'practicals/ai-rounds/plant-reminders/tickets/ticket-3.md',
  AI_HOLDS: 'practicals/ai-rounds/library-holds/starter/README.md',
  AI_HOLDS_1: 'practicals/ai-rounds/library-holds/parts/part-1.md',
  AI_HOLDS_2: 'practicals/ai-rounds/library-holds/parts/part-2.md',
  AI_HOLDS_3: 'practicals/ai-rounds/library-holds/parts/part-3.md',
  AI_HOLDS_4: 'practicals/ai-rounds/library-holds/parts/part-4.md',
  AI_BIKES: 'practicals/ai-rounds/bike-docks/starter/README.md',
  AI_BIKES_1: 'practicals/ai-rounds/bike-docks/parts/part-1.md',
  AI_BIKES_2: 'practicals/ai-rounds/bike-docks/parts/part-2.md',
  AI_BIKES_3: 'practicals/ai-rounds/bike-docks/parts/part-3.md',
  AI_BIKES_4: 'practicals/ai-rounds/bike-docks/parts/part-4.md',
  AI_NOISE: 'practicals/ai-rounds/noise-reports/README.md',
  AI_NOISE_QUESTIONS: 'practicals/ai-rounds/noise-reports/questions.md',
  AI_NOISE_FOLLOW_UPS: 'practicals/ai-rounds/noise-reports/follow-ups.md',
  AI_NOISE_SCORE: 'practicals/ai-rounds/noise-reports/score.md',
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
  const catalog = getCatalog();
  const prepTracks = getTracks();
  return {
    now,
    start,
    day: dayNumber(now),
    language: language === 'py' ? 'py' : 'js',
    catalog: {
      categories: catalog.categories,
      problems: catalog.problems,
      companies: catalog.companies,
      counts: catalog.counts,
    },
    prepTracks,
    learnIds: [...rounds.allPages().keys()],
    solved: parseSolved(ROOT),          // lc -> PATTERNS.md section that holds its worked solution
    rows,
    ...analyze(rows, now),
    progress: readProgress(),
    notes: notes.readAll(),
    patternList: PATTERNS,
    mistakes: MISTAKES,
    docs: Object.keys(DOCS).filter((k) => fs.existsSync(path.join(ROOT, DOCS[k]))),
  };
}

const send = (res, code, body, type = 'application/json; charset=utf-8') => {
  res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
};

// a JSON object body, at most 1 MB. A bad body rejects with { status } so the caller answers 400 / 413, not 500.
const readBody = (req) => new Promise((resolve, reject) => {
  let data = '';
  let over = false;
  req.on('data', (c) => {
    if (over) return;
    data += c;
    if (data.length > 1e6) { over = true; data = ''; reject(Object.assign(new Error('That request is too large.'), { status: 413 })); }
  });
  req.on('end', () => {
    if (over) return;
    let v;
    try { v = JSON.parse(data || '{}'); } catch { return reject(Object.assign(new Error('The request body is not valid JSON.'), { status: 400 })); }
    if (!v || typeof v !== 'object' || Array.isArray(v)) return reject(Object.assign(new Error('The request body must be a JSON object.'), { status: 400 }));
    resolve(v);
  });
  req.on('error', reject);
});

// Writes only come from this app's own page. A web page on another site can send a "simple" cross-site POST (no
// preflight) with a text/plain body; requiring a JSON content type and a same-origin Origin header refuses those, so
// no other site you visit can start chats, change settings or run OA code through this server.
function crossSite(req) {
  const type = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
  if (type !== 'application/json') return true;
  if (req.headers['sec-fetch-site'] === 'cross-site') return true;
  const origin = req.headers.origin;
  if (origin && origin !== 'null') {
    let host = '';
    try { host = new URL(origin).host; } catch { return true; }
    if (host !== req.headers.host) return true;
  }
  return false;
}

function validateLog(b) {
  const errors = [];
  if (!/^\d+$/.test(String(b.lc || ''))) errors.push('Problem number must be a whole number.');
  if (!String(b.name || '').trim()) errors.push('Problem name is required.');
  if (!PATTERNS.includes(b.pattern)) errors.push('Pick a pattern from the list.');
  if (!/^[EMH]$/.test(b.diff || '')) errors.push('Difficulty must be E, M or H.');
  if (!/^\d+$/.test(String(b.minutes ?? '')) || Number(b.minutes) > 600) errors.push('Minutes must be a whole number up to 600.');
  if (!/^[GYR]$/.test(b.result || '')) errors.push('Pick a result: G, Y or R.');
  if (!String(b.insight || '').trim()) errors.push('Write the one-line insight. It is the part you will remember.');
  if (b.mistake != null && b.mistake !== '' && !isMistake(b.mistake)) errors.push(unknownMistake(b.mistake));   // optional
  return errors;
}

// the page files of the OA simulator, the Agent's drawings and the critical-line drill, and the Monaco editor from node_modules (served locally, no CDN)
const STATIC = {
  '/oa.js': path.join(__dirname, 'oa', 'ui.js'), '/oa.css': path.join(__dirname, 'oa', 'ui.css'),
  '/draw-kit.js': path.join(__dirname, 'draw', 'kit.js'), '/draw.js': path.join(__dirname, 'draw', 'ui.js'), '/draw.css': path.join(__dirname, 'draw', 'ui.css'),
  '/lines.js': path.join(__dirname, 'lines', 'ui.js'), '/lines.css': path.join(__dirname, 'lines', 'ui.css'),
};
const MONACO = path.join(ROOT, 'node_modules', 'monaco-editor', 'min');
const TYPES = { '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.ttf': 'font/ttf', '.json': 'application/json', '.map': 'application/json' };
function sendStatic(res, pathname) {
  let file = STATIC[pathname];
  let cache = 'no-store';
  if (!file) {
    file = path.join(MONACO, decodeURIComponent(pathname.slice('/vendor/monaco/'.length)));
    const rel = path.relative(MONACO, file);
    if (rel.startsWith('..') || path.isAbsolute(rel) || !TYPES[path.extname(file)]) return send(res, 404, { error: 'Not found' });
    cache = 'max-age=86400';
  }
  let data;
  try { data = fs.readFileSync(file); } catch { return send(res, 404, { error: 'Not found' }); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)], 'Cache-Control': cache });
  return res.end(data);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || `localhost:${PORT}`}`);
  try {
    if (REMOTE_MODE && !isLocalDirect(req)) {
      const provided = url.searchParams.get('key');
      if (provided && provided === REMOTE_TOKEN) {
        const cleanPath = url.pathname + (url.searchParams.toString() ? '' : '');
        res.writeHead(302, {
          'Set-Cookie': `grind_key=${REMOTE_TOKEN}; Path=/; HttpOnly; SameSite=Lax; Secure`,
          Location: cleanPath || '/',
          'Cache-Control': 'no-store',
        });
        return res.end();
      }
      if (parseCookies(req).grind_key !== REMOTE_TOKEN) {
        if (url.pathname.startsWith('/api/')) {
          return send(res, 401, { error: 'Unauthorized. Open the remote link with ?key=... first.' });
        }
        return send(res, 401, UNLOCK_HTML, 'text/html; charset=utf-8');
      }
    }
    if (req.method === 'POST' && crossSite(req)) return send(res, 403, { error: 'Requests must come from the app itself.' });
    if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/index.html')) {
      return send(res, 200, fs.readFileSync(path.join(__dirname, 'index.html')), 'text/html; charset=utf-8');
    }
    if (req.method === 'GET' && (STATIC[url.pathname] || url.pathname.startsWith('/vendor/monaco/'))) return sendStatic(res, url.pathname);
    if (url.pathname.startsWith('/api/oa/') && (req.method === 'GET' || req.method === 'POST')) {
      const r = await oa.handle(req.method, url.pathname.slice('/api/oa/'.length), url.searchParams, req.method === 'POST' ? await readBody(req) : {});
      return send(res, r.status, r.body);
    }
    if (/^\/api\/lines(\/|$)/.test(url.pathname) && (req.method === 'GET' || req.method === 'POST')) {
      const r = await lines.handle(req.method, url.pathname.slice('/api/lines'.length).replace(/^\//, ''), url.searchParams, req.method === 'POST' ? await readBody(req) : {});
      return send(res, r.status, r.body);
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
        mistake: b.mistake,
      });
      return send(res, 200, state());
    }

    if (req.method === 'POST' && url.pathname === '/api/config') {
      const b = await readBody(req);
      const cfg = readConfig();
      if (b.start) {
        const start = String(b.start);
        const m = start.match(/^(\d{4})-(\d{2})-(\d{2})$/);
        const real = m && new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).getDate() === Number(m[3]);
        if (!real) return send(res, 400, { errors: ['Pick a valid date.'] });
        cfg.start = start;
      }
      if (b.language === 'js' || b.language === 'py') cfg.language = b.language;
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

    // Non-DSA Interview Prep item progress (status, checked takeaways, personal notes)
    if (req.method === 'POST' && url.pathname === '/api/prep') {
      const b = await readBody(req);
      const id = String(b.id || '');
      if (!/^[a-z]{2,4}-\d{2}$/.test(id)) return send(res, 400, { errors: ['Unknown prep item id.'] });
      const p = readProgress();
      if (!p.prep || typeof p.prep !== 'object') p.prep = {};
      const cur = p.prep[id] && typeof p.prep[id] === 'object' ? { ...p.prep[id] } : { status: 'todo', checks: [], notes: '' };
      if (b.status && ['todo', 'in_progress', 'done'].includes(b.status)) cur.status = b.status;
      if (Array.isArray(b.checks)) cur.checks = [...new Set(b.checks.map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n < 30))].sort((a, b2) => a - b2);
      if (typeof b.notes === 'string') {
        if (b.notes.length > 100000) return send(res, 400, { errors: ['Note is too long.'] });
        cur.notes = b.notes;
      }
      cur.updatedAt = today();
      p.prep[id] = cur;
      fs.writeFileSync(PROGRESS, JSON.stringify(p, null, 2));
      return send(res, 200, { id, item: cur, progress: p });
    }

    if (req.method === 'GET' && url.pathname === '/api/learn') {
      const id = String(url.searchParams.get('id') || '');
      const md = /^[a-z]{2,4}-\d{2}$/.test(id) ? rounds.learnPage(id) : '';
      return md ? send(res, 200, { id, md }) : send(res, 404, { error: 'No Learn page for that item yet.' });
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
      const body = await readBody(req);
      if (action === 'turn' && body.stream) {
        // newline-delimited JSON: {"d": moreText} while Claude writes (append them), then {"status", "body"} once saved
        res.writeHead(200, { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' });
        const line = (o) => { if (!res.writableEnded && !res.destroyed) res.write(JSON.stringify(o) + '\n'); };
        let sent = 0;
        const onText = (text) => { if (text.length > sent) { line({ d: text.slice(sent) }); sent = text.length; } };
        let r;
        try { r = await agent.turn(body, onText); } catch (e) { r = { status: 500, body: { error: e.message } }; }
        line({ status: r.status, body: r.body });
        return res.end();
      }
      const r = await handlers[action](body);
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
    if (!res.headersSent) send(res, e && e.status ? e.status : 500, { error: e.message });
    else res.end();
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Big Tech Prep board running at http://localhost:${PORT}`);
  if (REMOTE_MODE) {
    startCloudflareTunnel();
  } else if (HOST === '0.0.0.0' || HOST === '::') {
    const addrs = lanAddresses();
    if (addrs.length) {
      console.log('Open on your phone (same Wi-Fi):');
      for (const a of addrs) {
        console.log(`  http://${a.address}:${PORT}  (${a.name})`);
      }
    } else {
      console.log(`Listening on all interfaces (${HOST}:${PORT}). Use your PC's Wi-Fi IP on your phone.`);
    }
    console.log('Note: Only use mobile/LAN mode on trusted networks (e.g. home Wi-Fi).');
  } else {
    console.log('Local only. Run grind.bat to choose PC-only, same Wi-Fi, or remote access.');
  }
  console.log('Reads catalog, tracker.csv, progress.json, and guides live. Ctrl+C to stop.');
});
