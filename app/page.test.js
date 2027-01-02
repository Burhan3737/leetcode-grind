// Tests for the page's mistake tags and later checks. The script of index.html runs in a vm with a very small stand-in
// for the DOM: no server is started and no file of yours is read or written.
// Run: node --test app/page.test.js
const { describe, it } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { MISTAKES } = require('../tools/mistakes');

const HTML = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const SCRIPT = HTML.match(/<script>\r?\n([\s\S]*?)<\/script>/)[1];

function page() {
  const els = new Map(), sent = [], docOn = {};
  const el = () => {
    const on = {};
    return {
      value: '', checked: false, hidden: false, innerHTML: '', textContent: '', dataset: {}, style: {}, on,
      addEventListener(type, fn) { on[type] = fn; }, setAttribute() {}, focus() {}, showModal() {}, close() {}, remove() {},
    };
  };
  const get = (sel) => { if (!els.has(sel)) els.set(sel, el()); return els.get(sel); };
  const result = () => ['G', 'Y', 'R'].find((r) => get('#r-' + r).checked);
  get('#f-mistake-field').hidden = true;   // as the markup has it
  const form = get('#logForm');
  // leaves #f-mistake alone (a real reset would clear it), so the checks below prove the page does
  form.reset = () => { for (const r of 'GYR') get('#r-' + r).checked = false; };
  form.querySelector = (sel) => {
    if (sel === 'input[name=result]:checked') return result() ? { value: result() } : null;
    return get(sel);
  };
  const ctx = vm.createContext({
    document: { querySelector: get, querySelectorAll: () => [], addEventListener: (t, fn) => { docOn[t] = fn; }, createElement: el, body: { dataset: {}, style: {}, appendChild() {} } },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    window: { addEventListener() {} }, addEventListener() {}, location: { hash: '' }, history: {}, matchMedia: () => ({ matches: false, addEventListener() {} }),
    setTimeout() {}, setInterval() {}, clearInterval() {}, requestAnimationFrame() {},
    FormData: class { entries() { return Object.entries({ lc: '1', name: 'Two Sum', result: result(), mistake: get('#f-mistake').value }); } },
    // the boot's first request never answers, so nothing renders by itself; a log is recorded and refused
    fetch: (url, opts) => {
      if (url !== '/api/log') return new Promise(() => {});
      sent.push(JSON.parse(opts.body));
      return Promise.resolve({ ok: false, json: async () => ({ errors: ['stop here'] }) });
    },
  });
  vm.runInContext(SCRIPT, ctx);
  const run = (code) => vm.runInContext(code, ctx);
  const setState = (extra) => {
    ctx.state = {
      rows: [], notes: [], due: [], problems: [], patterns: [], patternList: ['hashing'],
      totals: { unique: 0, attempts: 0, G: 0, Y: 0, R: 0, todayAttempts: 0, todayMinutes: 0 },
      byLc: new Map(), dueSet: new Set(), catByLc: new Map(), catById: new Map(),
      catalog: { problems: [], categories: [], counts: { total: 0 } }, prepTracks: { tracks: [] },
      mistakes: MISTAKES, misses: { window: 0, tagged: 0, counts: [] }, laterWaiting: 0,
      ...extra,
    };
    run('S = state');
  };
  // what a server from before this change sends
  const oldState = (extra) => { setState(extra); run('delete S.mistakes; delete S.misses; delete S.laterWaiting'); };
  const pick = (r) => {
    for (const x of 'GYR') get('#r-' + x).checked = x === r;
    form.on.change({ target: { name: 'result' } });
  };
  const submit = async () => { await form.on.submit({ preventDefault() {} }); return sent.at(-1); };
  return { run, get, setState, oldState, pick, submit, docOn };
}

const field = (p) => p.get('#f-mistake-field');
const select = (p) => p.get('#f-mistake');

describe('log dialog', () => {
  it('has a labelled field for the tag, hidden to start with', () => {
    assert.match(HTML, /<div class="field" id="f-mistake-field" hidden>\s*<label for="f-mistake">What went wrong\?/);
    assert.match(HTML, /<select class="w100" id="f-mistake" name="mistake">/);
  });
  it('offers Not sure first, then the six tags', () => {
    const p = page(); p.setState();
    p.run('openLog()');
    const options = [...select(p).innerHTML.matchAll(/<option value="([^"]*)">([^<]*)<\/option>/g)].map((m) => [m[1], m[2]]);
    assert.deepStrictEqual(options, [['', 'Not sure'], ...MISTAKES.map((m) => [m.id, m.label])]);
  });
  it('shows it for yellow and red only, and clears it on green and on every open', () => {
    const p = page(); p.setState();
    p.run('openLog()');
    assert.strictEqual(field(p).hidden, true);
    for (const r of ['Y', 'R']) { p.pick(r); assert.strictEqual(field(p).hidden, false, r); }
    select(p).value = 'speed';
    p.pick('G');
    assert.deepStrictEqual([field(p).hidden, select(p).value], [true, '']);
    p.pick('Y'); select(p).value = 'speed';
    p.run('openLog()');
    assert.deepStrictEqual([field(p).hidden, select(p).value], [true, '']);
  });
  it('sends the tag with a yellow log', async () => {
    const p = page(); p.setState();
    p.run('openLog()');
    p.pick('Y'); select(p).value = 'edge-cases';
    assert.strictEqual((await p.submit()).mistake, 'edge-cases');
  });
  it('never sends a tag picked for yellow once the result is green', async () => {
    const p = page(); p.setState();
    p.run('openLog()');
    p.pick('Y'); select(p).value = 'edge-cases'; p.pick('G');
    const body = await p.submit();
    assert.strictEqual(body.result, 'G');
    assert.ok(!body.mistake, body.mistake);
  });
  it('shows the field when the Agent fills in a red result', async () => {
    const p = page(); p.setState();
    p.run("agentNow = { id: 'c1', lc: '1', result: 'R', startedAt: 0, endedAt: 60000 }; agentId = () => 'c1'");
    const target = { closest: (sel) => (sel === '[data-agent-log]' ? {} : null), dataset: {} };
    await p.docOn.click({ target });
    assert.deepStrictEqual([p.get('#r-R').checked, field(p).hidden], [true, false]);
  });
  it('keeps the field hidden when the server sends no tags', () => {
    const p = page(); p.oldState();
    p.run('openLog()');
    p.pick('R');
    assert.strictEqual(field(p).hidden, true);
  });
});

describe('recent misses in the side panel', () => {
  const panel = (misses) => { const p = page(); p.setState({ misses }); return p.run('sidePanel()'); };
  const count = (id, n) => ({ id, label: MISTAKES.find((m) => m.id === id).label, count: n });

  it('leads with the most common tag, then lists the others, under Logged overall', () => {
    const html = panel({ window: 6, tagged: 6, counts: [count('edge-cases', 4), count('pattern', 1), count('speed', 1)] });
    assert.match(html, /<h3>Logged overall<\/h3>[\s\S]*<h3>Recent misses<\/h3>[\s\S]*<h3>Pattern strength<\/h3>/);
    assert.match(html, /4 of your last 6 misses: <b>edge cases<\/b>/);
    assert.match(html, /<li>1 missed the pattern<\/li>\s*<li>1 over time<\/li>/);
  });
  it('reads well when there is only one miss', () => {
    const html = panel({ window: 1, tagged: 1, counts: [count('speed', 1)] });
    assert.match(html, /Your last miss: <b>over time<\/b>/);
    assert.doesNotMatch(html, /<ul/);
  });
  it('is not there when nothing is tagged, or the server does not send it', () => {
    assert.doesNotMatch(panel({ window: 3, tagged: 0, counts: [] }), /Recent misses/);
    const p = page(); p.oldState();
    assert.doesNotMatch(p.run('sidePanel()'), /Recent misses|undefined/);
  });
});

describe('review queue', () => {
  const item = (lc, later) => ({ lc, name: `P${lc}`, pattern: 'hashing', diff: 'E', last: 'G', overdue: 0, later, insight: '' });
  const queue = (extra, old) => { const p = page(); (old ? p.oldState : p.setState)(extra); return p.run("viewProblems('review')"); };

  it('tags the later checks, and only them', () => {
    const html = queue({ due: [item('1', false), item('2', true)] });
    assert.strictEqual(html.split('<span class="later-tag">later check</span>').length, 2);
    assert.match(html, /P2[\s\S]*later check/);
    assert.match(html, /Green problems come back once more after about a month\./);
    assert.doesNotMatch(html, /waiting/);
  });
  it('says how many are waiting, with and without something due', () => {
    assert.match(queue({ due: [item('1', true)], laterWaiting: 3 }), /3 more later checks are waiting\. Two a day is enough\./);
    const empty = queue({ laterWaiting: 1 });
    assert.match(empty, /Nothing is due for review/);
    assert.match(empty, /1 more later check is waiting\. Two a day is enough\./);
    assert.doesNotMatch(queue({}), /waiting/);
  });
  it('adds nothing when the server does not send later checks', () => {
    const due = [item('1', undefined)];
    assert.doesNotMatch(queue({ due }, true), /later check|waiting|about a month|undefined/);
  });
});

describe('the tag on past attempts', () => {
  const base = { date: '2026-03-01', lc: '1', name: 'Two Sum', pattern: 'hashing', diff: 'E', minutes: '9', insight: 'x' };
  // a tagged row, an untagged one, and one from before the column existed
  const rows = [{ ...base, result: 'Y', mistake: 'edge-cases' }, { ...base, result: 'R', mistake: '' }, { ...base, result: 'G' }];

  for (const view of ['viewNotebook()', "logPanel('1')"]) {
    it(`shows in ${view} only where there is one`, () => {
      const p = page(); p.setState({ rows });
      const html = p.run(view);
      assert.strictEqual(html.split('Broke on edge cases').length, 2);
      assert.strictEqual(html.split('What went wrong: ').length, 2);
      assert.doesNotMatch(html, /undefined/);
      p.oldState({ rows });
      assert.doesNotMatch(p.run(view), /What went wrong|undefined/);
    });
  }
});
