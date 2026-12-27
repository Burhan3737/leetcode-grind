// The OA simulator's page (#/oa): pick a platform, wait while the test is written, take it, read the report.
// Loaded by app/index.html before its own script; it uses that page's helpers (esc, md, toast, postJson) at call time.
const OA = (() => {
  let root = null;            // the page's <main>
  let home = null;            // { platforms, sessions }
  let s = null;               // the open session, as the server shows it
  let seq = 0;                // guards against a slow answer arriving after you moved on
  let poll = null;
  let clock = null;
  let skew = 0;               // server clock minus this computer's clock
  const pick = { platform: 'codesignal', format: '', lang: '' };

  const q$ = (sel) => root && root.querySelector(sel);
  const get = async (path) => { const r = await fetch('/api/oa/' + path); const j = await r.json().catch(() => ({})); return { ok: r.ok, status: r.status, ...j }; };
  const post = async (action, body) => {
    try { const r = await postJson('/api/oa/' + action, body); const j = await r.json().catch(() => ({})); return { ok: r.ok, status: r.status, ...j }; } catch { return { ok: false, error: 'The app is not answering. Is the server running?' }; }
  };
  const take = (session) => { s = session; skew = session.now - Date.now(); return s; };
  const mmss = (ms) => { const t = Math.max(0, Math.ceil(ms / 1000)); const h = Math.floor(t / 3600); return `${h ? h + ':' : ''}${String(Math.floor((t % 3600) / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; };
  const mins = (ms) => (ms < 60000 ? `${Math.round(ms / 1000)} s` : `${Math.round(ms / 60000)} min`);
  const LANG = { js: 'JavaScript', py: 'Python 3' };

  // ================================================================ routing
  async function open(el, parts) {
    root = el;
    const mine = ++seq;
    stopAll();
    if (parts[0] === 't' && parts[1]) {
      const r = await get('session?id=' + encodeURIComponent(decodeURIComponent(parts[1])));
      if (mine !== seq) return;
      if (!r.ok) { root.innerHTML = `<p class="empty">That test was not found. <a href="#/oa">Back to the simulator</a></p>`; return; }
      take(r.session);
      draw();
      return;
    }
    s = null;
    const [r] = await Promise.all([get('home'), agentStatus ? null : fetchAgentStatus(false)]);
    if (mine !== seq) return;
    home = r;
    drawHome();
    window.scrollTo(0, 0);
  }
  function stopAll() {
    clearTimeout(poll); clearInterval(clock);
    if (exam.on) exam.stop();
    document.body.classList.remove('oa-running');
  }
  function leave() { if (root) { seq++; stopAll(); } }
  const TAKING = ['preparing', 'grading'];
  function draw() {
    if (s.state === 'running') { exam.start(); return; }
    if (exam.on) exam.stop();
    document.body.classList.remove('oa-running');
    root.innerHTML = s.state === 'finished' ? reportHtml() : waitHtml();
    if (TAKING.includes(s.state) && !s.gradeError) pollSoon();
    if (s.state === 'finished') { window.scrollTo(0, 0); if (!s.debrief) getDebrief(); }
  }
  function pollSoon() {
    clearTimeout(poll);
    const mine = seq;
    poll = setTimeout(async () => {
      const r = await get('session?id=' + encodeURIComponent(s.id)).catch(() => null);
      if (mine !== seq) return;
      if (r && r.ok) { take(r.session); draw(); } else pollSoon();
    }, 2000);
  }

  // ================================================================ the picker
  function drawHome() {
    if (!home.ok) { root.innerHTML = '<p class="empty">Could not load the simulator. Restart the app and try again.</p>'; return; }
    const p = home.platforms.find((x) => x.id === pick.platform) || home.platforms[0];
    pick.platform = p.id;
    const f = p.formats.find((x) => x.id === pick.format) || p.formats[0];
    pick.format = f.id;
    if (!pick.lang) pick.lang = document.body.dataset.lang === 'py' ? 'py' : 'js';
    const signedIn = agentStatus && agentStatus.signedIn;
    const cards = home.platforms.map((x) => `<label class="oa-plat" style="--pf:${x.accent}"><input type="radio" name="oa-platform" value="${x.id}" ${x.id === p.id ? 'checked' : ''}>
      <span><b>${esc(x.name)}</b><small>${x.formats.map((y) => `${y.questions.length > 1 ? `${y.questions.length} questions, ` : ''}${y.minutes} min`).slice(0, 2).join(' · ')}</small></span></label>`).join('');
    const formats = p.formats.map((x) => `<label class="oa-fmt"><input type="radio" name="oa-format" value="${x.id}" ${x.id === f.id ? 'checked' : ''}><span><b>${esc(x.name)}</b><small>${esc(x.desc)}</small></span></label>`).join('');
    const past = home.sessions.map((x) => `<tr><td><a href="#/oa/t/${esc(x.id)}">${esc(x.name)}</a></td><td>${esc(new Date(x.createdAt).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }))}</td>
      <td>${esc({ preparing: 'Being written', ready: 'Ready to start', failed: 'Could not be written', running: 'In progress', grading: 'Grading', finished: x.score }[x.state] || '')}</td><td>${x.usedMs ? mins(x.usedMs) : ''}</td>
      <td><button class="btn small ghost" type="button" data-oa-delete="${esc(x.id)}" aria-label="Delete ${esc(x.name)}">Delete</button></td></tr>`).join('');
    root.innerHTML = `<div class="oa-home">
      <h2 class="sec">OA Simulator</h2>
      <p class="sub">Pick a platform. Claude writes a new test in that platform's format, checks it, and then you take it on the clock. The questions are general: nothing about you or your log is used.</p>
      ${signedIn ? '' : agentSignIn()}
      <div class="oa-pick" style="--pf:${p.accent}">
        <fieldset class="oa-plats"><legend class="vh">Platform</legend>${cards}</fieldset>
        <div class="oa-detail">
          <h3>${esc(p.name)}</h3><p>${esc(p.blurb)}</p>
          <fieldset class="oa-fmts"><legend>Test</legend>${formats}</fieldset>
          <fieldset class="oa-langs"><legend>Language</legend>${['js', 'py'].map((l) => `<label><input type="radio" name="oa-lang" value="${l}" ${l === pick.lang ? 'checked' : ''}><span>${LANG[l]}</span></label>`).join('')}<small>You can switch during the test.</small></fieldset>
          <p class="gacts"><button class="btn solid" type="button" id="oaCreate" ${signedIn ? '' : 'disabled'}>Prepare this test</button><span class="sub" id="oaCreateNote">Writing and checking it takes a few minutes. The clock starts later, when you say so.</span></p>
          <h4>How this platform works</h4><ul>${p.rules.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
          <h4>How close this is</h4>
          <dl class="oa-basis"><dt>From official pages</dt><dd>${esc(f.basis.official)}</dd><dt>From candidate reports</dt><dd>${esc(f.basis.reported)}</dd><dt>Assumed</dt><dd>${esc(f.basis.assumed)}</dd></dl>
          <p class="sub"><a href="#/doc/OA_PLATFORMS">Research and sources</a>. Not affiliated with ${esc(p.name)}.</p>
        </div>
      </div>
      ${past ? `<h2 class="sec">Your tests</h2><div class="oa-scroll"><table class="oa-past"><thead><tr><th>Test</th><th>Created</th><th>Result</th><th>Time used</th><th><span class="vh">Actions</span></th></tr></thead><tbody>${past}</tbody></table></div>` : ''}
    </div>`;
  }

  // ================================================================ before the test, and while it is graded
  function waitHtml() {
    const head = `<p class="sub"><a href="#/oa">← OA Simulator</a></p><h2 class="sec">${esc(s.name)}</h2>`;
    const prep = `<ol class="oa-prep">${s.prep.map((p) => `<li class="${p.note === 'Ready' ? 'ok' : p.note === 'Failed' ? 'bad' : ''}"><b>${esc(p.label)}</b><span>${esc(p.note)}</span></li>`).join('')}</ol>`;
    if (s.state === 'grading' && s.gradeError) return `<div class="oa-wait">${head}<p class="banner">Your code could not be graded: ${esc(s.gradeError)}</p><p>Your answers are saved.</p><p class="gacts"><button class="btn solid" type="button" data-oa-act="regrade">Try again</button><button class="btn" type="button" data-oa-act="delete">Delete it</button></p></div>`;
    if (s.state === 'grading') return `<div class="oa-wait">${head}<p>Running every hidden test on your code…</p></div>`;
    if (s.state === 'preparing') return `<div class="oa-wait">${head}<p>Claude is writing your test. Every question is run in the sandbox and solved a second time by a separate solver that only sees the statement, so the hidden tests can be trusted.</p>${prep}<p class="sub">You can leave this page; the test will be waiting in your list.</p></div>`;
    if (s.state === 'failed') return `<div class="oa-wait">${head}<p class="banner">Part of this test could not be written: ${esc(s.why)}.</p>${prep}${s.needLogin ? agentSignIn() : ''}<p class="gacts"><button class="btn solid" type="button" data-oa-act="retry">Try again</button><button class="btn" type="button" data-oa-act="delete">Delete it</button></p><p class="sub">Finished questions are kept; only the missing ones are written again.</p></div>`;
    const info = home && home.platforms && home.platforms.find((x) => x.id === s.platform);
    return `<div class="oa-wait">${head}
      <p>Your test is ready: ${s.prep.length > 1 ? `${s.prep.length} questions, ` : ''}<b>${s.minutes} minutes</b>${s.nav === 'linear' ? ' in total, with a separate clock for each question and no going back' : ''}. The clock starts when you press Start and does not pause, even if you close the page.</p>
      <div id="oaRules">${info ? rulesHtml(info) : ''}</div>
      <label class="oa-check"><input type="checkbox" id="oaFull" checked> Full screen, like a proctored test</label>
      <p class="sub">Leaving the tab, leaving full screen and pasting from outside are noted and shown in your report. Nothing is recorded with your camera, and nothing leaves this computer except what Claude needs to write the test and the debrief.</p>
      <p class="gacts"><button class="btn solid" type="button" data-oa-act="begin">Start the test</button><button class="btn ghost" type="button" data-oa-act="delete">Delete it</button></p></div>`;
  }
  const rulesHtml = (p) => `<ul>${p.rules.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>`;
  async function fillRules() {      // opened straight from a link: the platform list is not loaded yet
    if (home && home.ok) return;
    const r = await get('home').catch(() => null);
    if (r && r.ok) { home = r; const el = q$('#oaRules'); const p = s && home.platforms.find((x) => x.id === s.platform); if (el && p) el.innerHTML = rulesHtml(p); }
  }

  // ================================================================ the question statement, in each platform's layout
  const code = (v) => `<code>${esc(typeof v === 'string' ? v : JSON.stringify(v))}</code>`;
  const J = (v) => JSON.stringify(v);
  const pre = (t) => `<pre class="oa-io">${esc(t)}</pre>`;
  const list = (items) => (items && items.length ? `<ul>${items.map((c) => `<li>${inline(c)}</li>`).join('')}</ul>` : '');
  const secs = (ms) => `${ms / 1000} second${ms === 1000 ? '' : 's'}`;
  const sampleArgs = (q, e) => q.params.map((p, i) => `${p.name} = ${J(e.args[i])}`);
  const signature = (q, lang) => (lang === 'py' ? `def ${q.fn}(${q.params.map((p) => p.name).join(', ')})` : `function ${q.fn}(${q.params.map((p) => p.name).join(', ')});`);
  // a single line is plain text: "- does nothing" is about the key "-", not a list
  const why = (e) => { const t = String(e.explanation || '').trim(); return !t ? '' : t.includes('\n') ? md(t) : `<p>${inline(t)}</p>`; };
  const lower = (t) => String(t || '').replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase());

  // HackerRank shows a sample as raw stdin next to what each line means: an array is its size and then one element per
  // line, a 2D array its rows, its columns and then one row per line. -> { rows: [[stdin, meaning]], words: [...] } per
  // example, or null when a value has no such form (then the page shows name = value)
  const HR_ONE = /^(int|integer|long|string|boolean)$/i;
  function hrStdin(q, e) {
    const free = ['n', 'm', 'p', 'k', 't', 'u', 'v', 'w', 'x', 'y', 'z'].filter((c) => !q.params.some((p) => p.name === c));
    const rows = [];
    const words = [];
    const one = (v) => (['string', 'number', 'boolean'].includes(typeof v) && !/[\r\n]/.test(v) ? String(v) : null);
    const spaced = (v) => (Array.isArray(v) ? `[${v.map(spaced).join(', ')}]` : J(v));
    const brief = (v) => { const t = spaced(v); return t.length > 70 ? `${t.slice(0, 66).replace(/,[^,]*$/, ',')} ...]` : t; };
    for (const [i, p] of q.params.entries()) {
      const v = e.args[i];
      const m = String(p.type).trim().match(/^([a-z]+)((?:\[\]){0,2})$/i);
      if (!m || !HR_ONE.test(m[1])) return null;
      const line = words.length ? 'The next line' : 'The first line';
      const what = { s: 'a string', b: 'true or false' }[m[1][0].toLowerCase()] || 'an integer';
      if (!m[2]) {
        if (one(v) === null) return null;
        rows.push([one(v), `${p.name} = ${J(v)}`]);
        words.push(`${line} contains ${what}, \`${p.name}\`.`);
        continue;
      }
      if (!Array.isArray(v) || !free.length) return null;
      const n = free.shift();
      if (m[2] === '[]') {
        if (v.some((x) => one(x) === null)) return null;
        rows.push([String(v.length), `${p.name}[] size ${n} = ${v.length}${v.length ? '' : `, ${p.name} = []`}`]);
        v.forEach((x, k) => rows.push([one(x), k ? '' : `${p.name} = ${brief(v)}`]));
        words.push(`${line} contains an integer, \`${n}\`, the size of the array \`${p.name}\`. Each of the next \`${n}\` lines contains ${what}, \`${p.name}[i]\`.`);
        continue;
      }
      if (!free.length) return null;
      const c = free.shift();
      const wide = v.length ? (Array.isArray(v[0]) ? v[0].length : -1) : 0;
      // rows of different lengths, or texts with spaces in them, cannot be read back from one line
      if (v.some((row) => !Array.isArray(row) || row.length !== wide || row.some((x) => one(x) === null || (typeof x === 'string' && !/^\S+$/.test(x))))) return null;
      rows.push([String(v.length), `${p.name}[][] rows ${n} = ${v.length}`], [String(wide), `${p.name}[][] columns ${c} = ${wide}${v.length ? '' : `, ${p.name} = []`}`]);
      v.forEach((row, k) => rows.push([row.map(one).join(' '), k ? '' : `${p.name} = ${brief(v)}`]));
      words.push(`${line} contains an integer, \`${n}\`, the number of rows in \`${p.name}\`.`, `The next line contains an integer, \`${c}\`, the number of columns.`, `Each of the next \`${n}\` lines contains one row: \`${c}\` values separated by spaces.`);
    }
    return { rows, words };
  }
  function hrSample(rows) {
    const w = Math.min(28, Math.max(8, ...rows.map(([a]) => a.length)));
    const line = (a, arrow, b) => (b ? `${a.padEnd(w)}  ${arrow}  ${b}` : a);
    return `<pre class="oa-io oa-stdin">${esc([line('STDIN', ' ', 'Function'), line('-----', ' ', '--------'), ...rows.map(([a, b]) => line(a, '→', b))].join('\n'))}</pre>`;
  }

  const LAYOUT = {
    codesignal: (q) => `${md(q.statement)}<h4>Example${q.examples.length > 1 ? 's' : ''}</h4>
      <ul>${q.examples.map((e) => `<li>For ${sampleArgs(q, e).map((a) => code(a)).join(', ')}, the output should be<br>${code(`${q.fn}(${q.params.map((p) => p.name).join(', ')}) = ${J(e.out)}`)}.${why(e)}</li>`).join('')}</ul>
      <h4>Input / Output</h4><ul class="oa-spec"><li><b>[execution time limit]</b> ${secs(s.limits.js)} (js), ${secs(s.limits.py)} (py3)</li>${q.params.map((p) => `<li><b>[input]</b> ${esc(p.type)} ${esc(p.name)}<br>${inline(p.desc)}</li>`).join('')}
      <li><i>Guaranteed constraints:</i>${list(q.constraints)}</li><li><b>[output]</b> ${esc(q.returns.type)}<br>${inline(q.returns.desc)}</li></ul>`,
    hackerrank: (q) => {
      const [first] = q.examples;
      const cases = q.examples.slice(1).concat(q.examples.length > 1 ? [] : [first]);
      const raw = cases.map((e) => hrStdin(q, e));
      const asStdin = raw.every(Boolean);
      const format = asStdin ? `<details><summary>Input Format For Custom Testing</summary><p>On HackerRank, custom input is typed as plain lines in this order. (The custom input box here takes one value per parameter instead.)</p><ul>${raw[0].words.map((w) => `<li>${inline(w)}</li>`).join('')}</ul></details>` : '';
      const io = (e, i) => `<details ${i ? '' : 'open'}><summary>Sample Case ${i}</summary><h5>Sample Input ${i}</h5>${asStdin ? hrSample(raw[i].rows) : pre(sampleArgs(q, e).join('\n'))}<h5>Sample Output ${i}</h5>${pre(typeof e.out === 'string' ? e.out : J(e.out))}<h5>Explanation ${i}</h5>${why(e)}</details>`;
      return `${md(q.statement)}<h4>Example</h4><p>${sampleArgs(q, first).map((a) => code(a)).join('<br>')}</p>${why(first)}
        <h4>Function Description</h4><p>Complete the function <i>${esc(q.fn)}</i> in the editor${q.type === 'bugfix' ? '. The code given there is incorrect: fix it' : ' below'}.</p>
        <p><i>${esc(q.fn)}</i> has the following parameter${q.params.length > 1 ? 's' : ''}:</p><ul class="oa-spec">${q.params.map((p) => `<li>${code(`${p.type} ${p.name}`)}: ${inline(p.desc)}</li>`).join('')}</ul>
        <h4>Returns</h4><p>${code(q.returns.type)}: ${inline(q.returns.desc)}</p><h4>Constraints</h4>${list(q.constraints)}${format}${cases.map(io).join('')}`;
    },
    codility: (q, lang) => `${md(q.statement)}<p>Write a function:</p>${pre(signature(q, lang))}<p>that, ${/^given\b/i.test(q.returns.desc) ? '' : `given ${q.params.map((p) => code(p.name)).join(', ')}, returns `}${inline(lower(q.returns.desc)).replace(/\.?$/, '.')}</p>
      ${q.examples.map((e, i) => `<p>${i ? 'Given' : 'For example, given'} ${sampleArgs(q, e).map((a) => code(a)).join(', ')}, the function should return ${code(J(e.out))}.</p>${why(e)}`).join('')}
      <p>Write an efficient algorithm for the following assumptions:</p>${list(q.constraints)}`,
    hackerearth: (q) => `${md(q.statement)}<h4>Input format</h4>${md(q.inputFormat)}<h4>Output format</h4>${md(q.outputFormat)}<h4>Constraints</h4>${list(q.constraints)}
      ${q.examples.map((e) => `<div class="oa-pair"><div><h5>Sample input</h5>${pre(e.args[0])}</div><div><h5>Sample output</h5>${pre(e.out)}</div></div><h5>Explanation</h5>${why(e)}`).join('')}<p class="oa-lim">Time limit: ${secs(s.limits.js)} (JavaScript), ${secs(s.limits.py)} (Python)</p>`,
    hirevue: (q) => `<h4>Programming challenge description</h4>${md(q.statement)}<h4>Input</h4>${md(q.inputFormat)}<h4>Output</h4>${md(q.outputFormat)}<h4>Constraints</h4>${list(q.constraints)}
      ${q.examples.map((e, i) => `<h5>Test ${i + 1}</h5><div class="oa-pair"><div><h5>Test input</h5>${pre(e.args[0])}</div><div><h5>Expected output</h5>${pre(e.out)}</div></div>${why(e)}`).join('')}`,
    coderpad: (q) => `${md(q.statement)}<h4>Implementation</h4><p>Implement the function ${code(`${q.fn}(${q.params.map((p) => p.name).join(', ')})`)}:</p><ul class="oa-spec">${q.params.map((p) => `<li>${code(p.name)} (${esc(p.type)}): ${inline(p.desc)}</li>`).join('')}<li>Returns ${code(q.returns.type)}: ${inline(q.returns.desc)}</li></ul>
      <h4>Constraints</h4>${list(q.constraints)}${q.examples.map((e, i) => `<h4>Example${q.examples.length > 1 ? ` ${i + 1}` : ''}</h4>${pre(`${sampleArgs(q, e).join('\n')}\nresult = ${J(e.out)}`)}${why(e)}`).join('')}`,
    coderbyte: (q) => `${md(q.statement)}<h4>Constraints</h4>${list(q.constraints)}<h4>Examples</h4>${q.examples.map((e) => `${pre(`Input: ${sampleArgs(q, e).join(', ')}\nOutput: ${J(e.out)}`)}${why(e)}`).join('')}`,
    class: (q, lang, it) => {
      const L = q.byLang[lang];
      return `${it.level === 1 ? md(L.intro) : ''}<h4>${esc(it.label)}: ${esc(q.levelTitle)}</h4>${md(L.statement)}
        <ul class="oa-methods">${L.methods.map((m) => `<li><code>${esc(`${m.name}(${m.params.map((p) => `${p.name}: ${p.type}`).join(', ')}) → ${m.returns}`)}</code>${md(m.desc)}</li>`).join('')}</ul>
        ${L.examples.map((e, i) => `<h4>Example${L.examples.length > 1 ? ` ${i + 1}` : ''}</h4>${pre(e.args.map((c, k) => `${c[0]}(${c.slice(1).map(J).join(', ')})  →  ${J(e.out[k])}`).join('\n'))}${why(e)}`).join('')}`;
    },
  };
  function statementHtml(it, lang) {
    const q = it.q;
    const body = q.io === 'class' ? LAYOUT.class(q, lang, it) : LAYOUT[s.ui.style](q, lang);
    return `<h3 class="oa-qt">${esc(it.group ? q.title : `${s.items.length > 1 ? `${s.items.indexOf(it) + 1}. ` : ''}${q.title}`)}</h3><div class="oa-st">${body}</div>`;
  }

  // ================================================================ test results
  const WORD = { pass: 'Passed', wrong: 'Wrong answer', error: 'Runtime error', tle: 'Time limit exceeded', done: 'Finished' };
  const txt = (v) => (typeof v === 'string' ? v : JSON.stringify(v));
  function rowBody(r) {
    if (Array.isArray(r.want)) {   // a class question: one line per call
      const lines = r.input.map((c, i) => { const g = Array.isArray(r.got) ? r.got[i] : undefined; const bad = g !== undefined && g !== r.want[i]; return `<tr class="${bad ? 'bad' : ''}"><td><code>${esc(c)}</code></td><td><code>${esc(r.want[i]) || '""'}</code></td><td>${g === undefined ? '' : `<code>${esc(g) || '""'}</code>`}</td></tr>`; }).join('');
      return `<div class="oa-scroll"><table class="oa-calls"><thead><tr><th>Call</th><th>Expected</th><th>Yours</th></tr></thead><tbody>${lines}</tbody></table></div>${extra(r)}`;
    }
    const inp = r.input === undefined ? '' : `<dt>Input</dt><dd>${pre(Array.isArray(r.input) ? r.input.join('\n') : r.input)}</dd>`;
    const kv = `${inp}${r.want === undefined ? '' : `<dt>Expected</dt><dd>${pre(txt(r.want))}</dd>`}${r.got === undefined ? '' : `<dt>Your output</dt><dd>${pre(txt(r.got))}</dd>`}`;
    return `${kv ? `<dl class="oa-kv">${kv}</dl>` : ''}${extra(r)}`;
  }
  const extra = (r) => `${r.error ? `<pre class="oa-io err">${esc(r.error)}</pre>` : ''}${r.logs && r.logs.length ? `<h5>Console</h5>${pre(r.logs.join('\n'))}` : ''}`;
  function rowsHtml(rows, openFirst = true) {
    let opened = !openFirst;
    const count = {};             // examples and hidden tests are numbered per level: a level's run holds the earlier levels' tests too
    const next = (k) => { count[k] = (count[k] || 0) + 1; return count[k]; };
    return `<ul class="oa-rows">${rows.map((r) => {
      const of = r.regression ? `Level ${r.level}: ` : '';
      const name = r.kind === 'example' ? `${of}Example ${next(`${of}ex`)}` : r.kind === 'custom' ? 'Your input' : `${of}${r.kind === 'large' ? 'Large test' : 'Hidden test'} ${next(`${of}hid`)}`;
      const head = `<b>${name}</b>${r.note ? ` <i>${esc(r.note)}</i>` : ''}<em>${WORD[r.status]}${r.ms !== undefined ? `, ${r.ms} ms` : ''}</em>`;
      const detail = r.input !== undefined || r.got !== undefined || r.kind === 'custom' || !!r.logs || (!!r.error && s.ui.hidden === 'output');
      if (!detail) return `<li class="${r.status}"><div class="oa-row">${head}</div>${r.error && r.status === 'error' ? `<small>${esc(r.error)}</small>` : ''}</li>`;
      const show = !opened && (r.status !== 'pass' || r.kind === 'custom');
      if (show) opened = true;
      return `<li class="${r.status}"><details ${show ? 'open' : ''}><summary class="oa-row">${head}</summary>${rowBody(r)}</details></li>`;
    }).join('')}</ul>`;
  }
  function runHtml(run) {
    if (run.received) return '<p class="oa-sum">Your code was received. This platform does not show results during the test.</p>';
    const broken = run.rows.find((r) => /^Your code does not run/.test(r.error || ''));
    if (broken) return `<p class="oa-sum bad">Your code does not run</p><pre class="oa-io err">${esc(broken.error.replace(/^Your code does not run: /, ''))}</pre>`;
    const sum = run.kind === 'custom' ? '' : `<p class="oa-sum ${run.passed === run.total ? 'good' : 'bad'}">${run.passed} of ${run.total} ${run.examplesOnly ? 'example tests' : 'tests'} passed${run.examplesOnly && !s.ui.runsNote ? '. Hidden tests run when you submit.' : ''}</p>`;
    return sum + rowsHtml(run.rows);
  }

  // ================================================================ the test screen
  const exam = {
    on: false, cur: '', lang: 'js', editor: null, models: new Map(), saveTimer: 0, dirty: false, busy: null, results: new Map(), away: 0, copied: '', tab: 'results', ending: false, checkSeq: 0, dark: null,

    start() {
      document.body.classList.add('oa-running');
      const first = s.items.find((i) => i.open && !i.closed) || s.items[0];
      if (!this.on) {
        this.on = true;
        this.ending = false;
        this.models.clear();
        this.results.clear();
        this.lang = s.lang;
        this.dark = s.ui.editor === 'dark';
        this.listen(true);
      }
      const now = s.items.find((i) => i.id === this.cur);
      if (!now || !now.open || (s.nav === 'linear' && now.closed)) {
        // another question: a run or a dialog of the last one has nothing to do with it
        this.cur = first.id;
        this.busy = null;
        this.dirty = false;
        clearTimeout(this.saveTimer);
        closeAsk();
      }
      this.draw();
      this.select(this.cur);
      clearInterval(clock);
      clock = setInterval(() => this.tick(), 500);
      this.tick();
    },
    stop() {
      this.on = false;
      this.busy = null;
      closeAsk();
      clearInterval(clock);
      clearTimeout(this.saveTimer);
      if (this.editor) { this.editor.dispose(); this.editor = null; }
      if (window.monaco) for (const m of this.models.values()) if (m.dispose) m.dispose();
      this.models.clear();
      this.cur = '';
      this.listen(false);
      document.body.classList.remove('oa-running');
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    },
    item() { return s.items.find((i) => i.id === this.cur); },
    key(lang) { return `${this.item().codeKey}|${lang}`; },
    codeFor(it, lang) { const c = s.code[it.codeKey]; return c && typeof c[lang] === 'string' ? c[lang] : it.q.starter[lang]; },
    value() { return this.editor ? this.editor.getValue() : (q$('#oaPlain') ? q$('#oaPlain').value : ''); },

    draw() {
      const flip = s.ui.layout === 'editor-left';
      root.innerHTML = `<div class="oa-exam ${flip ? 'flip' : ''}" style="--pf:${esc((home && home.platforms && (home.platforms.find((p) => p.id === s.platform) || {}).accent) || '#172033')}">
        <header class="oa-bar"><b class="oa-name">${esc(s.name)}</b><nav class="oa-nav" id="oaNav" aria-label="Questions"></nav>
          <span class="oa-time" role="timer" aria-label="Time left" id="oaTime"></span><button class="btn small" type="button" data-oa-act="end">End test</button></header>
        <div class="oa-warn" id="oaWarn" role="status" hidden></div>
        <div class="oa-body" id="oaBody"><section class="oa-left" id="oaStatement" tabindex="0" aria-label="Question"></section>
          <div class="oa-split" id="oaSplit" role="separator" aria-orientation="vertical" aria-label="Resize the panels" tabindex="0"></div>
          <section class="oa-right" aria-label="Your code">
            <div class="oa-tools"><label>Language <select id="oaLang">${['js', 'py'].map((l) => `<option value="${l}">${LANG[l]}</option>`).join('')}</select></label>
              <button class="btn small ghost" type="button" data-oa-act="reset">Reset</button><button class="btn small ghost" type="button" data-oa-act="theme">Light / dark</button><span class="oa-syntax" id="oaSyntax" role="status"></span></div>
            <div class="oa-editor" id="oaEditor"></div>
            <div class="oa-out"><div class="oa-tabs" role="tablist"><button type="button" role="tab" data-oa-tab="results">Test results</button>${s.ui.custom ? '<button type="button" role="tab" data-oa-tab="custom">Custom input</button>' : ''}
                <span class="oa-acts"><span id="oaSaved" class="sub"></span><button class="btn small" type="button" data-oa-act="run">${esc(s.ui.run)}</button><button class="btn small solid" type="button" data-oa-act="submit">${esc(s.ui.submit)}</button></span></div>
              <div class="oa-pane" id="oaPane" aria-live="polite"></div></div>
          </section></div></div>`;
      let w = 0;
      try { w = Number(localStorage.getItem('oa.split')) || 0; } catch { /* default */ }
      if (w) q$('#oaBody').style.setProperty('--left', `${w}%`);
      if (this.editor) { this.editor.dispose(); this.editor = null; }
      this.mountEditor();
    },
    drawNav() {
      const nav = q$('#oaNav');
      if (!nav) return;
      nav.innerHTML = s.items.map((it) => {
        const full = it.total !== undefined && it.passed === it.total;
        const state = full ? 'full' : it.submitted ? 'sent' : '';
        const label = it.level ? it.label : `${s.items.indexOf(it) + 1}`;
        const title = `${it.label}${it.total !== undefined ? `: ${it.passed} of ${it.total} tests` : it.submitted ? ': submitted' : ''}${it.open ? '' : it.level ? ' (opens when the level before passes)' : ' (not open)'}`;
        return `<button type="button" data-oa-q="${it.id}" class="${state}" ${it.open ? '' : 'disabled'} aria-current="${it.id === this.cur}" title="${esc(title)}" aria-label="${esc(title)}">${esc(label)}</button>`;
      }).join('');
    },

    // ---------------------------------------------------------------- the editor
    async mountEditor() {
      const mine = seq;
      const box = q$('#oaEditor');
      const ok = await loadMonaco();
      if (mine !== seq || !this.on || !box.isConnected) return;
      if (!ok) {
        box.innerHTML = '<textarea id="oaPlain" class="oa-plain" spellcheck="false" aria-label="Your code"></textarea>';
        toast('The full editor is not installed (run npm install). Using a plain one.');
        q$('#oaPlain').addEventListener('input', () => this.changed());
        this.showCode();
        return;
      }
      this.editor = monaco.editor.create(box, {
        model: null, theme: this.dark ? 'vs-dark' : 'vs', automaticLayout: true, fontSize: 14, minimap: { enabled: false }, scrollBeyondLastLine: false, tabSize: 4, padding: { top: 10 }, fixedOverflowWidgets: true, renderLineHighlight: 'line',
        quickSuggestions: s.ui.complete, suggestOnTriggerCharacters: s.ui.complete, wordBasedSuggestions: s.ui.complete ? 'currentDocument' : 'off', parameterHints: { enabled: s.ui.complete }, ariaLabel: 'Your code',
      });
      this.editor.onDidChangeModelContent(() => this.changed());
      this.editor.onDidPaste((e) => {
        const text = this.editor.getModel().getValueInRange(e.range);
        if (text.trim() && text.replace(/\s+/g, '') !== this.copied.replace(/\s+/g, '')) this.event('paste', text.length);
      });
      this.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => this.run('run'));
      this.showCode();
    },
    showCode() {
      const it = this.item();
      if (!it || !it.q) return;
      const locked = it.closed || (s.nav === 'linear' && !it.open);
      const code = this.codeFor(it, this.lang);
      if (this.editor) {
        const k = this.key(this.lang);
        if (!this.models.has(k)) this.models.set(k, monaco.editor.createModel(code, this.lang === 'py' ? 'python' : 'javascript'));
        if (this.editor.getModel() !== this.models.get(k)) this.editor.setModel(this.models.get(k));
        this.editor.updateOptions({ readOnly: locked });
      } else if (q$('#oaPlain')) { q$('#oaPlain').value = code; q$('#oaPlain').readOnly = locked; }
      this.syntax();
    },
    changed() {
      const it = this.item();
      if (!it) return;
      s.code[it.codeKey] = { ...(s.code[it.codeKey] || {}), [this.lang]: this.value(), lang: this.lang };
      this.dirty = true;
      clearTimeout(this.saveTimer);
      this.saveTimer = setTimeout(() => { this.save(); this.syntax(); }, 700);
    },
    async save() {
      clearTimeout(this.saveTimer);
      if (!this.dirty || !s || s.state !== 'running') return;
      this.dirty = false;
      const it = this.item();
      const r = await post('save', { id: s.id, item: it.id, lang: this.lang, code: this.value() });
      const el = q$('#oaSaved');
      if (el) el.textContent = r.ok ? 'Saved' : 'Not saved';
      if (!r.ok) this.dirty = true;
    },
    // syntax errors as you type: a red underline at the place, and the message above the editor
    async syntax() {
      const mine = ++this.checkSeq;
      const lang = this.lang;
      const code = this.value();
      const it = this.item();
      const plain = (t) => String(t).replace(/\r\n?/g, '\n').trim();
      const fresh = !!it && plain(code) === plain(it.q.starter[lang]);    // the starting code may be unfinished: that is no mistake of yours
      const r = fresh ? { ok: true, errors: [] } : await post('check', { lang, code });
      if (mine !== this.checkSeq || !this.on) return;
      const errors = r.ok ? r.errors : [];
      const el = q$('#oaSyntax');
      if (el) { el.textContent = errors.length ? `Line ${errors[0].line}: ${errors[0].message}` : fresh ? '' : 'No syntax errors'; el.classList.toggle('bad', errors.length > 0); }
      const model = this.editor && this.editor.getModel();
      if (model) {
        monaco.editor.setModelMarkers(model, 'oa', lang === 'py' ? errors.map((e) => {
          const line = Math.min(Math.max(1, e.line), model.getLineCount());
          const max = model.getLineMaxColumn(line);
          const col = Math.max(1, Math.min(e.col, max - 1));
          return { severity: monaco.MarkerSeverity.Error, message: e.message, startLineNumber: line, startColumn: col, endLineNumber: line, endColumn: max };
        }) : []);   // JavaScript is underlined by the editor's own checker
      }
    },

    // ---------------------------------------------------------------- moving around
    select(id) {
      const it = s.items.find((x) => x.id === id);
      if (!it || !it.open) return;
      if (this.dirty) this.save();
      this.cur = id;
      const saved = s.code[it.codeKey];
      if (saved && saved.lang) this.lang = saved.lang;
      q$('#oaLang').value = this.lang;
      q$('#oaStatement').innerHTML = statementHtml(it, this.lang);
      q$('#oaStatement').scrollTop = 0;
      this.drawNav();
      this.showCode();
      this.buttons();
      this.pane(this.results.has(id) ? 'results' : this.tab);
      this.event('open');
    },
    setLang(lang) {
      if (this.dirty) this.save();
      this.lang = lang;
      const it = this.item();
      s.code[it.codeKey] = { ...(s.code[it.codeKey] || {}), lang };
      q$('#oaStatement').innerHTML = statementHtml(it, lang);
      this.showCode();
      if (this.tab === 'custom') this.pane('custom');
      this.dirty = true;
      this.save();
    },
    buttons() {
      const it = this.item();
      root.querySelectorAll('[data-oa-act="run"],[data-oa-act="submit"],[data-oa-act="custom"]').forEach((b) => { b.disabled = !!this.busy || !!it.closed; });
    },
    pane(tab) {
      this.tab = tab;
      root.querySelectorAll('[data-oa-tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.oaTab === tab)));
      const el = q$('#oaPane');
      const it = this.item();
      if (tab === 'custom') { el.innerHTML = this.customHtml(it); this.buttons(); return; }
      const run = this.results.get(it.id);
      el.innerHTML = this.busy ? '<p class="oa-sum">Running…</p>' : run ? runHtml(run) : it.closed ? '<p class="sub">This task is submitted and locked.</p>'
        : `<p class="sub">${s.ui.runs === 'all' ? `“${esc(s.ui.run)}” runs every test${it.level > 1 ? ', the earlier levels’ tests included' : ''}.` : `“${esc(s.ui.run)}” runs the example tests. “${esc(s.ui.submit)}” runs the hidden ones too.`} Ctrl+Enter also runs your code.</p>`;
    },
    customHtml(it) {
      const q = it.q;
      if (q.io === 'stdin') return `<label class="oa-ci">Standard input<textarea id="oaCustom" rows="5" spellcheck="false">${esc(q.examples[0].args[0])}</textarea></label><p class="gacts"><button class="btn small" type="button" data-oa-act="custom">Run with this input</button></p>`;
      if (q.io === 'class') return `<label class="oa-ci">Calls, as JSON<textarea id="oaCustom" rows="6" spellcheck="false">[\n${q.byLang[this.lang].examples[0].args.map((c) => '  ' + J(c)).join(',\n').replace(/</g, '&lt;')}\n]</textarea></label><p class="gacts"><button class="btn small" type="button" data-oa-act="custom">Run these calls</button></p>`;
      return `${q.params.map((p, i) => `<label class="oa-ci">${esc(p.name)} <small>${esc(p.type)}</small><textarea data-oa-arg="${i}" rows="1" spellcheck="false">${esc(J(q.examples[0].args[i]))}</textarea></label>`).join('')}<p class="gacts"><button class="btn small" type="button" data-oa-act="custom">Run with this input</button></p>`;
    },
    readCustom(it) {
      if (it.q.io === 'stdin') return { input: q$('#oaCustom').value };
      const parse = (t, name) => { try { return JSON.parse(t); } catch { throw new Error(`${name} is not valid JSON. Text needs double quotes, lists use [ ].`); } };
      if (it.q.io === 'class') return { input: parse(q$('#oaCustom').value, 'The list of calls') };
      return { input: it.q.params.map((p, i) => parse(q$(`[data-oa-arg="${i}"]`).value, p.name)) };
    },

    // ---------------------------------------------------------------- run and submit
    async run(kind) {
      const it = this.item();
      if (this.busy || !it || it.closed) return;
      let input;
      if (kind === 'custom') { try { input = this.readCustom(it).input; } catch (e) { toast(e.message); return; } }
      if (kind === 'submit' && s.ui.finalSubmit && !(await ask('Submit this answer?', s.nav === 'linear' ? 'You cannot come back to this question.' : 'A submitted task is locked: you cannot change it afterwards.', s.ui.submit))) return;
      if (!this.on || this.busy || this.cur !== it.id) return;       // the clock may have moved on behind the dialog
      const job = { kind };
      this.busy = job;
      this.dirty = false;
      clearTimeout(this.saveTimer);
      this.buttons();
      this.pane('results');
      this.syntax();
      const mine = seq;
      const r = await post('run', { id: s.id, item: it.id, lang: this.lang, code: this.value(), kind, input });
      if (mine !== seq) return;
      // the clock ended this question or the test in the meantime: the page has moved on, and this answer may be older than it
      if (this.busy !== job) { if (!r.ok && r.error) toast(r.error); return; }
      this.busy = null;
      if (r.run) this.results.set(it.id, r.run);
      const opened = r.session && r.session.state === 'running' ? r.session.items.find((x) => x.open && !s.items.find((y) => y.id === x.id).open && x.level) : null;
      const mineCode = s.code;
      if (r.session) take(r.session);
      if (s.state !== 'running') { if (!r.ok && r.error) toast(r.error); draw(); return; }
      s.code = { ...s.code, ...mineCode };       // what is on screen is newer than what the server had
      if (!r.ok && !r.run) toast(r.error || 'That did not work.');
      const now = this.item();
      if (s.nav === 'linear' && (!now || now.closed)) { this.start(); toast('Answer received. Next question.'); return; }
      this.drawNav();
      this.buttons();
      this.showCode();
      this.pane('results');
      if (opened) toast(`Every test passes. ${opened.label} is open.`);
    },
    reset() {
      const it = this.item();
      if (it.closed) return;
      if (this.editor) { this.editor.executeEdits('reset', [{ range: this.editor.getModel().getFullModelRange(), text: it.q.starter[this.lang] }]); this.editor.pushUndoStop(); } else if (q$('#oaPlain')) { q$('#oaPlain').value = it.q.starter[this.lang]; this.changed(); }
    },

    // ---------------------------------------------------------------- the clock and the end
    tick() {
      const el = q$('#oaTime');
      if (!el || !s.deadline) return;
      const left = s.deadline - (Date.now() + skew);
      el.textContent = mmss(left);
      el.classList.toggle('low', left < 5 * 60000);
      el.classList.toggle('last', left < 60000);
      if (left <= 0 && !this.ending) this.timeUp();
    },
    async timeUp() {
      this.ending = true;
      this.dirty = true;
      await this.save();
      const r = await post('expire', { id: s.id });
      this.ending = false;
      if (!r.session) { toast(r.error || 'The app is not answering.'); return; }
      const before = s.cur;
      const sent = this.busy && this.busy.kind === 'submit';
      take(r.session);
      if (s.state !== 'running') { toast('Time is up.'); draw(); } else if (s.cur !== before) { this.start(); toast(`Time is up for that question.${sent ? ' Your submission still counts.' : ''} Next one.`); }
    },
    async end() {
      const open = s.items.filter((i) => i.open && !i.submitted && !(i.total !== undefined)).length;
      const lost = { lost: ' Code you did not submit scores nothing here.', 'last-run': ' Code you never ran or submitted scores nothing here.', graded: ' The code in the editor is graded as it stands.' }[s.ui.unsubmitted];
      if (!(await ask('End the test now?', `${open ? `${open} question${open > 1 ? 's have' : ' has'} no submission.${lost} ` : ''}You cannot go back in.`, 'End test')) || !this.on) return;
      this.dirty = true;
      await this.save();
      const r = await post('finish', { id: s.id });
      if (r.session) { take(r.session); draw(); } else toast(r.error);
    },

    // ---------------------------------------------------------------- what a proctor would notice
    event(type, n = 0) { if (s && s.state === 'running') post('event', { id: s.id, type, item: this.cur, n }); },
    warn(text, action) {
      const el = q$('#oaWarn');
      if (!el) return;
      el.hidden = !text;
      el.innerHTML = text ? `${esc(text)} ${action ? `<button class="btn small" type="button" data-oa-act="full">${esc(action)}</button>` : '<button class="btn small" type="button" data-oa-act="unwarn">OK</button>'}` : '';
    },
    listen(on) {
      const f = on ? 'addEventListener' : 'removeEventListener';
      document[f]('visibilitychange', exam.onHide);
      window[f]('blur', exam.onBlur);
      window[f]('focus', exam.onFocus);
      document[f]('fullscreenchange', exam.onFull);
      document[f]('copy', exam.onCopy);
      document[f]('cut', exam.onCopy);
      window[f]('beforeunload', exam.onUnload);
    },
    onHide() { if (document.hidden) exam.onBlur(); else exam.onFocus(); },
    onBlur() { if (!exam.away) exam.away = Date.now(); },
    onFocus() {
      if (!exam.away || document.hidden) return;
      const sec = Math.round((Date.now() - exam.away) / 1000);
      exam.away = 0;
      if (sec < 1) return;
      exam.event('blur', sec);
      exam.warn(`You left the test for ${sec} s. A proctored test would record that.`);
    },
    onFull() {
      if (document.fullscreenElement) { exam.warn(''); return; }
      if (!exam.on || !s || s.state !== 'running') return;
      exam.event('fullscreen-exit');
      exam.warn('You left full screen.', 'Return to full screen');
    },
    onCopy() { setTimeout(() => { const sel = exam.editor && exam.editor.hasTextFocus() ? exam.editor.getModel().getValueInRange(exam.editor.getSelection()) : String(getSelection()); if (sel) exam.copied = sel; }, 0); const now = exam.editor && exam.editor.hasTextFocus() ? exam.editor.getModel().getValueInRange(exam.editor.getSelection()) : String(getSelection()); if (now) exam.copied = now; },
    onUnload(e) { if (exam.dirty) { exam.save(); e.preventDefault(); } },
  };

  let monacoReady = null;
  function loadMonaco() {
    if (!monacoReady) {
      monacoReady = new Promise((resolve) => {
        const el = document.createElement('script');
        el.src = '/vendor/monaco/vs/loader.js';
        el.onerror = () => resolve(false);
        el.onload = () => {
          window.require.config({ paths: { vs: location.origin + '/vendor/monaco/vs' } });   // a full address: the editor's workers cannot use a relative one
          window.require(['vs/editor/editor.main'], () => {
            const js = monaco.languages.typescript.javascriptDefaults;
            js.setDiagnosticsOptions({ noSemanticValidation: true, noSyntaxValidation: false, noSuggestionDiagnostics: true });
            js.setCompilerOptions({ target: monaco.languages.typescript.ScriptTarget.ESNext, allowNonTsExtensions: true, allowJs: true, lib: ['esnext'] });
            resolve(true);
          }, () => resolve(false));
        };
        document.head.appendChild(el);
      });
    }
    return monacoReady;
  }

  // a yes / no question inside the page (a browser confirm() would leave full screen)
  let asking = null;
  function closeAsk() { if (asking && asking.open) asking.close('no'); }
  function ask(title, text, yes) {
    return new Promise((resolve) => {
      const d = document.createElement('dialog');
      d.className = 'oa-ask';
      d.innerHTML = `<form method="dialog"><h2>${esc(title)}</h2><p>${esc(text)}</p><div class="formacts"><button class="btn ghost" value="no">Cancel</button><button class="btn solid" value="yes">${esc(yes)}</button></div></form>`;
      d.addEventListener('close', () => { if (asking === d) asking = null; resolve(d.returnValue === 'yes'); d.remove(); });
      (document.fullscreenElement || document.body).appendChild(d);
      asking = d;
      d.showModal();
    });
  }

  // ================================================================ the report
  function difficultyText(it) {
    const d = it.q.difficulty;
    const say = d && it.level < 2 && { fits: `Difficulty check: fits (${d.level})`, easier: `Difficulty check: came out easier than this slot should be (${d.level})`, harder: `Difficulty check: came out harder than this slot should be (${d.level})`, unchecked: 'Difficulty not checked', kind: 'Difficulty not checked for this kind of question' }[d.verdict];
    const size = d && d.size && it.level < 2 ? `Size check: ${d.size}` : '';
    return [say, size].filter(Boolean).map((t) => ` · ${esc(t)}`).join('');
  }
  function reportHtml() {
    const used = s.endedAt - s.startedAt;
    const ev = (t) => s.events.filter((e) => e.type === t);
    const pastes = ev('paste');
    const away = ev('blur');
    const secsAway = away.reduce((n, e) => n + e.n, 0);
    const notes = [away.length ? `Left the tab ${away.length} time${away.length > 1 ? 's' : ''}, ${mins(secsAway * 1000)} in total` : '', pastes.length ? `Pasted from outside ${pastes.length} time${pastes.length > 1 ? 's' : ''} (${pastes.reduce((n, e) => n + e.n, 0)} characters)` : '', ev('fullscreen-exit').length ? `Left full screen ${ev('fullscreen-exit').length} time${ev('fullscreen-exit').length > 1 ? 's' : ''}` : ''].filter(Boolean);
    const cards = s.items.map((it) => {
      const r = it.result;
      const sc = s.score.items[it.id];
      const lang = r.lang || s.lang;
      const cls = sc.pct >= 100 ? 'G' : sc.pct >= 50 ? 'Y' : 'R';
      const split = sc.correctness !== undefined ? ` · correctness ${sc.correctness === null ? 'n/a' : sc.correctness + '%'} · performance ${sc.performance === null ? 'not assessed' : sc.performance + '%'}` : '';
      const last = !it.level || it.level === s.items.filter((x) => x.codeKey === it.codeKey).length;
      const a = it.q.approach;
      return `<section class="oa-card"><h3>${esc(it.label)}: ${esc(it.level ? it.q.levelTitle : it.q.title)} <span class="gtag ${cls}">${esc(sc.label)}</span></h3>
        <p class="sub">${r.none ? 'Nothing submitted' : `${r.passed} of ${r.total} tests passed${r.rows.some((x) => x.regression) ? ' (tests of the earlier levels included)' : ''}`}${split}${it.level && it.level > 1 ? '' : ` · ${mins(it.spentMs)} with it open`}${it.level ? '' : ` · suggested ${it.minutes} min`}${r.auto ? ' · never submitted, so the last code was graded' : ''}${it.q.checked ? '' : ` · hidden tests come from one solution only (the second check could not run${it.q.checkedWhy ? `: ${esc(it.q.checkedWhy)}` : ''})`}${it.q.speedChecked === false ? ' · slow solutions may pass this question (nothing proved that the large tests catch them)' : ''}${difficultyText(it)}</p>
        <details><summary>Question</summary>${statementHtml(it, lang)}</details>
        ${r.rows.length ? `<details><summary>Every test</summary>${rowsHtml(r.rows, false)}</details>` : ''}
        ${r.code ? `<details><summary>Your code (${LANG[lang]})</summary><pre class="oa-io">${esc(r.code)}</pre></details>` : ''}
        ${last ? `<details><summary>Intended approach and a reference solution</summary>${a.idea ? md(a.idea) : ''}<dl class="oa-basis">${a.signal ? `<dt>The signal</dt><dd>${inline(a.signal)}</dd>` : ''}${a.complexity ? `<dt>Complexity</dt><dd>${inline(a.complexity)}</dd>` : ''}${a.pitfalls.length ? `<dt>Common bugs</dt><dd>${list(a.pitfalls)}</dd>` : ''}<dt>Topic drawn</dt><dd>${esc(it.q.topic)}</dd></dl>
          <pre class="oa-io">${esc(it.q.reference)}</pre>${it.q.io === 'stdin' ? '<p class="sub">The reference is written as a function of the whole input text.</p>' : ''}</details>` : ''}</section>`;
    }).join('');
    return `<div class="oa-report"><p class="sub"><a href="#/oa">← OA Simulator</a></p><h2 class="sec">${esc(s.name)}</h2>
      <div class="oa-score"><b>${esc(s.score.headline)}</b><span>${esc(s.score.note)}</span></div>
      <p>${mins(used)} used of ${s.minutes}${s.endReason === 'time' ? ' (time ran out)' : ''}.${notes.length ? ` A proctored test would also have noted: ${esc(notes.map((n, i) => (i ? n.replace(/^./, (c) => c.toLowerCase()) : n.replace(/^./, (c) => c.toLowerCase()))).join('; '))}.` : ''}</p>
      <section class="oa-debrief"><h3>Debrief</h3><div id="oaDebrief">${s.debrief ? md(s.debrief) : '<p class="sub">Claude is reading your code and results…</p>'}</div></section>
      ${cards}
      <p class="gacts"><a class="btn solid" href="#/oa">Take another test</a><button class="btn ghost" type="button" data-oa-act="delete">Delete this one</button></p></div>`;
  }
  async function getDebrief() {
    const mine = seq;
    const id = s.id;
    const r = await post('debrief', { id });
    if (mine !== seq || !s || s.id !== id) return;
    if (r.session) take(r.session);
    const el = q$('#oaDebrief');
    if (el) el.innerHTML = s.debrief ? md(s.debrief) : `<p class="sub">${esc(r.error || 'No debrief this time.')}</p><p class="gacts"><button class="btn small" type="button" data-oa-act="debrief">Try again</button></p>`;
  }

  // ================================================================ clicks and keys
  const goFull = () => (document.documentElement.requestFullscreen ? document.documentElement.requestFullscreen().catch(() => {}) : Promise.resolve());
  const ACT = {
    async begin(b) {
      b.disabled = true;
      if (q$('#oaFull') && q$('#oaFull').checked) goFull();
      if (!home) await fillRules();
      const r = await post('begin', { id: s.id });
      if (!r.session) { b.disabled = false; toast(r.error); return; }
      take(r.session);
      draw();
    },
    async regrade() { const r = await post('regrade', { id: s.id }); if (r.session) { take(r.session); draw(); } else toast(r.error); },
    async retry() { const r = await post('retry', { id: s.id }); if (r.session) { take(r.session); draw(); } else toast(r.error); },
    async delete() { if (!(await ask('Delete this test?', 'Its questions, your code and the results are removed.', 'Delete'))) return; const r = await post('delete', { id: s.id }); if (r.ok) location.hash = '#/oa'; else toast(r.error); },
    run: () => exam.run('run'), submit: () => exam.run('submit'), custom: () => exam.run('custom'), end: () => exam.end(),
    async reset() { if (await ask('Reset the code?', 'Your code for this question goes back to the starting code. Ctrl+Z undoes it.', 'Reset')) exam.reset(); },
    theme() { exam.dark = !exam.dark; if (window.monaco) monaco.editor.setTheme(exam.dark ? 'vs-dark' : 'vs'); },
    full: () => goFull(), unwarn: () => exam.warn(''),
    debrief() { const el = q$('#oaDebrief'); if (el) el.innerHTML = '<p class="sub">Claude is reading your code and results…</p>'; getDebrief(); },
  };
  document.addEventListener('click', async (e) => {
    const t = e.target.closest ? e.target : e.target.parentElement;
    if (!root || !t || !root.contains(t)) return;
    const act = t.closest('[data-oa-act]');
    if (act) { ACT[act.dataset.oaAct](act); return; }
    const nav = t.closest('[data-oa-q]');
    if (nav) { exam.select(nav.dataset.oaQ); return; }
    const tab = t.closest('[data-oa-tab]');
    if (tab) { exam.pane(tab.dataset.oaTab); return; }
    const del = t.closest('[data-oa-delete]');
    if (del) { if (await ask('Delete this test?', 'Its questions, your code and the results are removed.', 'Delete')) { await post('delete', { id: del.dataset.oaDelete }); home = await get('home'); drawHome(); } return; }
    if (t.closest('#oaCreate')) {
      const b = t.closest('#oaCreate');
      b.disabled = true;
      const r = await post('create', { platform: pick.platform, format: pick.format, lang: pick.lang });
      if (r.session) location.hash = '#/oa/t/' + r.session.id; else { b.disabled = false; toast(r.error); }
    }
  });
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.name === 'oa-platform') { pick.platform = t.value; pick.format = ''; drawHome(); const el = q$('input[name="oa-platform"]:checked'); if (el) el.focus(); } else if (t.name === 'oa-format') { pick.format = t.value; drawHome(); const el = q$('input[name="oa-format"]:checked'); if (el) el.focus(); } else if (t.name === 'oa-lang') pick.lang = t.value; else if (t.id === 'oaLang') exam.setLang(t.value);
  });
  // the divider between the question and the code
  const setSplit = (pct) => { const w = Math.max(20, Math.min(75, pct)); q$('#oaBody').style.setProperty('--left', `${w}%`); try { localStorage.setItem('oa.split', String(Math.round(w))); } catch { /* fine */ } };
  document.addEventListener('pointerdown', (e) => {
    if (e.target.id !== 'oaSplit') return;
    const box = q$('#oaBody').getBoundingClientRect();
    const flip = s.ui.layout === 'editor-left';
    const move = (m) => { const p = ((m.clientX - box.left) / box.width) * 100; setSplit(flip ? 100 - p : p); };
    const up = () => { document.removeEventListener('pointermove', move); document.body.classList.remove('oa-drag'); };
    document.body.classList.add('oa-drag');
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', up, { once: true });
  });
  document.addEventListener('keydown', (e) => {
    if (e.target.id !== 'oaSplit' || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    const now = parseFloat(q$('#oaBody').style.getPropertyValue('--left')) || 42;
    const d = (e.key === 'ArrowRight' ? 3 : -3) * (s.ui.layout === 'editor-left' ? -1 : 1);
    setSplit(now + d);
  });

  const openPage = async (el, parts) => { await open(el, parts); if (s && ['ready', 'running'].includes(s.state)) fillRules(); };
  return { open: openPage, leave };
})();
