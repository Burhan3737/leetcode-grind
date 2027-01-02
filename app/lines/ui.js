// The screen of the critical-line drill (#/lines): a working solution with one line missing. You type the line, and the
// server runs it against tests (app/lines/lines.js).
// Loaded by app/index.html before its own script; it uses that page's helpers (esc, postJson, solutionHref, DIFF) at call
// time. The session is kept in memory only: a reload starts a new one, and nothing goes into your log.
const LINES = (() => {
  const GAP = 3;   // a question you did not pass comes back after this many others

  // ================================================================ the session (no page here, so tests can run it)
  // api(path, body) gives { status, body }, with status 0 when there is no answer. changed() is called after every change.
  //   phase: new | loading | failed | old (the server does not know the drill) | done, and with a question q:
  //          ask | checking | opening (the answer) | passed | shown
  function drill(api, changed = () => {}) {
    const empty = () => ({
      phase: 'new', lang: 'js', q: null, line: '', result: null, trouble: '', moving: false,
      total: 0, passed: [], turn: 0,
      seen: [],   // problem numbers, the last one asked at the end
      back: [],   // { lc, at }: asked in turn `at` and not passed, so it comes again
    });
    const s = empty();
    let ticket = 0;
    // null for a late reply: something newer was asked in the meantime
    const ask = async (path, body) => {
      const mine = ++ticket;
      const r = await api(path, body);
      return mine === ticket ? r : null;
    };
    const isOld = (r) => r.status === 404 && !r.body.status;
    const problem = (r) => {
      if (!r.status) return 'The app does not answer. If it was closed, start it again. Then try once more.';
      if (r.status === 429) return 'Another check is still running. Wait a few seconds, then try again.';
      return r.body.message || r.body.error || `The app sent a reply that this page cannot use (${r.status}). Try again.`;
    };

    // the open question comes again, unless you passed it
    function putBack() {
      if (s.q && !s.passed.includes(s.q.lc) && !s.back.some((b) => b.lc === s.q.lc)) s.back.push({ lc: s.q.lc, at: s.turn });
    }
    function becomeOld() {
      putBack();
      Object.assign(s, { phase: 'old', q: null });
    }
    function pick(offered) {
      const last = s.seen[s.seen.length - 1];
      const waiting = s.back.filter((b) => b.lc !== last);
      const due = waiting.find((b) => s.turn + 1 - b.at > GAP);
      if (due) return due.lc;
      const fresh = s.total > s.passed.length + s.back.length;
      return fresh ? offered : (waiting[0] || s.back[0]).lc;
    }
    // the next question: at the start, after Next, and when the language changed
    async function go(lang) {
      if (s.moving && lang === s.lang) return;
      s.lang = lang;
      s.trouble = '';
      if (s.total && s.passed.length === s.total) {
        ticket++;
        Object.assign(s, { phase: 'done', q: null, result: null, moving: false });
        return changed();
      }
      putBack();
      if (s.q && s.q.lang !== lang) s.q = null;   // its code is in the other language
      if (!s.q) Object.assign(s, { phase: 'loading', line: '', result: null });
      s.moving = true;
      changed();
      const r = await ask(`?lang=${lang}&seen=${s.seen}`);
      if (!r) return;
      s.moving = false;
      if (isOld(r)) becomeOld();
      else if (r.status !== 200 || !Array.isArray(r.body.items)) {
        s.trouble = problem(r);
        if (!s.q) s.phase = 'failed';
      } else {
        s.total = r.body.items.length;
        const lc = pick(r.body.next);
        s.back = s.back.filter((b) => b.lc !== lc);
        s.seen = s.seen.filter((x) => x !== lc).concat(lc);
        s.turn++;
        Object.assign(s, { phase: 'ask', q: { ...r.body.items.find((i) => i.lc === lc), lang }, line: '', result: null });
      }
      changed();
    }
    async function send(phase, body) {
      Object.assign(s, { phase, result: null, trouble: '' });
      changed();
      const r = await ask('/check', { lang: s.q.lang, lc: s.q.lc, ...body });
      if (!r) return;
      const status = r.status === 200 ? r.body.status : '';
      s.phase = 'ask';
      if (isOld(r)) becomeOld();
      else if (status === 'pass') {
        s.phase = 'passed';
        s.result = r.body;
        if (!s.passed.includes(s.q.lc)) s.passed.push(s.q.lc);
      }
      else if (status === 'revealed') { s.phase = 'shown'; s.result = r.body; }
      else if (['wrong', 'error', 'syntax', 'tle'].includes(status)) s.result = r.body;
      else if (status === 'no-python') s.trouble = 'Python was not found on this computer. Install Python 3 and restart the app, or press JS at the top of the page.';
      else s.trouble = problem(r);
      changed();
    }
    return {
      s, go,
      check(line) { if (s.phase === 'ask') { s.line = line; send('checking', { line }); } },
      reveal() { if (s.phase === 'ask' || s.phase === 'checking') send('opening', { reveal: true }); },
      again() { Object.assign(s, empty(), { lang: s.lang }); go(s.lang); },
    };
  }

  // ================================================================ the HTML
  const INTRO = `<h2 class="sec">Critical line</h2>
    <p class="sub">One line is missing from a working solution. Type it, and the app runs it against tests. This drill does not count as an attempt, and nothing is saved.</p>`;
  const json = (v) => esc(JSON.stringify(v));
  const count = (s) => `${s.passed.length} of ${s.total} passed`;

  function question(s) {
    const q = s.q, lines = q.code.split('\n');
    const blank = lines.findIndex((l) => l.includes(q.token));
    const indent = lines[blank].indexOf(q.token);
    const input = `<input type="text" id="lnInput" style="--in:${indent}" value="${esc(s.line)}" placeholder="the missing line" aria-label="The missing line, line ${blank + 1}" aria-describedby="lnPrompt" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false">`;
    const code = lines.map((l, i) => `<span class="ln-row">${i === blank ? esc(l.slice(0, indent)) + input : esc(l)}\n</span>`).join('');
    return `<div class="ln">${INTRO}
      <p class="ln-count" id="lnCount">${count(s)}</p>
      <h3 class="ln-title">${esc(q.lc)}. ${esc(q.title)} <span class="diff ${esc(q.diff)}">${esc(DIFF[q.diff] || q.diff)}</span>
        <a href="https://leetcode.com/problems/${esc(q.slug)}/" target="_blank" rel="noopener">Read on LeetCode</a></h3>
      <p id="lnPrompt">${esc(q.prompt)}</p>
      <form id="lnForm">
        <div class="ln-box"><pre class="ln-code" tabindex="0" role="region" aria-label="The solution, with one line missing">${code}</pre></div>
        <div class="ln-acts">
          <button class="btn solid" type="submit" id="lnCheck">Check</button>
          <button class="btn" type="button" id="lnShow">Show answer</button>
          <button class="btn solid" type="button" id="lnNext" hidden>Next</button>
        </div>
      </form>
      <div class="ln-out" id="lnOut" role="status"></div>
    </div>`;
  }

  // the first input that failed: for a class it is a list of calls
  function failingHtml({ args, expected, got }, isClass) {
    const has = got !== undefined;
    if (!isClass) {
      const row = (name, value) => `<dt>${name}</dt><dd><pre class="ln-io">${value}</pre></dd>`;
      return `<dl class="ln-kv">${row('Input', args.map(json).join(', '))}${row('Expected', json(expected))}${has ? row('Your result', json(got)) : ''}</dl>`;
    }
    const wrong = has ? args.findIndex((_, i) => JSON.stringify(expected[i]) !== JSON.stringify(got[i])) : -1;
    const rows = args.map(([name, ...rest], i) => `<tr${i === wrong ? ' class="bad"' : ''}><td><code>${esc(name)}(${rest.map(json).join(', ')})</code></td><td><code>${json(expected[i])}</code></td>${has ? `<td><code>${json(got[i])}</code>${i === wrong ? ' <b>first difference</b>' : ''}</td>` : ''}</tr>`).join('');
    return `<div class="ln-scroll"><table class="ln-calls"><tr><th scope="col">Call</th><th scope="col">Expected</th>${has ? '<th scope="col">Your result</th>' : ''}</tr>${rows}</table></div>`;
  }
  function solutionHtml(s, label) {
    const href = solutionHref(s.q.lc);
    return `<p class="ln-lbl">${label}</p><pre class="ln-io">${esc(s.result.answer)}</pre><p>${esc(s.result.why)}</p>
      ${href ? `<p><a href="${esc(href)}">Worked solution in the guide</a></p>` : ''}`;
  }
  // what stands under the buttons: the result, or why there is none
  function out(s) {
    const trouble = s.trouble ? `<p class="ln-head warn">${esc(s.trouble)}</p>` : '';
    if (s.phase === 'checking') return '<p class="ln-head">Checking your line. An endless loop can take up to 10 seconds.</p>';
    if (s.phase === 'opening') return '<p class="ln-head">Getting the answer.</p>';
    const r = s.result;
    if (!r) return trouble;
    if (r.status === 'pass') return `${trouble}<p class="ln-head ok"><b>Passed.</b> Your line passes every test.</p>${solutionHtml(s, 'The line in our solution')}`;
    if (r.status === 'revealed') return `${trouble}<p class="ln-head"><b>Answer shown.</b> It does not count as passed, so this question comes back later.</p>${solutionHtml(s, 'The missing line')}`;
    return `${trouble}<p class="ln-head bad"><b>Not passed.</b> ${esc(r.message)}</p>${r.failing ? failingHtml(r.failing, /^class /m.test(s.q.code)) : ''}`;
  }
  // the screens without a question
  function screen(s) {
    if (s.phase === 'old') return '<p class="empty">Restart the app to use this drill.</p>';
    if (s.phase === 'failed') return `<div class="ln">${INTRO}<p class="ln-head warn" role="alert">${esc(s.trouble)}</p><p><button class="btn solid" type="button" id="lnRetry">Try again</button></p></div>`;
    if (s.phase === 'done') return `<div class="ln">${INTRO}<p class="ln-head ok" role="status"><b>All ${s.total} passed.</b> That is every question in this drill.</p><p><button class="btn solid" type="button" id="lnAgain">Start again</button></p></div>`;
    return `<div class="ln">${INTRO}<p class="sub" role="status">Loading the question.</p></div>`;
  }

  // ================================================================ the page
  let root = null;      // the page's <main> while the drill is open
  let drawn = '';       // which screen or question stands there now
  const el = (id) => document.getElementById(id);
  const appLang = () => (document.body.dataset.lang === 'py' ? 'py' : 'js');
  const d = drill(async (path, body) => {
    try {
      const r = await (body ? postJson('/api/lines' + path, body) : fetch('/api/lines' + path));
      return { status: r.status, body: (await r.json().catch(() => null)) || {} };
    } catch { return { status: 0, body: {} }; }
  }, draw);
  const s = d.s;

  function draw() {
    if (!root) return;   // you went to another page; open() draws what happened in the meantime
    const now = s.q ? 'question ' + s.turn : s.phase;
    const isNew = now !== drawn;
    if (isNew) { root.innerHTML = s.q ? question(s) : screen(s); drawn = now; window.scrollTo(0, 0); }
    if (s.q) update(isNew);
    else focusOn(el('lnRetry') || el('lnAgain'));
  }
  function focusOn(target) { if (target) target.focus(); }

  let used = '';        // the control that had the focus before the check: a disabled button loses it
  function update(isNew) {
    const open = s.phase === 'ask', answered = s.phase === 'passed' || s.phase === 'shown';
    const active = document.activeElement;
    // not while you type somewhere else, such as in the notes of the timer
    const free = !active || active === document.body || root.contains(active);
    if (!open && !answered && active && root.contains(active)) used = active.id;
    el('lnCount').textContent = count(s);
    el('lnInput').readOnly = !open;
    el('lnCheck').disabled = !open;
    el('lnShow').disabled = s.phase === 'opening';
    el('lnCheck').hidden = el('lnShow').hidden = answered;
    el('lnNext').hidden = !answered;
    const html = out(s), box = el('lnOut');
    if (box.innerHTML !== html) box.innerHTML = html;
    // a new question starts at the top, with the text to read; the page moves to the input when you type
    if (isNew && !answered) el('lnInput').focus({ preventScroll: true });
    else if (isNew) focusOn(el('lnNext'));
    else if (answered && free) focusOn(el('lnNext'));
    else if (open && (!active || active === document.body)) focusOn(el(used) || el('lnInput'));
    if (!isNew && html) box.scrollIntoView({ block: 'nearest' });
  }

  if (typeof document !== 'undefined') listen();
  function listen() {
    document.addEventListener('input', (e) => { if (e.target.id === 'lnInput') s.line = e.target.value; });
    document.addEventListener('submit', (e) => { if (e.target.id === 'lnForm') { e.preventDefault(); d.check(el('lnInput').value); } });
    document.addEventListener('click', (e) => {
      const id = e.target.id;
      if (id === 'lnShow') d.reveal();
      else if (id === 'lnNext' || id === 'lnRetry') d.go(s.lang);
      else if (id === 'lnAgain') d.again();
    });
    // Enter held down must not check the line and then press Next at once
    document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.repeat && root && root.contains(e.target)) e.preventDefault(); });
  }

  // the app calls these: at #/lines, when you go to another page, and when the language setting changes
  function open(main) {
    root = main;
    drawn = '';
    if (['new', 'old', 'failed'].includes(s.phase) || s.lang !== appLang()) d.go(appLang());
    else draw();
  }
  function leave() { root = null; }
  function setLang(lang) { if (root && lang !== s.lang) d.go(lang); }

  return { open, leave, setLang, drill, html: { question, out, screen } };
})();

if (typeof module !== 'undefined') module.exports = LINES;
