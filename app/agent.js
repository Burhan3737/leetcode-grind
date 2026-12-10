// The Agent: chats with Claude about interview prep, in several modes (see app/modes.js).
//
// Runs on the Claude Agent SDK (npm install). It signs in the same way Claude Code does: with your
// Claude login (npm run login) or an ANTHROPIC_API_KEY environment variable. Nothing about your
// account is stored in this folder, and the SDK saves nothing to disk (persistSession: false).
// Every chat is saved here, in chats/ (one markdown file each), which stays out of git.
//
//   node app/agent.js login    -> sign in to Claude (opens your browser)
//   node app/agent.js status   -> show whether you are signed in
const fs = require('fs');
const path = require('path');
const { spawn, execFile } = require('child_process');
const { ROOT } = require('../tools/csv');
const { MODES, TARGETS, TARGET_IDS, CAPS, DIFF, findProblem } = require('./modes');

// ---------------------------------------------------------------- the SDK and its Claude executable
let sdkPromise = null;
function loadSdk() {
  if (!sdkPromise) {
    sdkPromise = import('@anthropic-ai/claude-agent-sdk').catch(() => null);   // ESM-only package
  }
  return sdkPromise;
}

// The SDK ships its own Claude Code executable in a per-platform package. Use it for sign-in too,
// so a new user does not need Claude Code installed separately.
function claudeExe() {
  const name = process.platform === 'win32' ? 'claude.exe' : 'claude';
  const candidates = [
    `@anthropic-ai/claude-agent-sdk-${process.platform}-${process.arch}`,
    `@anthropic-ai/claude-agent-sdk-${process.platform}-${process.arch}-musl`,
  ];
  for (const pkg of candidates) {
    try {
      const dir = path.dirname(require.resolve(pkg + '/package.json', { paths: [ROOT] }));
      const exe = path.join(dir, name);
      if (fs.existsSync(exe)) return exe;
    } catch { /* not installed for this platform */ }
  }
  return null;
}

// (the package's "exports" hide package.json from require.resolve, so look for the folder)
function sdkInstalled() {
  return fs.existsSync(path.join(ROOT, 'node_modules', '@anthropic-ai', 'claude-agent-sdk', 'package.json'));
}

// ---------------------------------------------------------------- sign-in status
let statusCache = null;   // { at, value }
function authStatus(fresh) {
  if (!fresh && statusCache && Date.now() - statusCache.at < 60000) return Promise.resolve(statusCache.value);
  return new Promise((resolve) => {
    const done = (value) => {
      statusCache = { at: Date.now(), value };
      resolve(value);
    };
    if (!sdkInstalled()) return done({ sdk: false, signedIn: false, method: 'none' });
    if (process.env.ANTHROPIC_API_KEY) return done({ sdk: true, signedIn: true, method: 'API key (ANTHROPIC_API_KEY)' });
    const exe = claudeExe();
    if (!exe) return done({ sdk: true, signedIn: false, method: 'none', error: 'Could not find the Claude executable that comes with the SDK. Run npm install again.' });
    execFile(exe, ['auth', 'status', '--json'], { timeout: 30000, windowsHide: true }, (err, stdout) => {
      let s = null;
      try { s = JSON.parse(stdout); } catch { /* not JSON */ }
      if (!s) return done({ sdk: true, signedIn: false, method: 'none', error: err ? err.message : 'Could not read the sign-in status.' });
      // only these two fields leave this function: never the email, organisation or plan
      let method = 'none';
      if (s.loggedIn) method = s.authMethod === 'claude.ai' ? 'Claude account' : String(s.authMethod || 'signed in');
      done({ sdk: true, signedIn: !!s.loggedIn, method });
    });
  });
}

// what the page needs to draw the Agent: sign-in state, the checklist and the modes
async function status(fresh) {
  const modes = [];
  for (const m of Object.values(MODES)) modes.push({ id: m.id, label: m.label, speaker: m.speaker, needsProblem: m.needsProblem, timed: m.timed });
  return { ...(await authStatus(fresh)), targets: TARGETS, modes };
}

// ---------------------------------------------------------------- sign-in: open a terminal that runs "claude auth login"
function openLoginTerminal() {
  const exe = claudeExe();
  if (!exe) return { opened: false };
  statusCache = null;
  try {
    if (process.platform === 'win32') {
      // a new console window; it stays open so you can read what happened
      spawn('cmd.exe', ['/c', 'start', '"Sign in to Claude"', 'cmd', '/k', `"${exe}" auth login`], { detached: true, stdio: 'ignore', windowsVerbatimArguments: true }).unref();
      return { opened: true };
    }
    if (process.platform === 'darwin') {
      const cmd = `'${exe.replace(/'/g, "'\\''")}' auth login`;
      spawn('osascript', ['-e', `tell application "Terminal" to do script "${cmd.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`, '-e', 'tell application "Terminal" to activate'], { detached: true, stdio: 'ignore' }).unref();
      return { opened: true };
    }
  } catch { /* fall through to the manual command */ }
  return { opened: false };   // Linux and anything else: the page shows "npm run login"
}

// ---------------------------------------------------------------- one answer from Claude
// -> { out } | { authFailed } | { needInstall } | { error }
async function ask(mode, chat, event) {
  const sdk = await loadSdk();
  if (!sdk) return { needInstall: true };
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 180000);
  const options = {
    systemPrompt: mode.system(chat),
    tools: [],                 // talk only: no files, no shell, no web
    settingSources: [],        // ignore any CLAUDE.md / settings on this machine
    persistSession: false,     // nothing written to ~/.claude/projects
    maxTurns: 3,               // the structured answer takes one extra internal turn
    outputFormat: { type: 'json_schema', schema: mode.schema(chat) },
    abortController: abort,
  };
  const exe = claudeExe();
  if (exe) options.pathToClaudeCodeExecutable = exe;
  let model = '';
  try {
    const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'config.json'), 'utf8'));
    model = cfg.agentModel || cfg.grillModel || '';
  } catch { /* default model */ }
  if (model) options.model = model;

  let out = null;
  let authFailed = false;
  let errorText = '';
  try {
    for await (const m of sdk.query({ prompt: mode.turn(chat, event, elapsedSec(chat)), options })) {
      if (m.type === 'assistant' && m.error) {
        if (m.error === 'authentication_failed' || m.error === 'oauth_org_not_allowed') authFailed = true;
        errorText = m.error;
      }
      if (m.type === 'result') {
        if (m.subtype === 'success' && m.structured_output) out = m.structured_output;
        else if (!errorText) errorText = m.subtype;
      }
    }
  } catch (e) {
    errorText = abort.signal.aborted ? 'It took too long to answer.' : String(e && e.message ? e.message : e);
    if (/log ?in|logged in|authenticat|api key/i.test(errorText)) authFailed = true;
  } finally {
    clearTimeout(timer);
  }
  if (authFailed) {
    statusCache = null;
    return { authFailed: true };
  }
  if (!out) return { error: errorText || 'no response' };
  return { out };
}

// ---------------------------------------------------------------- chats: one markdown file each, in chats/
// chats/2026-12-06_14-30-05_grill_two-sum.md
// The first line is an HTML comment holding the chat as JSON (that is what the app reads).
// Everything under it is the transcript, rewritten on every save, for you to read in any editor.
const CHAT_DIR = path.join(ROOT, 'chats');
const ID_RE = /^\d{4}-\d{2}-\d{2}_\d{2}-\d{2}-\d{2}_(understand|grill)_[a-z0-9-]{1,80}$/;
const HEAD = '<!-- agent-chat ';
const RESULT = { G: 'Target hit', Y: 'Target missed', R: 'Gave up' };

function pad(n, w) { return String(n).padStart(w, '0'); }
function stamp(ms) {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1, 2)}-${pad(d.getDate(), 2)}_${pad(d.getHours(), 2)}-${pad(d.getMinutes(), 2)}-${pad(d.getSeconds(), 2)}`;
}
function fileOf(id) { return path.join(CHAT_DIR, id + '.md'); }
function newId(ms, mode, slug) {
  const base = `${stamp(ms)}_${mode}_${slug || 'chat'}`;
  let id = base;
  for (let n = 2; fs.existsSync(fileOf(id)); n++) id = `${base}-${n}`;
  return id;
}

function elapsedSec(c) {
  const end = c.endedAt ? c.endedAt : Date.now();
  return Math.max(0, Math.floor((end - c.startedAt) / 1000));
}
function resultOf(c) {   // G: target hit, Y: understood but slow or hinted, R: gave up
  if (c.gaveUp) return 'R';
  const total = (CAPS[c.diff] || CAPS.M)[1];
  if (c.hints === 0 && elapsedSec(c) <= total * 60) return 'G';
  return 'Y';
}
function clock(sec) { return `${Math.floor(sec / 60)}:${pad(sec % 60, 2)}`; }
function fence(text) {   // a code fence longer than any run of backticks inside the text
  let longest = 0;
  let run = 0;
  for (const ch of text) {
    if (ch === '`') {
      run += 1;
      if (run > longest) longest = run;
    } else {
      run = 0;
    }
  }
  return '`'.repeat(Math.max(3, longest + 1));
}

function render(c) {
  const mode = MODES[c.mode];
  const json = JSON.stringify(c).split('-->').join('--\\u003e');   // keep the comment closed
  const when = new Date(c.startedAt).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
  const facts = [`${mode.label} mode`, `started ${when}`];
  if (c.lc) facts.push(`LeetCode ${c.lc}. ${c.name} (${DIFF[c.diff] || c.diff})`);
  if (c.mode === 'grill') {
    let result = c.done ? RESULT[c.result] : 'in progress';
    if (c.abandoned) result = 'abandoned';
    facts.push(result, `${clock(elapsedSec(c))}`, `hints ${c.hints}`);
  }
  if (c.lc) facts.push(`checkpoints ${c.met.length} of ${TARGETS.length}${c.met.length ? ': ' + c.met.join(', ') : ''}`);
  const lines = [HEAD + json + ' -->', `# ${c.title}`, '', facts.join(' · ')];
  if (c.insight) lines.push('', `**Key insight:** ${c.insight}`);
  lines.push('', '---');
  for (const m of c.messages) {
    if (m.role === 'agent') {
      lines.push('', `**${mode.speaker}**`, '', m.text);
    } else {
      const f = fence(m.text);
      lines.push('', '**You**', '', f + 'text', m.text, f);
    }
  }
  lines.push('');
  return lines.join('\n');
}

function parse(text) {
  if (!text.startsWith(HEAD)) return null;
  const end = text.indexOf(' -->');
  try { return JSON.parse(text.slice(HEAD.length, end)); } catch { return null; }
}

function save(c) {
  c.updatedAt = Date.now();
  fs.mkdirSync(CHAT_DIR, { recursive: true });
  fs.writeFileSync(fileOf(c.id), render(c));
}
function read(id) {
  if (!ID_RE.test(String(id))) return null;
  try { return parse(fs.readFileSync(fileOf(id), 'utf8')); } catch { return null; }
}
function summary(c) {
  return {
    id: c.id, mode: c.mode, title: c.title, lc: c.lc, name: c.name, diff: c.diff,
    startedAt: c.startedAt, updatedAt: c.updatedAt || c.startedAt,
    done: !!c.done, abandoned: !!c.abandoned, result: c.done ? c.result : '',
    met: c.met.length, hints: c.hints, sec: elapsedSec(c), messages: c.messages.length,
  };
}
// every chat, most recently active first
function all() {
  let names = [];
  try { names = fs.readdirSync(CHAT_DIR); } catch { return []; }
  const out = [];
  for (const n of names) {
    if (!n.endsWith('.md')) continue;
    const c = read(n.slice(0, -3));
    if (c && MODES[c.mode]) out.push(c);
  }
  out.sort((a, b) => (b.updatedAt || b.startedAt) - (a.updatedAt || a.startedAt));
  return out;
}

function blank(mode, p, now) {
  return {
    v: 1, id: newId(now, mode.id, p ? p.slug : ''), mode: mode.id,
    title: p ? `${p.lc}. ${p.name}` : 'New chat', titleSet: !!p,
    lc: p ? p.lc : '', name: p ? p.name : '', diff: p ? p.diff : '', slug: p ? p.slug : '', pattern: p ? p.pattern : '',
    startedAt: now, updatedAt: now, endedAt: 0,
    messages: [], met: [], hints: 0, done: false, gaveUp: false, abandoned: false, insight: '', result: '', pending: '',
  };
}

// ---------------------------------------------------------------- the API the page calls
const bad = (status, error, chat) => ({ status, body: chat ? { error, chat } : { error } });

function list() {
  const out = [];
  for (const c of all()) out.push(summary(c));
  return { status: 200, body: { chats: out } };
}

function get(id) {
  const c = read(id);
  return c ? { status: 200, body: { chat: c } } : bad(404, 'That chat was not found.');
}

// body: { mode, lc?, pattern?, text? }. Creates the chat; the page then asks for the first reply (event "continue").
function start(body) {
  const mode = MODES[body.mode];
  if (!mode) return bad(400, 'Pick a mode.');
  let p = null;
  if (body.lc) {
    p = findProblem(body.lc);
    if (!p) return bad(400, `Problem ${body.lc} is not in the problem catalog.`);
    if (body.pattern) p.pattern = String(body.pattern);
  }
  if (mode.needsProblem && !p) return bad(400, `${mode.label} needs a problem. Pick one.`);
  const text = String(body.text || '').trim();
  if (!p && !text) return bad(400, 'Ask something first.');
  const now = Date.now();
  if (mode.id === 'grill') {
    // a new grill on a problem stops the clock on any grill of it you left unfinished (it stays saved, marked abandoned)
    for (const old of all()) {
      if (old.mode !== 'grill' || old.lc !== p.lc || old.done || old.endedAt) continue;
      old.endedAt = now;
      old.abandoned = true;
      old.pending = '';
      save(old);
    }
  }
  const c = blank(mode, p, now);
  if (text && mode.id !== 'grill') {
    c.messages.push({ role: 'you', text: text.slice(0, 50000) });
    if (!p) c.title = text.split('\n')[0].slice(0, 60);
    c.pending = 'message';
  } else {
    c.pending = 'start';
  }
  save(c);
  return { status: 200, body: { chat: c } };
}

// body: { id, event: message | hint | give_up | continue, text? }
async function turn(body) {
  const c = read(body.id);
  if (!c) return bad(404, 'That chat was not found.');
  const mode = MODES[c.mode];
  let event = ['message', 'hint', 'give_up', 'continue', 'retry'].includes(body.event) ? body.event : 'message';
  if (c.done || c.abandoned) return bad(400, 'This grill is finished. Start a new one.', c);
  if ((event === 'hint' || event === 'give_up') && mode.id !== 'grill') event = 'message';
  if (event === 'continue' || event === 'retry') {
    event = c.pending || 'message';            // ask again for the reply that is owed; the transcript already has your part
  } else if (event === 'message') {
    const text = String(body.text || '').trim();
    if (!text) return bad(400, 'Write something first.', c);
    c.messages.push({ role: 'you', text: text.slice(0, 50000) });
  } else if (event === 'hint') {
    c.messages.push({ role: 'you', text: '(asks for a hint)' });
  } else if (event === 'give_up') {
    c.messages.push({ role: 'you', text: '(gives up)' });
  }
  c.pending = event;
  save(c);                                     // your part is on disk before the reply comes

  const r = await ask(mode, c, event);
  if (!fs.existsSync(fileOf(c.id))) return bad(410, 'That chat was deleted.');
  if (r.needInstall) return { status: 503, body: { needInstall: true, error: 'The Claude Agent SDK is not installed. Run npm install in this folder, then restart the app.', chat: c } };
  if (r.authFailed) return { status: 401, body: { needLogin: true, error: 'You are not signed in to Claude.', chat: c } };
  if (r.error) return bad(502, `No answer this time (${r.error}). Try again.`, c);

  mode.apply(c, r.out, event);
  if (c.done && !c.endedAt) {
    c.endedAt = Date.now();
    c.result = resultOf(c);
  }
  c.pending = '';
  save(c);
  return { status: 200, body: { chat: c } };
}

function remove(body) {
  if (!ID_RE.test(String(body.id || ''))) return bad(400, 'Unknown chat.');
  try { fs.unlinkSync(fileOf(body.id)); } catch { return bad(404, 'That chat was not found.'); }
  return { status: 200, body: { ok: true } };
}

// The first Grill kept sessions in the browser. They arrive here once and become grill chats.
function importLegacy(body) {
  let n = 0;
  if (!Array.isArray(body.sessions)) return { status: 200, body: { imported: 0 } };
  const have = new Set();
  for (const c of all()) if (c.mode === 'grill') have.add(`${c.lc}|${c.startedAt}`);
  for (const raw of body.sessions) {
    const p = raw ? findProblem(raw.lc) : null;
    if (!p) continue;
    const startedAt = Number(raw.startedAt) || Date.now();
    if (have.has(`${p.lc}|${startedAt}`)) continue;   // already moved
    const c = blank(MODES.grill, p, startedAt);
    if (Array.isArray(raw.messages)) {
      for (const m of raw.messages) {
        if (!m || typeof m.text !== 'string') continue;
        if (m.role === 'you') c.messages.push({ role: 'you', text: m.text });
        if (m.role === 'grill' || m.role === 'agent') c.messages.push({ role: 'agent', text: m.text });
      }
    }
    if (!c.messages.length) continue;
    if (Array.isArray(raw.met)) for (const id of raw.met) if (TARGET_IDS.includes(id) && !c.met.includes(id)) c.met.push(id);
    c.pattern = String(raw.pattern || p.pattern || '');
    c.endedAt = Number(raw.endedAt) || 0;
    c.hints = Math.max(0, Number(raw.hints) || 0);
    c.done = !!raw.done;
    c.gaveUp = !!raw.gaveUp;
    c.insight = String(raw.insight || '');
    if (c.done) {
      if (!c.endedAt) c.endedAt = c.startedAt;
      c.result = resultOf(c);
    } else {
      c.endedAt = c.endedAt || Date.now();
      c.abandoned = true;                        // a browser session can't be continued: keep it for reading
    }
    fs.mkdirSync(CHAT_DIR, { recursive: true });
    fs.writeFileSync(fileOf(c.id), render(c));   // keep its original time as the last activity
    have.add(`${p.lc}|${startedAt}`);
    n += 1;
  }
  return { status: 200, body: { imported: n } };
}

module.exports = { status, openLoginTerminal, list, get, start, turn, remove, importLegacy };

// ---------------------------------------------------------------- npm run login / node app/agent.js status
if (require.main === module) {
  const cmd = process.argv[2];
  const exe = claudeExe();
  if (!exe) {
    console.error('The Claude Agent SDK is not installed. Run: npm install');
    process.exit(1);
  }
  if (cmd === 'login') {
    console.log('Signing in to Claude. Your browser will open; follow the steps there.\n');
    spawn(exe, ['auth', 'login'], { stdio: 'inherit' }).on('exit', (code) => process.exit(code || 0));
  } else {
    authStatus(true).then((s) => {
      console.log(s.signedIn ? `Signed in (${s.method}). The Agent is ready.` : 'Not signed in. Run: npm run login');
    });
  }
}
