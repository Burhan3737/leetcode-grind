// Tests for the page's mistake tags and later checks. The script of index.html runs in a vm with a very small stand-in
// for the DOM: no server is started and no file of yours is read or written.
// Run: node --test app/page.test.js
const { describe, it } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { MISTAKES } = require('../tools/mistakes');
const { CHAT } = require('./modes_chat');

const HTML = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const SCRIPT = HTML.match(/<script>\r?\n([\s\S]*?)<\/script>/)[1];
const LINES_UI = fs.readFileSync(path.join(__dirname, 'lines/ui.js'), 'utf8');

// before: scripts that the page loads before its own, such as LINES_UI. Without them it is an app whose server is older.
function page(...before) {
  const els = new Map(), sent = [], docOn = {};
  const el = () => {
    const on = {};
    return {
      value: '', checked: false, hidden: false, innerHTML: '', textContent: '', dataset: {}, style: {}, on,
      addEventListener(type, fn) { on[type] = fn; }, classList: { toggle() {} }, setAttribute() {}, removeAttribute() {}, focus() {}, showModal() {}, close() {}, remove() {},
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
    document: { querySelector: get, querySelectorAll: () => [], addEventListener: (t, fn) => { docOn[t] = fn; }, createElement: el, body: { dataset: {}, style: {}, classList: { toggle() {} }, appendChild() {} } },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    window: { addEventListener() {}, scrollTo() {} }, addEventListener() {}, location: { hash: '' }, history: {}, matchMedia: () => ({ matches: false, addEventListener() {} }),
    setTimeout() {}, setInterval() {}, clearInterval() {}, requestAnimationFrame() {},
    FormData: class { entries() { return Object.entries({ lc: '1', name: 'Two Sum', result: result(), mistake: get('#f-mistake').value }); } },
    // the boot's first request never answers, so nothing renders by itself; a log is recorded and refused
    fetch: (url, opts) => {
      if (url !== '/api/log') return new Promise(() => {});
      sent.push(JSON.parse(opts.body));
      return Promise.resolve({ ok: false, json: async () => ({ errors: ['stop here'] }) });
    },
  });
  for (const script of [...before, SCRIPT]) vm.runInContext(script, ctx);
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

describe('suggested next step on the Agent start screen', () => {
  const must = (lc, title) => ({ lc, title, tier: 'must', diff: 'E' });
  const CATALOG = [{ lc: '9', title: 'Side One', tier: 'good', diff: 'E' }, must('1', 'Two Sum'), must('2', 'Add Two'), must('3', 'Third')];
  const due = (lc, last, later = false) => ({ lc, name: `P${lc}`, last, later });
  const logged = (...lcs) => lcs.map((lc) => ({ lc, last: 'G' }));
  const state = (extra) => ({ catalog: { problems: CATALOG, categories: [] }, catByLc: new Map(CATALOG.map((x) => [x.lc, x])), ...extra });
  const suggest = (extra) => { const p = page(); p.setState(state(extra)); return JSON.parse(p.run('JSON.stringify(suggestNext(S))')); };

  it('rescues a red that is due, ahead of other reviews', () => {
    const s = suggest({ due: [due('1', 'Y'), due('2', 'R')], problems: logged('1') });
    assert.strictEqual(s.go, 'rescue|2');
    assert.match(s.text, /2\. Add Two/);
  });
  it('opens the review queue for any other due review, later checks too', () => {
    for (const d of [due('1', 'Y'), due('1', 'G'), due('1', 'G', true)]) {
      const s = suggest({ due: [d], problems: [] });
      assert.deepStrictEqual([s.href, s.go], ['#/problems/review', undefined], d.last);
    }
  });
  it('uses the review queue when the due red is not in the catalog (Rescue cannot open it)', () => {
    assert.strictEqual(suggest({ due: [due('999', 'R')] }).href, '#/problems/review');
  });
  it('starts an empty log on the first Must Do', () => {
    assert.strictEqual(suggest({ due: [], problems: [] }).go, 'understand|1');
  });
  it('keeps to Must Do while fewer than 3 problems are logged, skipping green ones', () => {
    assert.strictEqual(suggest({ problems: logged('1', '9') }).go, 'understand|2');
  });
  it('moves on to the drill after that', () => {
    assert.strictEqual(suggest({ problems: logged('1', '2', '9') }).go, 'patterns|||drill');
  });

  const screen = (extra) => {
    const p = page(); p.setState(state(extra));
    p.run(`agentStatus = { signedIn: true, modes: [{ id: 'chat', label: 'Chat', picks: 'none', kinds: ${JSON.stringify(CHAT.kinds)} }] }`);
    return { p, html: p.run('agentNewHtml()') };
  };
  it('shows one line with one button above the modes', () => {
    const { html } = screen({ due: [due('2', 'R')] });
    assert.strictEqual(html.split('Suggested next').length, 2);
    const line = html.match(/<p class="asuggest">[\s\S]*?<\/p>/)[0];
    assert.strictEqual(line.split(/<button|<a /).length, 2);
    assert.match(line, /data-agent-go="rescue\|2"/);
    assert.ok(html.indexOf('asuggest') < html.indexOf('name="amode"'));
    assert.match(screen({ due: [due('2', 'Y')] }).html, /<a class="btn small solid" href="#\/problems\/review">/);
  });
  it('offers the two kinds of Chat, open unless the link says hints', async () => {
    const open = screen({});
    assert.match(open.html, /value="open" checked[\s\S]*Straight answers[\s\S]*value="hints" >[\s\S]*Hints first/);
    assert.strictEqual(open.p.run('newHash()'), '#/agent/new/chat/k-open');
    // through the route, as a link or a reload arrives
    open.p.run('fetchChats = async () => []');
    const at = (...parts) => open.p.run(`viewAgent(${JSON.stringify(parts)})`);
    assert.match(await at('new', 'chat', 'k-hints'), /value="hints" checked/);
    assert.match(await at('new', 'chat'), /value="open" checked/);
  });
});

describe('a Hints first chat when reopened', () => {
  const chat = (kind) => ({ id: 'c1', mode: 'chat', kind, title: 'A question', lc: '', startedAt: 0, updatedAt: 0, messages: [], met: [], targets: [] });
  const open = (kind) => {
    const p = page(); p.setState();
    p.run(`agentStatus = { signedIn: true, modes: [{ id: 'chat', label: 'Chat', picks: 'none', kinds: [] }] };
      agentChats = [${JSON.stringify(chat(kind))}]`);
    return { header: p.run(`agentChatHtml(${JSON.stringify(chat(kind))})`), list: p.run("agentListHtml('')") };
  };

  it('says so in its header and in the chat list', () => {
    const { header, list } = open('hints');
    assert.match(header.match(/<div class="ahead">[\s\S]*?<div class="acts">/)[0], /<span class="gtag">Hints first<\/span>/);
    assert.match(list, /<span class="gtag">Hints first<\/span>/);
  });
  it('adds nothing to a straight-answers chat, or one saved without a kind', () => {
    for (const kind of ['open', '']) {
      const { header, list } = open(kind);
      assert.doesNotMatch(header + list, /Hints first|gtag/, kind);
    }
  });
  it('the Chat card no longer says there are no rules', () => {
    assert.doesNotMatch(page().run('MODE_INFO.chat'), /no rules/i);
  });
});

// the guides mark templates and sections with HTML comments, which are for tools and not for the reader
describe('comment lines in markdown', () => {
  const render = (src, args = 'false, false, true') => { const p = page(); p.run('S = null'); return p.run(`md(${JSON.stringify(src)}, ${args})`); };

  it('are not shown in a guide, also right after a paragraph or inside a solved problem', () => {
    const html = render('Some text\n<!-- code: a-name -->\n```js\nlet x;\n```\n\n<details id="lc-1">\n<summary>One</summary>\n\n<!-- solved:end -->\n</details>');
    assert.doesNotMatch(html, /code: a-name|solved:end|&lt;!--/);
    assert.match(html, /<p>Some text<\/p>/);
    assert.match(html, /<code>let x;<\/code>/);
  });
  it('are not shown when the app opens a guide', async () => {
    const p = page(); p.setState({ docs: ['PATTERNS'] });
    p.run("docCache.PATTERNS = '## One\\n\\n<!-- code: a-name -->\\ntext'");
    const html = await p.run("viewDoc('PATTERNS')");
    assert.match(html, /text/);
    assert.doesNotMatch(html, /code: a-name/);
  });
  it('stay in a note, a chat message and a reply, where someone may have typed one', () => {
    for (const args of ['true', 'true, true']) assert.match(render('before\n<!-- my own line -->\nafter', args), /&lt;!-- my own line --&gt;/, args);
  });
  it('stay in a guide inside code, also an indented block under a list item, and in a sentence', () => {
    assert.match(render('```html\n<!-- keep me -->\n```'), /&lt;!-- keep me --&gt;/);
    assert.match(render('- item\n\n  ```html\n  <!-- keep me too -->\n  ```'), /&lt;!-- keep me too --&gt;/);
    assert.match(render('Write `<!-- note -->` first'), /<code>&lt;!-- note --&gt;<\/code>/);
    assert.match(render('<!-- one --> and text'), /and text/);
  });
});

describe('exercises in the app', () => {
  const ROOT = path.join(__dirname, '..');
  const DOCS = new Function('return ' + fs.readFileSync(path.join(__dirname, 'server.js'), 'utf8').match(/^const DOCS = (\{[\s\S]*?^\});/m)[1])();
  const links = (file) => [...fs.readFileSync(path.join(ROOT, file), 'utf8').matchAll(/\]\(([^)\s#]+\.md)\)/g)].map((m) => m[1]);
  const opened = (p, href) => DOCS[(p.run(`docHref(${JSON.stringify(href)})`) || '').replace('#/doc/', '')];

  // the page that lists the exercises, the Learn pages that link to it, and how many texts there are at least
  const SETS = [['ai-rounds', 'cs-modern', ['cs-01', 'cs-02'], 20], ['lld-drills', 'lld-practical', ['lld-04', 'lld-06', 'lld-12'], 6]];
  for (const [set, track, items, count] of SETS) it(`${set}: is linked from Learn pages, and opens every text in the app`, () => {
    const p = page(); p.setState();
    const main = `practicals/${set}/README.md`;
    const learn = fs.readFileSync(path.join(ROOT, `rounds/${track}.md`), 'utf8');
    for (const id of items) {
      const section = learn.split(`<!-- item: ${id} -->`)[1].split('<!-- item:')[0];
      const href = (section.match(new RegExp(`\\]\\(([^)]*${set}/README\\.md)\\)`)) || [])[1];
      assert.ok(href, id);
      assert.strictEqual(opened(p, href), main);
    }
    const reached = new Set([main]);
    for (const file of reached) {   // a Set also visits what is added on the way
      if (!file.startsWith('practicals/')) continue;
      for (const href of links(file)) {
        const target = path.posix.join(path.posix.dirname(file), href);
        assert.strictEqual(opened(p, href), target, `${href} in ${file}`);
        reached.add(target);
      }
    }
    const texts = fs.readdirSync(path.join(ROOT, 'practicals', set), { recursive: true }).map((f) => `practicals/${set}/` + f.replace(/\\/g, '/'))
      .filter((f) => f.endsWith('.md') && !/\/work(\.bak-[^/]*)?\//.test(f));
    assert.ok(texts.length >= count);
    assert.deepStrictEqual(texts.filter((f) => !reached.has(f)), []);
  });
  it('has a title for every document', () => {
    const p = page();
    const titles = p.run('DOC_TITLES');
    assert.deepStrictEqual(Object.keys(DOCS).filter((key) => !titles[key]), []);
  });
});

describe('a document that the server does not have', () => {
  const missing = async (key, status = 404) => {
    const p = page(); p.setState({ docs: [] });
    p.run(`fetch = async () => ({ ok: false, status: ${status} })`);
    return p.run(`viewDoc(${JSON.stringify(key)})`);
  };
  it('asks for a restart when the page knows it, so the server is older', async () => {
    assert.match(await missing('AI_ROUNDS'), /No document called AI_ROUNDS\. Restart the app to open it\./);
  });
  it('does not when the page does not know it either, or something else went wrong', async () => {
    for (const html of [await missing('NOPE'), await missing('AI_ROUNDS', 500)]) {
      assert.match(html, /No document called/);
      assert.doesNotMatch(html, /Restart/);
    }
  });
});

describe('the critical-line drill', () => {
  // records what the page asks of the drill, in the place of the real screen
  const FAKE = "const LINES = { log: [], open(el) { this.log.push('open'); el.innerHTML = 'the drill'; }, leave() { this.log.push('leave'); }, setLang(l) { this.log.push(l); } };";
  const at = async (p, hash) => { p.run(`location.hash = ${JSON.stringify(hash)}`); await p.run('route()'); return p.get('#view').innerHTML; };

  it('has a button next to the recognition drill, and no tab', () => {
    const p = page(); p.setState();
    assert.match(p.run('sidePanel()'), /Recognition drill<\/a>\s*<a class="btn small" href="#\/lines">Critical line<\/a>/);
    assert.doesNotMatch(HTML.match(/<nav aria-label="Sections">[\s\S]*?<\/nav>/)[0], /lines/);
  });
  it('loads its files before the page script', () => {
    assert.ok(HTML.includes('<link rel="stylesheet" href="/lines.css">'));
    assert.ok(HTML.indexOf('<script src="/lines.js"></script>') > 0 && HTML.indexOf('<script src="/lines.js"></script>') < HTML.indexOf('<script>'));
  });
  it('opens at #/lines, is left for another page, and hears about the language', async () => {
    const p = page(FAKE); p.setState();
    p.run('LINES.log.length = 0');
    assert.strictEqual(await at(p, '#/lines'), 'the drill');
    p.run("setLang('py')");
    await at(p, '#/notebook');
    assert.strictEqual(p.run('LINES.log.join()'), 'open,py,leave');
  });
  it('asks for a restart when the server is older than the drill, and the rest of the app works', async () => {
    const p = page(); p.setState();
    assert.strictEqual(await at(p, '#/lines'), '<p class="empty">Restart the app to use this drill.</p>');
    p.run("setLang('py')");
    assert.match(await at(p, '#/notebook'), /Notebook/);
  });
  it('draws with the helpers of the page', async () => {
    const p = page(LINES_UI); p.setState({ solved: { 1: '1. Hashing' } });
    const html = p.run(`LINES.html.out({ phase: 'passed', trouble: '', q: { lc: '1', code: '' }, result: { status: 'pass', answer: '<b>x</b>', why: 'so' } })`);
    assert.match(html, /&lt;b&gt;x&lt;\/b&gt;[\s\S]*href="#\/doc\/PATTERNS\/lc-1"/);
  });
});
