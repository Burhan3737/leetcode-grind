// Tests for the screen of the critical-line drill, without a browser and without a server: what happens after each
// answer, which question comes next, late replies, and the HTML that is made from your line and the results.
// The last part draws the screen on a very small stand-in for the page. How the app opens it is tested in app/page.test.js.
// Run: node --test app/lines/ui.test.js
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const vm = require('node:vm');
const LINES = require('./ui');

const LCS = ['1', '2', '3', '4', '5', '6'];
const list = (next, lcs = LCS) => ({ status: 200, body: { items: lcs.map((lc) => ({ lc, title: `P${lc}`, code: 'a\n  /*LINE*/\nb', token: '/*LINE*/' })), next } });
const pass = { status: 200, body: { ok: true, status: 'pass', answer: 'x = 1', why: 'because' } };
const wrong = { status: 200, body: { ok: false, status: 'wrong', message: 'The result is wrong for this input.', failing: { args: [1], expected: 2, got: 3 } } };
const revealed = { status: 200, body: { ok: false, status: 'revealed', answer: 'x = 1', why: 'because' } };
const gone = { status: 0, body: {} };

// A server that answers by hand: every request waits in `sent` until the test replies to it.
function start() {
  const sent = [];
  const d = LINES.drill((path, body) => new Promise((resolve) => { sent.push({ path, body, reply: async (r) => { resolve(r); await new Promise(setImmediate); } }); }));
  return { d, s: d.s, sent, last: () => sent.at(-1) };
}
// the first question is open
async function opened(next = '1', lcs) {
  const t = start();
  t.d.go('js');
  await t.last().reply(list(next, lcs));
  return t;
}
async function answer(t, r) {
  if (r === revealed) t.d.reveal(); else t.d.check('x = 1');
  await t.last().reply(r);
}
// Next, with a server that offers the first question it was not told about
async function next(t, lcs = LCS) {
  const before = t.sent.length;
  t.d.go(t.s.lang);
  if (t.sent.length === before) return null;
  const seen = new URLSearchParams(t.last().path.split('?')[1]).get('seen').split(',');
  await t.last().reply(list(lcs.find((lc) => !seen.includes(lc)) || seen[0], lcs));
  return t.s.q.lc;
}

describe('the first question', () => {
  it('loads in the language of the app', async () => {
    const t = start();
    t.d.go('py');
    assert.deepStrictEqual([t.s.phase, t.last().path], ['loading', '?lang=py&seen=']);
    await t.last().reply(list('3'));
    assert.deepStrictEqual([t.s.phase, t.s.q.lc, t.s.q.lang, t.s.total, t.s.passed.length], ['ask', '3', 'py', 6, 0]);
  });
  it('asks for a restart when the server does not know the drill', async () => {
    const t = start();
    t.d.go('js');
    await t.last().reply({ status: 404, body: { error: 'Not found' } });
    assert.strictEqual(t.s.phase, 'old');
  });
  it('can be loaded again after the server was away', async () => {
    const t = start();
    t.d.go('js');
    await t.last().reply(gone);
    assert.strictEqual(t.s.phase, 'failed');
    assert.match(t.s.trouble, /does not answer/);
    t.d.go('js');
    await t.last().reply(list('1'));
    assert.deepStrictEqual([t.s.phase, t.s.trouble], ['ask', '']);
  });
});

describe('a check', () => {
  it('sends the line once, also when Enter is pressed twice', async () => {
    const t = await opened();
    t.d.check('x = 1'); t.d.check('x = 1');
    assert.strictEqual(t.sent.length, 2);
    assert.deepStrictEqual([t.s.phase, t.last().path, t.last().body], ['checking', '/check', { lang: 'js', lc: '1', line: 'x = 1' }]);
  });
  it('counts a question that passes', async () => {
    const t = await opened();
    await answer(t, pass);
    assert.deepStrictEqual([t.s.phase, t.s.passed, t.s.result.why], ['passed', ['1'], 'because']);
    t.d.check('x = 1'); t.d.reveal();
    assert.strictEqual(t.sent.length, 2, 'an answered question cannot be checked again');
  });
  it('keeps the question and the line when it does not pass', async () => {
    for (const status of ['wrong', 'error', 'syntax', 'tle']) {
      const t = await opened();
      await answer(t, { status: 200, body: { ...wrong.body, status } });
      assert.deepStrictEqual([t.s.phase, t.s.line, t.s.result.status, t.s.passed], ['ask', 'x = 1', status, []], status);
    }
  });
  it('keeps the line and lets you try again when there is no result', async () => {
    const cases = [
      [gone, /does not answer/],
      [{ status: 429, body: { status: 'busy', message: 'Your last line is still being checked.' } }, /Another check is still running.*try again/],
      [{ status: 400, body: { status: 'refused', message: 'Type the missing line first.' } }, /Type the missing line first\./],
      [{ status: 500, body: { error: 'disk full' } }, /disk full/],
      [{ status: 502, body: {} }, /502/],
      [{ status: 200, body: {} }, /200/],   // the connection broke in the middle of the reply
      [{ status: 200, body: { ok: false, status: 'no-python', message: 'Python was not found' } }, /Install Python 3 and restart the app, or press JS/],
    ];
    for (const [reply, text] of cases) {
      const t = await opened();
      await answer(t, reply);
      assert.deepStrictEqual([t.s.phase, t.s.line, t.s.result], ['ask', 'x = 1', null]);
      assert.match(t.s.trouble, text);
      await answer(t, pass);
      assert.deepStrictEqual([t.s.phase, t.s.trouble], ['passed', '']);
    }
  });
  it('asks for a restart when an old server took over', async () => {
    const t = await opened();
    await answer(t, { status: 404, body: { error: 'Not found' } });
    assert.strictEqual(t.s.phase, 'old');
  });
});

describe('late replies', () => {
  it('of a check do not show under the answer, or under the next question', async () => {
    const t = await opened();
    t.d.check('while (true) {}');
    const slow = t.last();
    t.d.reveal();
    await t.last().reply(revealed);
    assert.strictEqual(t.s.phase, 'shown');
    await next(t);
    await slow.reply(pass);
    assert.deepStrictEqual([t.s.phase, t.s.q.lc, t.s.result, t.s.passed], ['ask', '2', null, []]);
  });
  it('do not show after the language was switched', async () => {
    const t = await opened();
    t.d.check('x = 1');
    const slow = t.last();
    t.d.go('py');
    assert.deepStrictEqual([t.s.phase, t.s.q], ['loading', null]);
    await slow.reply(pass);
    assert.deepStrictEqual([t.s.phase, t.s.passed], ['loading', []]);
    await t.last().reply(list('2'));
    assert.deepStrictEqual([t.s.phase, t.s.q.lc, t.s.q.lang, t.s.line, t.s.result], ['ask', '2', 'py', '', null]);
  });
  it('with questions in the old language are dropped', async () => {
    const t = start();
    t.d.go('js'); t.d.go('py');
    await t.sent[1].reply(list('2'));
    await t.sent[0].reply(list('1'));
    assert.deepStrictEqual([t.s.q.lc, t.s.q.lang], ['2', 'py']);
  });
});

describe('the order of the questions', () => {
  it('tells the server what was asked, the last one at the end', async () => {
    const t = await opened('4');
    await answer(t, pass);
    t.d.go('js');
    await t.last().reply(list('2'));
    await answer(t, pass);
    t.d.go('js');
    assert.strictEqual(t.last().path, '?lang=js&seen=4,2');
  });
  it('ignores a second Next while the question loads, and keeps the answer if it cannot load', async () => {
    const t = await opened();
    await answer(t, pass);
    t.d.go('js'); t.d.go('js');
    assert.strictEqual(t.sent.length, 3);
    await t.last().reply(gone);
    assert.deepStrictEqual([t.s.phase, t.s.q.lc, t.s.result.why], ['passed', '1', 'because']);
    assert.match(t.s.trouble, /does not answer/);
    assert.strictEqual(await next(t), '2');
  });
  it('brings a shown question back after three others', async () => {
    const t = await opened();
    await answer(t, revealed);
    const order = [];
    for (let i = 0; i < 5; i++) { order.push(await next(t)); await answer(t, pass); }
    assert.deepStrictEqual(order, ['2', '3', '4', '1', '5']);
  });
  it('brings it back sooner when nothing else is left, but not directly', async () => {
    const t = await opened('1', ['1', '2', '3']);
    await answer(t, pass);
    await next(t, ['1', '2', '3']); await answer(t, revealed);
    assert.strictEqual(await next(t, ['1', '2', '3']), '3');
    await answer(t, revealed);
    assert.strictEqual(await next(t, ['1', '2', '3']), '2');
    await answer(t, pass);
    assert.strictEqual(await next(t, ['1', '2', '3']), '3');
    await answer(t, revealed);
    assert.strictEqual(await next(t, ['1', '2', '3']), '3', 'the only one left comes back at once');
    await answer(t, pass);
    assert.strictEqual(await next(t, ['1', '2', '3']), null);
    assert.strictEqual(t.s.phase, 'done');
  });
  it('a switch of the language puts the open question back in the queue', async () => {
    const t = await opened();
    t.d.go('py');
    await t.last().reply(list('2'));
    const order = [t.s.q.lc];
    for (let i = 0; i < 3; i++) { await answer(t, pass); order.push(await next(t)); }
    assert.deepStrictEqual(order, ['2', '3', '4', '1']);
  });
  it('ends when everything passed, in any language, and starts again on request', async () => {
    const t = await opened('1', ['1', '2']);
    await answer(t, pass); await next(t, ['1', '2']); await answer(t, pass); await next(t, ['1', '2']);
    assert.deepStrictEqual([t.s.phase, t.s.passed.length], ['done', 2]);
    t.d.go('py');
    assert.deepStrictEqual([t.s.phase, t.s.lang], ['done', 'py']);
    t.d.again();
    assert.strictEqual(t.last().path, '?lang=py&seen=');
    await t.last().reply(list('2', ['1', '2']));
    assert.deepStrictEqual([t.s.phase, t.s.q.lc, t.s.passed], ['ask', '2', []]);
  });
});

describe('a question that is open when an old server takes over', () => {
  const old = { status: 404, body: { error: 'Not found' } };
  it('comes back after the restart, and nothing is counted twice', async () => {
    for (const how of ['check', 'reveal']) {
      const two = ['1', '2'], t = await opened('1', two);
      await answer(t, pass);
      await next(t, two);
      if (how === 'check') t.d.check('x = 1'); else t.d.reveal();
      await t.last().reply(old);
      assert.deepStrictEqual([t.s.phase, t.s.q], ['old', null], how);
      assert.strictEqual(await next(t, two), '2', how);
      await answer(t, pass);
      assert.deepStrictEqual(t.s.passed, two, how);
      assert.strictEqual(await next(t, two), null, how);
      assert.strictEqual(t.s.phase, 'done', how);
    }
  });
  it('comes back when the language was switched at that moment', async () => {
    const t = await opened('1', ['1', '2']);
    await answer(t, pass);
    await next(t, ['1', '2']);
    t.d.go('py');
    await t.last().reply(old);
    assert.strictEqual(await next(t, ['1', '2']), '2');
  });
  it('is counted once, also when the server offers a passed question again', async () => {
    const t = await opened('1', ['1', '2']);
    await answer(t, pass);
    t.d.go('js');
    await t.last().reply(list('1', ['1', '2']));
    await answer(t, pass);
    assert.deepStrictEqual([t.s.phase, t.s.passed], ['passed', ['1']]);
  });
});

describe('the HTML', () => {
  const BAD = '"><img src=x onerror=alert(1)>\'&';
  const had = {};
  before(() => {   // the helpers of the page, which the screen uses when it draws
    for (const k of ['esc', 'solutionHref', 'DIFF']) had[k] = globalThis[k];
    globalThis.esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
    globalThis.solutionHref = (lc) => `#/doc/PATTERNS/lc-${lc}`;
    globalThis.DIFF = { E: 'Easy', M: 'Med', H: 'Hard' };
  });
  after(() => { for (const k of Object.keys(had)) if (had[k] === undefined) delete globalThis[k]; else globalThis[k] = had[k]; });
  const q = { lc: '55', title: 'Jump Game', slug: 'jump-game', diff: 'M', prompt: 'Say why.', lang: 'js', token: '/*LINE*/', code: 'function f(a) {\n  for (;;) {\n    /*LINE*/\n  }\n}' };
  const state = (extra) => ({ phase: 'ask', q, line: '', result: null, trouble: '', passed: [], total: 20, ...extra });

  it('puts the input in the middle of the code, after the indentation, with a label', () => {
    const html = LINES.html.question(state({ line: BAD }));
    assert.match(html, />    <input [^>]*id="lnInput"[^>]*>/);
    assert.match(html, /<input [^>]*aria-label="The missing line, line 3"[^>]*aria-describedby="lnPrompt"/);
    assert.match(html, /value="&#34;&#62;&#60;img src=x onerror=alert\(1\)&#62;&#39;&#38;"/);
    assert.ok(html.indexOf('for (;;)') < html.indexOf('<input') && html.indexOf('<input') < html.lastIndexOf('}'));
    assert.match(html, /https:\/\/leetcode\.com\/problems\/jump-game\//);
    assert.match(html, /0 of 20 passed/);
    assert.match(html, /does not count as an attempt/);
  });
  it('does not link to the solution before the question is answered', () => {
    const s = state({ result: wrong.body });
    assert.doesNotMatch(LINES.html.question(s) + LINES.html.out(s), /PATTERNS/);
  });
  it('escapes everything that comes from the code, the line or the server', () => {
    const evil = { ...q, lc: BAD, title: BAD, slug: BAD, diff: BAD, prompt: BAD, code: `${BAD}\n/*LINE*/\n${BAD}` };
    const failing = { args: [BAD], expected: BAD, got: BAD };
    const calls = { args: [[BAD, BAD], ['get', 1]], expected: [BAD, 1], got: [BAD, BAD] };
    const made = [
      LINES.html.question(state({ q: evil, line: BAD })),
      ...['wrong', 'error', 'syntax', 'tle'].map((status) => LINES.html.out(state({ q: evil, result: { status, message: BAD, failing } }))),
      LINES.html.out(state({ q: { ...evil, code: `class T {\n/*LINE*/\n}` }, result: { status: 'wrong', message: BAD, failing: calls } })),
      ...['pass', 'revealed'].map((status) => LINES.html.out(state({ q: evil, phase: status === 'pass' ? 'passed' : 'shown', result: { status, answer: BAD, why: BAD } }))),
      LINES.html.out(state({ trouble: BAD })),
      LINES.html.screen(state({ q: null, phase: 'failed', trouble: BAD })),
    ];
    for (const html of made) assert.ok(!html.includes('<img') && html.includes('&#60;img'), html);
  });
  it('says in words if it passed', () => {
    assert.match(LINES.html.out(state({ phase: 'passed', result: pass.body })), /<b>Passed\.<\/b>[\s\S]*because[\s\S]*href="#\/doc\/PATTERNS\/lc-55"/);
    assert.match(LINES.html.out(state({ result: wrong.body })), /<b>Not passed\.<\/b> The result is wrong for this input\.[\s\S]*Input[\s\S]*Expected[\s\S]*Your result/);
    assert.match(LINES.html.out(state({ phase: 'shown', result: revealed.body })), /<b>Answer shown\.<\/b>[\s\S]*comes back later/);
    assert.match(LINES.html.out(state({ phase: 'checking' })), /Checking your line/);
  });
  it('shows an input and a result that are false, null or empty, and no result when there is none', () => {
    const out = (failing) => LINES.html.out(state({ result: { status: 'wrong', message: 'm', failing } }));
    assert.match(out({ args: [[], ''], expected: false, got: null }), /\[\], &#34;&#34;[\s\S]*false[\s\S]*null/);
    assert.doesNotMatch(out({ args: [1], expected: 2 }), /Your result|undefined/);
  });
  it('shows the calls of a class one by one, and marks the first wrong one in words', () => {
    const code = 'class TimeMap {\n/*LINE*/\n}';
    const failing = { args: [['set', 'a', 1], ['get', 'a', 1], ['get', 'a', 2]], expected: [null, 'x', 'y'], got: [null, '', ''] };
    const html = LINES.html.out(state({ q: { ...q, code }, result: { status: 'wrong', message: 'm', failing } }));
    assert.match(html, /set\(&#34;a&#34;, 1\)/);
    assert.strictEqual(html.split('<tr').length, 5);
    assert.strictEqual(html.split('first difference').length, 2);
    assert.match(html, /get\(&#34;a&#34;, 1\)[\s\S]*first difference[\s\S]*get\(&#34;a&#34;, 2\)/);
  });
  it('the last screen offers a new start, an old server asks for a restart', () => {
    assert.match(LINES.html.screen(state({ q: null, phase: 'done', passed: LCS, total: 6 })), /All 6 passed[\s\S]*id="lnAgain"[\s\S]*Start again/);
    assert.match(LINES.html.screen(state({ q: null, phase: 'old' })), /Restart the app to use this drill\./);
  });
});

// A page with only what the screen uses: elements with an id, found in the HTML, and one that has the focus. Requests
// wait in `sent` until the test answers them. press() does what a browser does when nothing stops it.
function browser() {
  const on = {}, sent = [], body = { id: '', dataset: { lang: 'js' } };
  let ids = {};
  const document = { body, activeElement: body, addEventListener: (type, fn) => { on[type] = fn; }, getElementById: (id) => ids[id] || null };
  const decode = (v) => v.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n));
  const element = (id, attrs) => {
    let html = '', disabled = false;
    const el = {
      id, readOnly: false, hidden: / hidden\b/.test(attrs), textContent: '', value: decode((attrs.match(/ value="([^"]*)"/) || [])[1] || ''),
      get innerHTML() { return html; }, set innerHTML(v) { html = v; },
      get disabled() { return disabled; },
      set disabled(v) { disabled = v; if (v && document.activeElement === el) document.activeElement = body; },   // a disabled button loses the focus
      focus() { if (!el.disabled && !el.hidden) document.activeElement = el; }, scrollIntoView() {},
    };
    return el;
  };
  // what is drawn replaces what was there, and the focus with it
  const main = () => {
    let html = '';
    const el = {
      contains: (x) => x === el || Object.values(ids).includes(x),
      get innerHTML() { return html; },
      set innerHTML(v) {
        html = v;
        if (el.contains(document.activeElement)) document.activeElement = body;
        ids = {};
        for (const [, attrs, id] of v.matchAll(/<\w+((?: [\w-]+(?:="[^"]*")?)*? id="(\w+)"[^>]*)>/g)) ids[id] = element(id, attrs);
      },
    };
    return el;
  };
  const request = (path, sentBody) => new Promise((resolve) => {
    sent.push({ path, body: sentBody, reply: async (r) => { resolve({ status: r.status, json: async () => r.body }); await new Promise(setImmediate); } });
  });
  const ctx = vm.createContext({
    document, window: { scrollTo() {} }, fetch: (path) => request(path), postJson: request,
    esc: (v) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), solutionHref: () => '', DIFF: {},
  });
  vm.runInContext(fs.readFileSync(require.resolve('./ui'), 'utf8') + ';globalThis.LINES = LINES;', ctx);
  const fire = (type, target, extra) => {
    let stopped = false;
    on[type]({ target, preventDefault() { stopped = true; }, ...extra });
    return !stopped;
  };
  const b = {
    document, body, main, sent, reloads: 0, view: main(), lines: ctx.LINES, last: () => sent.at(-1), el: (id) => ids[id] || null,
    focused: () => document.activeElement.id,
    submit() { if (fire('submit', { id: 'lnForm' })) b.reloads++; },
    click(id) { if (id === 'lnCheck') b.submit(); else fire('click', ids[id]); },
    type(text) { ids.lnInput.value = text; fire('input', ids.lnInput); },
    press(key, repeat = false) {
      const target = document.activeElement;
      if (!fire('keydown', target, { key, repeat }) || key !== 'Enter') return;
      if (target.id === 'lnInput') { if (!ids.lnCheck.disabled) b.submit(); } else if (target.id) b.click(target.id);
    },
  };
  return b;
}
// the drill is open at the first question
async function shown() {
  const b = browser();
  b.lines.open(b.view);
  await b.last().reply(list('1'));
  return b;
}

describe('the page', () => {
  it('asks in the language of the app, shows the question and puts the focus in the input', async () => {
    const b = browser();
    b.body.dataset.lang = 'py';
    b.lines.open(b.view);
    assert.strictEqual(b.last().path, '/api/lines?lang=py&seen=');
    assert.match(b.view.innerHTML, /Loading the question/);
    await b.last().reply(list('1'));
    assert.match(b.view.innerHTML, /P1/);
    assert.strictEqual(b.focused(), 'lnInput');
  });
  it('the form checks the line and does not reload the page', async () => {
    const b = await shown();
    b.type('x = 1');
    b.press('Enter');
    assert.strictEqual(b.reloads, 0);
    assert.deepStrictEqual([b.last().path, b.last().body.line], ['/api/lines/check', 'x = 1']);
  });
  it('the buttons show the answer and load the next question', async () => {
    const b = await shown();
    b.click('lnShow');
    assert.strictEqual(b.last().body.reveal, true);
    await b.last().reply(revealed);
    assert.match(b.el('lnOut').innerHTML, /Answer shown/);
    assert.deepStrictEqual([b.el('lnCheck').hidden, b.el('lnShow').hidden, b.el('lnNext').hidden], [true, true, false]);
    b.click('lnNext');
    await b.last().reply(list('2'));
    assert.match(b.view.innerHTML, /P2/);
  });
  it('keeps the typed line after a wrong answer, and when you come back from another page', async () => {
    const b = await shown();
    b.type('x = 2');
    b.press('Enter');
    await b.last().reply(wrong);
    assert.match(b.el('lnOut').innerHTML, /Not passed/);
    assert.deepStrictEqual([b.el('lnInput').value, b.el('lnInput').readOnly, b.focused()], ['x = 2', false, 'lnInput']);
    b.type('x = "3');   // not checked yet
    b.lines.leave();
    b.lines.open(b.main());
    assert.strictEqual(b.el('lnInput').value, 'x = "3');
  });
  it('gives the focus back to the Check button after a wrong answer', async () => {
    const b = await shown();
    b.el('lnCheck').focus();
    b.press('Enter');
    assert.strictEqual(b.focused(), '');
    await b.last().reply(wrong);
    assert.strictEqual(b.focused(), 'lnCheck');
  });
  it('moves the focus to Next after a pass, but not away from a text you write elsewhere', async () => {
    const b = await shown();
    b.press('Enter');
    await b.last().reply(pass);
    assert.strictEqual(b.focused(), 'lnNext');

    const c = await shown();
    c.press('Enter');
    c.document.activeElement = { id: 'notes' };
    await c.last().reply(pass);
    assert.strictEqual(c.focused(), 'notes');
  });
  it('ignores Enter while it is held down', async () => {
    const b = await shown();
    b.press('Enter', true);
    assert.strictEqual(b.sent.length, 1, 'no check');
    b.press('Enter');
    await b.last().reply(pass);
    b.press('Enter', true);
    assert.strictEqual(b.sent.length, 2, 'no next question');
    b.press('Enter');
    assert.strictEqual(b.sent.length, 3);
  });
  it('draws nothing after you left, and shows what happened when you come back', async () => {
    const b = await shown();
    b.press('Enter');
    await b.last().reply(pass);
    b.press('Enter');
    b.lines.leave();
    b.view.innerHTML = 'the notebook';
    await b.last().reply(list('2'));
    assert.strictEqual(b.view.innerHTML, 'the notebook');
    const again = b.main();
    b.lines.open(again);
    assert.match(again.innerHTML, /P2[\s\S]*1 of 6 passed|1 of 6 passed[\s\S]*P2/);
  });
  it('keeps the running session when it is opened again', async () => {
    const b = await shown();
    b.press('Enter');
    await b.last().reply(pass);
    b.lines.leave();
    const again = b.main();
    b.lines.open(again);
    assert.strictEqual(b.sent.length, 2, 'no new question');
    assert.match(again.innerHTML, /P1/);
    assert.match(b.el('lnOut').innerHTML, /Passed/);
  });
  it('asks for a new question when the language changes, also when that happened on another page', async () => {
    const b = await shown();
    b.lines.setLang('js');
    assert.strictEqual(b.sent.length, 1, 'the same language');
    b.lines.setLang('py');
    assert.strictEqual(b.last().path, '/api/lines?lang=py&seen=1');
    await b.last().reply(list('2'));
    assert.match(b.view.innerHTML, /P2/);

    b.lines.leave();
    b.lines.setLang('js');
    assert.strictEqual(b.sent.length, 2, 'not while another page is open');
    b.body.dataset.lang = 'js';
    b.lines.open(b.main());
    assert.strictEqual(b.last().path, '/api/lines?lang=js&seen=1,2');
  });
});
