// Smoke test: start the real server on a free port with a temporary GRIND_DATA folder and call its API.
// Run: node --test app/server.test.js
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
// your own files: the test must not create or change any of them
const OWN = ['tracker.csv', 'progress.json', 'tools/config.json'].map((f) => path.join(ROOT, f));
const snapshot = () => OWN.map((f) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null));

const freePort = () => new Promise((resolve, reject) => {
  const s = net.createServer();
  s.on('error', reject);
  s.listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => resolve(port)); });
});

let dir, child, base, ownBefore;
before(async () => {
  ownBefore = snapshot();
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'grind-server-'));
  const port = await freePort();
  base = `http://127.0.0.1:${port}`;
  const env = { ...process.env, GRIND_DATA: dir, PORT: String(port) };
  delete env.HOST;
  child = spawn(process.execPath, [path.join(__dirname, 'server.js')], { env, stdio: ['ignore', 'pipe', 'pipe'] });
  await new Promise((resolve, reject) => {
    let out = '';
    const timer = setTimeout(() => reject(new Error('The server did not start.\n' + out)), 20000);
    const done = (fn, v) => { clearTimeout(timer); fn(v); };
    child.stdout.on('data', (c) => { out += c; if (out.includes('board running')) done(resolve); });
    child.stderr.on('data', (c) => { out += c; });
    child.on('exit', (code) => done(reject, new Error(`The server exited (${code}).\n${out}`)));
  });
}, { timeout: 30000 });
after(async () => {
  if (child && child.exitCode === null) {
    const gone = new Promise((resolve) => child.once('exit', resolve));
    child.kill();
    await gone;
  }
  if (dir) fs.rmSync(dir, { recursive: true, force: true });
});

const post = (url, body) => fetch(base + url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
const ATTEMPT = { lc: '1', name: 'Two Sum', pattern: 'hashing', diff: 'E', minutes: 9, result: 'Y', insight: 'store value then index' };
const tracker = () => fs.readFileSync(path.join(dir, 'tracker.csv'), 'utf8');

describe('server', () => {
  it('serves the state with the mistake tags', async () => {
    const res = await fetch(base + '/api/state');
    assert.strictEqual(res.status, 200);
    const s = await res.json();
    assert.deepStrictEqual(s.mistakes, require('../tools/mistakes').MISTAKES);
    assert.deepStrictEqual(s.misses, { window: 0, tagged: 0, counts: [] });
    assert.deepStrictEqual(s.rows, []);
  });
  it('sends no old day-by-day plan, and a solution link for every catalog problem that has one', async () => {
    const s = await (await fetch(base + '/api/state')).json();
    assert.ok(!('days' in s) && !('phases' in s), 'state still has days or phases');
    // which catalog problems have a worked solution at all is checked in tools/guides.test.js
    const written = fs.readFileSync(path.join(ROOT, 'PATTERNS.md'), 'utf8');
    assert.deepStrictEqual(s.catalog.problems.filter((p) => written.includes(`<details id="lc-${p.lc}">`) && !s.solved[p.lc]).map((p) => p.lc), []);
  });
  it('saves a tag with a log and gives it back', async () => {
    const res = await post('/api/log', { ...ATTEMPT, mistake: 'edge-cases' });
    assert.strictEqual(res.status, 200);
    const s = await res.json();
    assert.strictEqual(s.rows[0].mistake, 'edge-cases');
    assert.strictEqual(s.misses.tagged, 1);
    assert.match(tracker(), /,Y,store value then index,edge-cases\n$/);
  });
  it('stores an empty tag for a green log, and none when none is sent', async () => {
    for (const body of [{ ...ATTEMPT, result: 'G', mistake: 'speed' }, ATTEMPT, { ...ATTEMPT, mistake: '' }]) {
      const res = await post('/api/log', body);
      assert.strictEqual(res.status, 200);
      assert.strictEqual((await res.json()).rows.at(-1).mistake, '');
    }
  });
  it('refuses an unknown tag and writes nothing', async () => {
    const before = tracker();
    for (const mistake of ['typo', 7, ['speed']]) {
      const res = await post('/api/log', { ...ATTEMPT, mistake });
      assert.strictEqual(res.status, 400);
      assert.match((await res.json()).errors.join(' '), /unknown mistake tag/i);
    }
    assert.strictEqual(tracker(), before);
  });
  it('serves every document it lists', async () => {
    const { docs } = await (await fetch(base + '/api/state')).json();
    assert.ok(docs.length > 0);
    for (const key of docs) assert.strictEqual((await fetch(`${base}/api/doc/${key}`)).status, 200, key);
  });
  it('serves the practice pages and their exercises', async () => {
    const { docs } = await (await fetch(base + '/api/state')).json();
    assert.deepStrictEqual(['AI_ROUNDS', 'AI_HOLDS_4', 'AI_NOISE', 'LLD_DRILLS', 'LLD_QUEUE'].filter((key) => !docs.includes(key)), []);
    assert.match(await (await fetch(`${base}/api/doc/AI_ROUNDS`)).text(), /^# AI-round practice/);
    assert.match(await (await fetch(`${base}/api/doc/LLD_DRILLS`)).text(), /^# Object-design drills/);
  });
  it('serves the files that the page loads', async () => {
    const html = await (await fetch(base + '/')).text();
    const files = [...html.matchAll(/(?:src|href)="(\/[\w-]+\.(js|css))"/g)];
    assert.ok(files.some((m) => m[1] === '/lines.js') && files.some((m) => m[1] === '/lines.css'));
    for (const [, file, type] of files) {
      const res = await fetch(base + file);
      assert.strictEqual(res.status, 200, file);
      assert.match(res.headers.get('content-type'), type === 'js' ? /javascript/ : /css/, file);
    }
  });
  it('serves the critical-line drill, checks a line, and writes nothing', async () => {
    const before = fs.readdirSync(dir).sort().concat(tracker());
    const res = await fetch(base + '/api/lines?lang=js&seen=78');
    assert.strictEqual(res.status, 200);
    const text = await res.text();
    assert.ok(!/"(answer|why|wrong|tests|out)":/.test(text));
    const { items, next } = JSON.parse(text);
    assert.strictEqual(items.length, 20);
    assert.ok(next !== '78' && items.some((i) => i.lc === next));
    assert.strictEqual((await fetch(base + '/api/lines')).status, 400);

    const right = { lang: 'js', lc: '78', line: 'res.push([...path]);' };
    const good = await post('/api/lines/check', right);
    assert.strictEqual(good.status, 200);
    const body = await good.json();
    assert.strictEqual(body.ok, true);
    assert.ok(body.answer && body.why);
    assert.strictEqual((await post('/api/lines/check', { ...right, line: 'x'.repeat(301) })).status, 400);
    assert.strictEqual((await post('/api/lines/check', { ...right, lc: '9999' })).status, 404);
    const foreign = await fetch(base + '/api/lines/check', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(right) });
    assert.strictEqual(foreign.status, 403);

    // the browser goes away during a check: the check ends by itself and the next one can run
    const gone = new AbortController();
    const loop = () => fetch(base + '/api/lines/check', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...right, line: 'while (true) {}' }), signal: gone.signal }).catch(() => 'left');
    const pause = (ms) => new Promise((r) => { setTimeout(r, ms); });
    let left, busy;
    for (let i = 0; i < 10; i++) {             // again if the endless line was the one that had to wait
      left = loop();
      await pause(300);
      busy = await post('/api/lines/check', right);
      if (busy.status === 429) break;
      await left;
    }
    gone.abort();
    assert.strictEqual(await left, 'left');
    assert.strictEqual(busy.status, 429);
    for (let i = 0; i < 200 && busy.status === 429; i++) {
      await pause(100);
      busy = await post('/api/lines/check', right);
    }
    assert.strictEqual(busy.status, 200);
    assert.deepStrictEqual(fs.readdirSync(dir).sort().concat(tracker()), before);
  });
  it('keeps progress, notes and config in GRIND_DATA, and leaves your own files alone', async () => {
    assert.strictEqual((await post('/api/progress', { id: 'd1-abc', done: true })).status, 200);
    assert.strictEqual((await post('/api/notes', { date: '2026-01-02', key: 'day', text: 'a note' })).status, 200);
    assert.strictEqual((await post('/api/config', { language: 'py' })).status, 200);
    for (const f of ['tracker.csv', 'progress.json', 'config.json', 'notes/2026-01-02.md']) assert.ok(fs.existsSync(path.join(dir, f)), f);
    assert.deepStrictEqual(snapshot(), ownBefore);
  });
});
