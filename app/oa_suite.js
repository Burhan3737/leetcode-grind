// Real hidden tests for OA Sim, the way CodeSignal grades: your code runs against example tests, hidden edge-case tests
// and large inputs, and the score is the share that pass.
//
// After the proctor writes the questions, a hidden "test author" call writes, for each question: the hidden inputs
// (with a short note on what each one checks), a reference solution in JavaScript and a seeded generator for maximum-
// size inputs. The app never trusts Claude's arithmetic for expected outputs: it runs the reference solution to get
// them, and first checks that the reference reproduces the examples printed in the statement (a mismatch is sent
// back once to be fixed; a question that still disagrees falls back to the proctor's estimate).
//
// The suite is stored next to the chat as chats/<id>.tests.json (it holds the reference solutions, so the app never
// sends it to the page). Large inputs are not stored: they are regenerated from the generator and its seed.
const fs = require('fs');
const path = require('path');
const { grade, runAll, generateInputs, same, LIMIT_MS } = require('./oa_tests');

const CHAT_DIR = path.join(__dirname, '..', 'chats');
const fileOf = (id) => path.join(CHAT_DIR, id + '.tests.json');

const building = new Map();   // chat id -> Promise<suite>, while the test author works
let cache = null;             // { id, at, tests: { q1: [{ args, out, kind, note }] } }: the last suite with big inputs built

function load(id) {
  try { return JSON.parse(fs.readFileSync(fileOf(id), 'utf8')); } catch { return null; }
}
function store(id, suite) {
  fs.mkdirSync(CHAT_DIR, { recursive: true });
  fs.writeFileSync(fileOf(id), JSON.stringify(suite, null, 1));
}
function remove(id) {
  building.delete(id);
  if (cache && cache.id === id) cache = null;
  try { fs.unlinkSync(fileOf(id)); } catch { /* none */ }
}

// 'none' | 'building' | 'ready' | 'partial' (some questions fall back to estimates) | 'failed'
function state(id) {
  if (building.has(id)) return 'building';
  const s = load(id);
  if (!s) return 'none';
  const qs = Object.values(s.questions || {});
  const ok = qs.filter((q) => q.ok).length;
  if (!qs.length || !ok) return 'failed';
  return ok === qs.length ? 'ready' : 'partial';
}

// the statement of question n, cut out of the proctor's first reply ("## Q1: Title" headings)
function statementOf(text, n) {
  const parts = String(text).split(/^(?=#{1,3}\s*Q\d+\b)/m);
  const mine = parts.find((p) => new RegExp(`^#{1,3}\\s*Q${n}\\b`).test(p));
  return (mine || String(text)).trim();
}

function authorPrompt(statement, qn, feedback) {
  return `Here is question Q${qn} of a coding assessment, exactly as the candidate sees it:

<question>
${statement}
</question>
${feedback ? `\nYOUR PREVIOUS ATTEMPT WAS WRONG:\n${feedback}\nThe statement above is final (the candidate is reading it). Re-read its rules and fix the reference solution.\n` : ''}
Write the hidden test material for it, as ONE JSON object and nothing else (no prose, no code fence):
{
  "examples": [ { "args": [...], "out": ... } ],
  "tests": [ { "args": [...], "note": "..." } ],
  "reference": "function solution(...) { ... }",
  "generator": "function generate(rand) { ... return [ [...args], ... ]; }"
}
- examples: the examples printed in the statement, with the outputs the statement gives, copied exactly.
- tests: 10-14 hidden inputs. Each note says in 2-6 words what it checks ("empty input", "all equal", "ties broken
  by name", "single element", "negative numbers", "the rule about X"). Cover every rule in the statement and every
  edge the constraints allow. Small inputs only (the generator makes the big ones). Do not give outputs: the app
  computes them by running your reference.
- args is the list of arguments to solution, in order, as JSON values (numbers, strings, booleans, arrays).
- reference: a CORRECT and EFFICIENT JavaScript solution, function name solution, plain JavaScript with no require,
  imports or console output. It must follow the statement exactly, including tie-breaks and the output format.
- generator: a JavaScript function generate(rand) where rand() returns a number in [0, 1) (use it, never
  Math.random). Return 2-3 argument lists at or near the MAXIMUM sizes in the constraints, valid for every
  constraint, designed so that an O(n^2) solution is too slow. If the constraints are small (no input is large),
  return [].
- Keep every number in inputs and outputs within plus or minus 2^53.`;
}

// the author's JSON object: the whole answer, a fenced block in it, or the first balanced {...} that parses
function parseJson(text) {
  const s = String(text || '');
  const tries = [s.trim()];
  for (const m of s.matchAll(/(`{3,}|~{3,})[^\n]*\n([\s\S]*?)\n\1/g)) tries.push(m[2]);
  for (const t of tries) {
    try { const v = JSON.parse(t); if (v && typeof v === 'object' && !Array.isArray(v)) return v; } catch { /* next */ }
  }
  for (let a = s.indexOf('{'); a !== -1; a = s.indexOf('{', a + 1)) {
    let depth = 0, inStr = false, esc = false;
    for (let i = a; i < s.length; i++) {
      const ch = s[i];
      if (inStr) { if (esc) esc = false; else if (ch === '\\') esc = true; else if (ch === '"') inStr = false; continue; }
      if (ch === '"') inStr = true;
      else if (ch === '{') depth++;
      else if (ch === '}' && --depth === 0) {
        try { const v = JSON.parse(s.slice(a, i + 1)); if (v && typeof v.reference === 'string') return v; } catch { /* next */ }
        break;
      }
    }
  }
  return null;
}

const short = (v) => {
  let s;
  try { s = JSON.stringify(v); } catch { s = undefined; }
  if (s === undefined) s = String(v);
  return s.length > 200 ? s.slice(0, 200) + '…' : s;
};
function parsed(o) {   // a runner result -> { ok, v } (a reference that returns nothing usable is not ok)
  if (!o || o.error || o.tle || typeof o.out !== 'string') return { ok: false };
  try { return { ok: true, v: JSON.parse(o.out) }; } catch { return { ok: false }; }
}

// one question: author it (up to twice), check the reference against the examples, compute expected outputs
async function buildQuestion(askHidden, statement, qn) {
  let feedback = '';
  let last = 'no answer';
  for (let attempt = 0; attempt < 2; attempt++) {
    const r = await askHidden(
      'You write hidden test suites for coding assessment questions. You answer with a single JSON object only.',
      authorPrompt(statement, qn, feedback),
    );
    if (r.error) { last = r.error; continue; }
    const j = parseJson(r.text);
    if (!j || typeof j.reference !== 'string' || !Array.isArray(j.examples) || !Array.isArray(j.tests)) {
      last = 'the test author did not return the expected JSON';
      feedback = 'Your answer was not the JSON object described. Answer with that object only.';
      continue;
    }
    const examples = j.examples.filter((e) => e && Array.isArray(e.args)).slice(0, 6);
    const got = await runAll('js', j.reference, 'solution', examples.map((e) => e.args), 8000);
    const wrong = [];
    examples.forEach((e, i) => {
      const g = got[i];
      const p = parsed(g);
      if (!('out' in e)) wrong.push(`example ${i + 1} has no "out": copy the output the statement gives`);
      else if (!g || g.error || g.tle) wrong.push(`example ${i + 1} args ${short(e.args)}: your reference ${g && g.tle ? 'timed out' : 'crashed: ' + (g && g.error)}`);
      else if (!p.ok) wrong.push(`example ${i + 1} args ${short(e.args)}: your reference did not return plain data`);
      else if (!same(p.v, e.out)) wrong.push(`example ${i + 1} args ${short(e.args)}: the statement says ${short(e.out)}, your reference returns ${String(g.out).slice(0, 200)}`);
    });
    if (!examples.length) wrong.push('no examples were given');
    if (wrong.length) { last = 'the reference solution disagrees with the examples'; feedback = wrong.join('\n'); continue; }

    const hidden = j.tests.filter((t) => t && Array.isArray(t.args)).slice(0, 16);
    const outs = await runAll('js', j.reference, 'solution', hidden.map((t) => t.args), 8000);
    const tests = [];
    hidden.forEach((t, i) => {
      const p = parsed(outs[i]);
      if (p.ok) tests.push({ args: t.args, out: p.v, note: String(t.note || 'hidden case').slice(0, 60) });
    });
    // big inputs: keep the generator only if it runs and the reference handles its output in time
    let generator = typeof j.generator === 'string' ? j.generator : '';
    const seed = 1 + Math.floor(Math.random() * 1e9);
    let bigCount = 0;
    if (generator) {
      const g = await generateInputs(generator, seed);
      if (g.error || !g.inputs.length) generator = '';
      else {
        const ref = await runAll('js', j.reference, 'solution', g.inputs.slice(0, 3), LIMIT_MS);
        bigCount = ref.filter((x) => x && !x.error && !x.tle).length;
        if (bigCount < Math.min(3, g.inputs.length)) { generator = ''; bigCount = 0; }   // the reference itself fails them
      }
    }
    return { ok: true, examples, tests, reference: j.reference, generator, seed, bigCount };
  }
  return { ok: false, why: last };
}

// build (or rebuild) the suite for a chat. questionsText: the proctor's first reply. Safe to call repeatedly.
function ensure(chat, askHidden) {
  if (building.has(chat.id)) return building.get(chat.id);
  const have = load(chat.id);
  if (have) return Promise.resolve(have);
  const qs = chat.kind === 'rep' ? ['q1'] : ['q1', 'q2', 'q3', 'q4'];
  const first = (chat.messages.find((m) => m.role === 'agent') || {}).text || '';
  const job = (async () => {
    const built = await Promise.all(qs.map((q, i) => buildQuestion(askHidden, statementOf(first, i + 1), i + 1)
      .catch((e) => ({ ok: false, why: String(e && e.message ? e.message : e) }))));
    const suite = { builtAt: Date.now(), questions: {} };
    qs.forEach((q, i) => { suite.questions[q] = built[i]; });
    if (fs.existsSync(path.join(CHAT_DIR, chat.id + '.md'))) store(chat.id, suite);   // the chat may be deleted by now
    return suite;
  })().finally(() => building.delete(chat.id));
  building.set(chat.id, job);
  return job;
}

// every test for one question, with expected outputs: examples, hidden, then big (regenerated, cached)
async function testsFor(chatId, suite, q) {
  const s = suite.questions[q];
  if (!cache || cache.id !== chatId || cache.at !== suite.builtAt) cache = { id: chatId, at: suite.builtAt, tests: {} };
  if (cache.tests[q]) return cache.tests[q];
  const list = [];
  for (const e of s.examples) list.push({ args: e.args, out: e.out, kind: 'example' });
  for (const t of s.tests) list.push({ args: t.args, out: t.out, kind: 'hidden', note: t.note });
  if (s.generator && s.bigCount) {
    const g = await generateInputs(s.generator, s.seed);
    if (!g.error) {
      const inputs = g.inputs.slice(0, s.bigCount);
      const outs = await runAll('js', s.reference, 'solution', inputs, LIMIT_MS * 2);
      inputs.forEach((args, i) => {
        const p = parsed(outs[i]);
        if (p.ok) list.push({ args, out: p.v, kind: 'big', note: 'maximum size' });
      });
    }
  }
  cache.tests[q] = list;
  return list;
}

// the code to run: every fenced block joined (a helper may sit in its own block), otherwise the message without its
// submission tag. A leading "export" (pasted from a module) is dropped.
function codeOf(text) {
  const blocks = [...String(text).matchAll(/(?:^|\n)[ \t]*(`{3,}|~{3,})[^\n]*\n([\s\S]*?)\n[ \t]*\1/g)].map((m) => m[2]);
  const code = blocks.length ? blocks.join('\n\n') : String(text).replace(/^\s*\[Submission for Q\d+\]\s*\n?/i, '');
  return code.replace(/^([ \t]*)export\s+(?:default\s+)?(?=(?:async\s+)?function|const|let|var|class)/gm, '$1');
}
// a hidden test's error, without its message (an error message can print the hidden input)
function errorType(err) {
  const s = String(err || '');
  if (/^Your code does not run/.test(s)) return s.split('\n')[0].slice(0, 200);
  if (/^(Memory limit|Stack overflow|Output too large|The program crashed|No function named)/.test(s)) return s.split('\n')[0];
  const m = s.match(/\b([A-Z][A-Za-z]*(?:Error|Exception))\b/);
  return m ? `Runtime error: ${m[1]}` : 'Runtime error';
}

// grade one submission -> a run record for the chat
async function run(chatId, suite, q, lang, text) {
  const tests = await testsFor(chatId, suite, q);
  const res = await grade(lang, codeOf(text), 'solution', tests);
  const rows = tests.map((t, i) => {
    const r = res[i];
    const row = { kind: t.kind, status: r.status, ms: r.ms };
    if (t.kind === 'example') {   // example tests show everything, like the sample tests on CodeSignal
      row.args = short(t.args);
      row.want = short(t.out);
      if (r.status === 'wrong') row.got = short(r.got);
      if (r.logs && r.logs.length) row.logs = r.logs.slice(0, 10).map((l) => String(l).slice(0, 200));
    }
    if (r.error) row.error = t.kind === 'example' ? String(r.error).slice(0, 600) : errorType(r.error);
    return row;
  });
  const passed = rows.filter((r) => r.status === 'pass').length;
  const fails = rows.map((r, i) => (r.status === 'pass' ? '' : `${r.kind}${tests[i].note ? ` "${tests[i].note}"` : ''}: ${STATUS_WORD[r.status]}`)).filter(Boolean);
  // detail: for the proctor's debrief only (it names what the hidden tests check; the page never shows it)
  const detail = `${q.toUpperCase()}: ${passed}/${rows.length} tests passed${fails.length ? `. Failing: ${fails.slice(0, 8).join('; ')}` : ''}`;
  return { q, passed, total: rows.length, score: rows.length ? Math.round((passed / rows.length) * 100) : 0, rows, detail };
}

const STATUS_WORD = { pass: 'passed', wrong: 'wrong answer', error: 'error', tle: 'time limit exceeded' };

module.exports = { ensure, state, load, remove, run, codeOf, STATUS_WORD };
