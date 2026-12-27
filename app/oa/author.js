// Writes one assessment question with Claude and proves it is sound before anyone sees it.
//
// 1. The author call gets the platform's published description of the question slot, one topic (drawn by the app, see
//    plan.js) and returns the statement, the tests' inputs, a reference solution and a generator for large inputs.
//    It is told nothing about the person taking the test.
// 2. The app runs the reference in the sandbox. It must reproduce every example, and it (not the model) produces every
//    expected output.
// 3. A second, independent call sees only the statement, as a candidate would, and writes its own simple solution.
//    Its answers must match. A difference means the statement is ambiguous or the reference is wrong, so it goes back
//    to the author with the exact inputs; a hidden test the two still disagree on is dropped.
// 4. When the constraints allow large inputs, the author also hands in the obvious slow solution. The app runs it on the
//    large tests: if it passes most of them, slow code would pass here too, so the question goes back.
// 5. While 3 runs, a judge rates how hard the statement is, and the app measures how big the task is (difficulty.js). A question
//    that does not fit its slot goes back, together with what 4 found.
const { runAll, generateInputs, same, sameText } = require('./runner');
const { judge, judged, fits, distance, limitProblems } = require('./difficulty');

const REF_MS = 8000;
const CALL_MS = 420000;
const MIN_HIDDEN = 6;
const MAX_BIG = 8;                    // large tests kept per question
const BIG_SIZE = 1e4;                 // a size limit from here on calls for large tests

const short = (v, n = 240) => {
  let s;
  try { s = typeof v === 'string' ? v : JSON.stringify(v); } catch { s = undefined; }
  if (s === undefined) s = String(v);
  return s.length > n ? s.slice(0, n) + '…' : s;
};

// the JSON object in an answer: the whole text, a fenced block, or the first balanced {...} that parses and holds `key`
// (the key tells the answer apart from a small object inside it, or inside the text around it)
function parseJson(text, key = 'reference') {
  const s = String(text || '');
  const tries = [s.trim()];
  for (const m of s.matchAll(/(`{3,}|~{3,})[^\n]*\n([\s\S]*?)\n\1/g)) tries.push(m[2]);
  const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
  for (const t of tries) { try { const v = JSON.parse(t); if (isObj(v)) return v; } catch { /* next */ } }
  for (let a = s.indexOf('{'), n = 0; a !== -1 && n < 50; a = s.indexOf('{', a + 1), n++) {
    let depth = 0, inStr = false, esc = false;
    for (let i = a; i < s.length; i++) {
      const ch = s[i];
      if (inStr) { if (esc) esc = false; else if (ch === '\\') esc = true; else if (ch === '"') inStr = false; continue; }
      if (ch === '"') inStr = true;
      else if (ch === '{') depth++;
      else if (ch === '}' && --depth === 0) {
        try { const v = JSON.parse(s.slice(a, i + 1)); if (isObj(v) && key in v) return v; } catch { /* next */ }
        break;
      }
    }
  }
  return null;
}

// ---------------------------------------------------------------- what the author is asked for
const SYSTEM = `You write questions for a coding-assessment simulator. Each question must be ORIGINAL (not a renamed or
recognisable question from any site), complete and unambiguous: every rule, tie-break, boundary and output format is
stated, because code is graded against hidden tests. You follow the brief you are given and nothing else. You answer
with a single JSON object only: no prose around it, no code fence.`;

const DATA_RULES = `Values are plain data only: integers, strings, booleans, and arrays of these (nested arrays are fine).
No floats, objects, maps, null, linked lists or trees, unless the brief says otherwise. Every integer stays within
plus or minus 2^53.`;

const WORDING = `- The statement is read by JavaScript and Python candidates alike: never mention a programming language or its types (not "fits in
  a JavaScript number", but "fits in a 64-bit integer").
- Put literal characters, symbols and keys in backticks, and never start an explanation with a list marker such as "- " or "1. ".`;

const COMMON_FIELDS = `  "approach": { "idea": "the intended solution in 2-4 sentences", "signal": "what in the statement points to it", "complexity": "O(...) time, O(...) space", "pitfalls": ["common bug", "..."] }`;

const shapeOf = {
  function: (slot) => `{
  "title": "...",
  "statement": "markdown: the task and all its rules. Do not include the signature, the constraints or the examples here",
  "fn": "${slot.fn || 'a camelCase function name'}",
  "params": [ { "name": "camelCase", "type": "integer | string | boolean | integer[] | string[] | integer[][] ...", "desc": "one line" } ],
  "returns": { "type": "...", "desc": "one line" },
  "constraints": [ "1 ≤ n ≤ 10^5", "..." ],
  "examples": [ { "args": [...], "out": ..., "explanation": "how the output follows" } ],
  "hidden": [ { "args": [...], "note": "2-6 words: what it checks" } ],
  "reference": "function NAME(...) { ... }   // JavaScript, NAME is the fn above",
  "generator": "function generate(rand) { return [ [...args], ... ]; }",
  "slow": "function NAME(...) { ... }   // JavaScript: the obvious brute-force solution, or \"\"",
${slot.type === 'bugfix' ? `  "buggy": { "js": "the same function in JavaScript with the planted bug(s)", "py": "the same code and the same bug(s) in Python 3" },\n` : ''}${COMMON_FIELDS}
}`,
  stdin: () => `{
  "title": "...",
  "statement": "markdown: the task and all its rules. Do not include the input/output format, constraints or samples here",
  "inputFormat": "markdown: exactly what each line of input holds",
  "outputFormat": "markdown: exactly what to print",
  "constraints": [ "1 ≤ N ≤ 10^5", "..." ],
  "examples": [ { "input": "the exact stdin text", "output": "the exact expected stdout", "explanation": "..." } ],
  "hidden": [ { "input": "...", "note": "2-6 words: what it checks" } ],
  "reference": "function solve(input) { ... }   // JavaScript: takes the whole stdin text, returns the whole stdout text",
  "generator": "function generate(rand) { return [ stdinText, ... ]; }",
  "slow": "function solve(input) { ... }   // JavaScript: the obvious brute-force solution, or \"\"",
${COMMON_FIELDS}
}`,
  class: (slot) => `{
  "title": "...",
  "statement": "markdown: one short paragraph introducing the system, without level details",
  "className": "PascalCase",
  "levels": [ ${slot.levels} objects, one per level: {
    "title": "short name of what this level adds",
    "statement": "markdown: what this level adds, and any earlier behaviour it changes",
    "methods": [ { "name": "snake_case", "params": [ { "name": "snake_case", "type": "..." } ], "returns": "type", "desc": "markdown: exact behaviour, every special case and what is returned in each" } ],
    "examples": [ { "calls": [ ["method_name", arg, ...], ... ], "out": [ one return value per call ], "explanation": "..." } ],
    "hidden": [ { "calls": [ ... ], "note": "2-6 words: what it checks" } ]
  } ],
  "reference": "class NAME { ... }   // JavaScript, all levels in one class, method names exactly as above (snake_case)",
${COMMON_FIELDS}
}`,
};

function askFor(slot, brief, slowMs) {
  const io = slot.io;
  const lines = [`THE BRIEF
${brief}
`];
  if (slot.type === 'bugfix') {
    lines.push(`QUESTION TYPE: fix the bug. The candidate gets the "buggy" code and must repair it. Plant ${slot.bugs || 'one or two'} realistic
logic bug(s) (never a syntax error, never a comment that points at it). The statement describes what the function should
do and says the given code is incorrect. The buggy code must fail at least one example or hidden test and still pass some.
Both language versions must contain the same bug(s).
`);
  }
  lines.push(`ANSWER WITH THIS JSON OBJECT
${shapeOf[io](slot)}
`);
  if (io === 'class') {
    lines.push(`RULES
- Levels build on each other. Behaviour defined at an earlier level stays valid at every later level: tests for level k
  use methods of levels 1..k only, and must give the same outputs on the finished class.
- A method may return null when the statement says "return null/None": allowed for class questions. Otherwise: ${DATA_RULES}
- Per level: 1-2 examples and 8-12 hidden tests of 4-25 calls each, covering every special case of that level's methods and
  how they interact with earlier levels. You do not give outputs for hidden tests: the app computes them.
- If time matters, it is an explicit integer timestamp argument, strictly increasing between calls; never the real clock.
- The constructor takes no arguments.
${WORDING}`);
  } else {
    lines.push(`RULES
- ${io === 'stdin' ? 'Input and output are plain text. State the format so precisely that two people would parse it the same way.' : DATA_RULES}
- examples: ${slot.examples || '2-3'}, small, and your outputs must be right: they are checked by running your reference.
- hidden: 10-14 small inputs covering every rule and every edge the constraints allow (smallest sizes, all equal, ties,
  extremes). You do not give outputs for them: the app computes them by running your reference.
- Every example, hidden input and generated input obeys the constraints exactly.
- reference: correct, efficient, plain JavaScript with no require, no imports and no console output.
- generator: rand() returns a number in [0, 1); use it and never Math.random. Return 6-8 inputs, most of them at or near the
  maximum sizes in the constraints, in different shapes: random, the worst case for the obvious slow approach, extreme values.
- slow: the obvious brute-force solution, in the same form as the reference. It must be correct on every input, only too
  slow: the app runs it on your generated inputs and at least half of them must take longer than ${slowMs / 1000} seconds. JavaScript
  does about 10^9 simple steps per second, so a plain double loop over 10^5 elements can still finish: use about 2 * 10^5 for it. More than
  that is not needed.
- If the constraints keep every input small, set both "generator" and "slow" to "". Do that too when the obvious solution is
  already as fast as the intended one: then keep every size at 1000 or less.
${WORDING}`);
  }
  return lines.join('\n');
}

// ---------------------------------------------------------------- the answer -> one normal form
// every test is { args, out?, note? }: the argument list, [stdinText], or the list of calls
const isList = Array.isArray;
const str = (v, n = 8000) => (typeof v === 'string' ? v.slice(0, n).trim() : '');
const IDENT = /^[A-Za-z_]\w{0,60}$/;

function approachOf(a) {
  const x = a && typeof a === 'object' ? a : {};
  return { idea: str(x.idea, 2000), signal: str(x.signal, 1000), complexity: str(x.complexity, 300), pitfalls: (isList(x.pitfalls) ? x.pitfalls : []).map((p) => str(p, 300)).filter(Boolean).slice(0, 5) };
}
function paramsOf(list) {
  if (!isList(list) || !list.length || list.length > 10) return null;
  const out = list.map((p) => ({ name: str(p && p.name, 60), type: str(p && p.type, 60), desc: str(p && p.desc, 500) }));
  return out.every((p) => IDENT.test(p.name)) ? out : null;
}
// -> { q } or { problem }
function normalize(slot, j) {
  if (!j) return { problem: 'Your answer was not a JSON object. Answer with the JSON object only.' };
  const io = slot.io;
  const q = { type: slot.type, io, title: str(j.title, 120), statement: str(j.statement, 12000), approach: approachOf(j.approach), reference: str(j.reference, 40000), generator: str(j.generator, 20000) };
  if (!q.title || !q.statement || !q.reference) return { problem: 'title, statement and reference are all required.' };
  // written for the app's own check only; an empty or prose answer means "nothing here is slow"
  q.slow = io !== 'class' && /\bfunction\b|=>/.test(str(j.slow, 20000)) ? str(j.slow, 20000) : '';
  if (io === 'class') {
    q.fn = str(j.className, 60);
    if (!IDENT.test(q.fn)) return { problem: 'className must be a plain identifier.' };
    if (!isList(j.levels) || j.levels.length !== slot.levels) return { problem: `levels must hold exactly ${slot.levels} levels.` };
    q.levels = [];
    const known = new Set();
    for (const [i, lv] of j.levels.entries()) {
      const methods = (isList(lv && lv.methods) ? lv.methods : []).map((m) => ({
        name: str(m && m.name, 60), params: (isList(m && m.params) ? m.params : []).map((p) => ({ name: str(p && p.name, 60), type: str(p && p.type, 60) })), returns: str(m && m.returns, 60), desc: str(m && m.desc, 4000),
      }));
      if (methods.some((m) => !/^[a-z][a-z0-9_]*$/.test(m.name))) return { problem: `level ${i + 1}: every method name must be snake_case.` };
      methods.forEach((m) => known.add(m.name));
      const calls = (c) => isList(c) && c.length > 0 && c.every((x) => isList(x) && known.has(x[0]));
      const examples = (isList(lv.examples) ? lv.examples : []).filter((e) => e && calls(e.calls) && isList(e.out)).slice(0, 3).map((e) => ({ args: e.calls, out: e.out, explanation: str(e.explanation, 2000) }));
      const hidden = (isList(lv.hidden) ? lv.hidden : []).filter((t) => t && calls(t.calls)).slice(0, 14).map((t) => ({ args: t.calls, note: str(t.note, 80) || 'hidden case' }));
      if (!examples.length || hidden.length < 5) return { problem: `level ${i + 1} needs at least 1 example (with "calls" and "out") and 8 hidden tests that only call methods of levels 1 to ${i + 1}.` };
      q.levels.push({ title: str(lv.title, 120) || `Level ${i + 1}`, statement: str(lv.statement, 8000), methods, examples, hidden });
    }
    q.generator = '';
    return { q };
  }
  q.constraints = (isList(j.constraints) ? j.constraints : []).map((c) => str(c, 300)).filter(Boolean).slice(0, 15);
  if (io === 'stdin') {
    q.fn = 'solve';
    q.inputFormat = str(j.inputFormat, 4000);
    q.outputFormat = str(j.outputFormat, 4000);
    if (!q.inputFormat || !q.outputFormat) return { problem: 'inputFormat and outputFormat are required.' };
    q.examples = (isList(j.examples) ? j.examples : []).filter((e) => e && typeof e.input === 'string' && typeof e.output === 'string').slice(0, 4).map((e) => ({ args: [e.input], out: e.output, explanation: str(e.explanation, 2000) }));
    q.hidden = (isList(j.hidden) ? j.hidden : []).filter((t) => t && typeof t.input === 'string').slice(0, 16).map((t) => ({ args: [t.input], note: str(t.note, 80) || 'hidden case' }));
  } else {
    q.fn = slot.fn || str(j.fn, 60);
    if (!IDENT.test(q.fn)) return { problem: 'fn must be a plain identifier.' };
    q.params = paramsOf(j.params);
    if (!q.params) return { problem: 'params must list every parameter with a plain name, a type and a description.' };
    q.returns = { type: str(j.returns && j.returns.type, 60), desc: str(j.returns && j.returns.desc, 500) };
    const okArgs = (a) => isList(a) && a.length === q.params.length;
    q.examples = (isList(j.examples) ? j.examples : []).filter((e) => e && okArgs(e.args) && 'out' in e).slice(0, 4).map((e) => ({ args: e.args, out: e.out, explanation: str(e.explanation, 2000) }));
    q.hidden = (isList(j.hidden) ? j.hidden : []).filter((t) => t && okArgs(t.args)).slice(0, 16).map((t) => ({ args: t.args, note: str(t.note, 80) || 'hidden case' }));
    if (slot.type === 'bugfix') {
      q.buggy = { js: str(j.buggy && j.buggy.js, 20000), py: str(j.buggy && j.buggy.py, 20000) };
      if (!q.buggy.js || !q.buggy.py) return { problem: 'buggy needs both a js and a py version.' };
    }
  }
  if (!q.examples.length || q.hidden.length < MIN_HIDDEN) return { problem: 'at least 1 complete example and 10 hidden inputs are required, each matching the parameters.' };
  return { q };
}

// ---------------------------------------------------------------- the statement as plain text (for the solver, the judge, the debrief)
function statementText(q, upTo, { title = true, examples = true } = {}) {
  const ex = (list) => list.map((e, i) => (q.io === 'stdin'
    ? `Example ${i + 1}\nInput:\n${e.args[0]}\nOutput:\n${e.out}`
    : q.io === 'class' ? `Example ${i + 1}\n${e.args.map((c, k) => `${c[0]}(${c.slice(1).map((x) => JSON.stringify(x)).join(', ')}) -> ${JSON.stringify(e.out[k])}`).join('\n')}`
      : `Example ${i + 1}\n${q.fn}(${e.args.map((x) => JSON.stringify(x)).join(', ')}) = ${JSON.stringify(e.out)}`) + (e.explanation ? `\n${e.explanation}` : '')).join('\n\n');
  if (q.io === 'class') {
    return `# ${q.title}\n${q.statement}\n\nClass: ${q.fn} (constructor without arguments)\n\n${q.levels.slice(0, upTo || q.levels.length).map((l, i) => `## Level ${i + 1}: ${l.title}\n${l.statement}\n${l.methods.map((m) => `- ${m.name}(${m.params.map((p) => `${p.name}: ${p.type}`).join(', ')}) -> ${m.returns}: ${m.desc}`).join('\n')}\n\n${ex(l.examples)}`).join('\n\n')}`;
  }
  const head = `${title ? `# ${q.title}\n` : ''}${q.statement}\n`;
  const shown = examples ? `\n${ex(q.examples)}` : '';
  const cons = q.constraints.length ? `\nConstraints\n${q.constraints.map((c) => `- ${c}`).join('\n')}\n` : '';
  if (q.io === 'stdin') return `${head}\nInput format\n${q.inputFormat}\n\nOutput format\n${q.outputFormat}\n${cons}${shown}`;
  return `${head}\nFunction: ${q.fn}(${q.params.map((p) => `${p.name}: ${p.type}`).join(', ')}) -> ${q.returns.type}\n${q.params.map((p) => `- ${p.name}: ${p.desc}`).join('\n')}\nReturns: ${q.returns.desc}\n${cons}${shown}`;
}

function solverPrompt(q) {
  const what = q.io === 'class' ? `a JavaScript class named ${q.fn} with exactly the method names in the statement (snake_case), all levels together`
    : q.io === 'stdin' ? 'a JavaScript function solve(input) that takes the whole stdin text and returns the whole stdout text'
      : `a JavaScript function named ${q.fn}`;
  return `<question>
${statementText(q)}
</question>

Write ${what}. Correctness is all that matters: prefer the simplest, most literal translation of the rules, even if it is
slow. No require, no imports, no console output. Where the statement leaves something open, take the most natural
reading. Answer with one JSON object only:
{ "unclear": [ "each point where the statement is ambiguous or contradicts itself, or nothing" ], "code": "..." }`;
}

// ---------------------------------------------------------------- checking a question by running it
const specOf = (q) => ({ io: q.io === 'class' ? 'class' : 'function', fn: q.fn });   // references are always functions or classes
const equal = (q, a, b) => (q.io === 'stdin' ? sameText(a, b) : same(a, b));
function read(o) {
  if (!o || o.error || o.tle || typeof o.out !== 'string') return { ok: false, why: o && o.tle ? 'timed out' : `crashed: ${short(o && o.error)}` };
  try { return { ok: true, v: JSON.parse(o.out) }; } catch { return { ok: false, why: 'did not return plain data' }; }
}
// all examples and hidden tests in one list, with where each belongs
function listTests(q) {
  const out = [];
  const add = (lv, level) => {
    lv.examples.forEach((t, i) => out.push({ t, level, name: `${level ? `level ${level} ` : ''}example ${i + 1}`, example: true }));
    lv.hidden.forEach((t) => out.push({ t, level, name: `${level ? `level ${level} ` : ''}hidden test "${t.note}"`, example: false }));
  };
  if (q.io === 'class') q.levels.forEach((l, i) => add(l, i + 1)); else add(q, 0);
  return out;
}

// fills in expected outputs from the reference -> list of problems (strings)
async function applyReference(q) {
  const tests = listTests(q);
  const got = await runAll('js', q.reference, specOf(q), tests.map((x) => x.t.args), REF_MS);
  const wrong = [];
  tests.forEach((x, i) => {
    const r = read(got[i]);
    if (!r.ok) { wrong.push(`${x.name}, input ${short(x.t.args)}: your reference ${r.why}`); return; }
    if (x.example && !equal(q, r.v, x.t.out)) { wrong.push(`${x.name}, input ${short(x.t.args)}: you gave the output ${short(x.t.out)}, but your reference returns ${short(r.v)}`); return; }
    if (!x.example) x.t.out = r.v;
  });
  return wrong;
}

// the solver's answers against the reference's -> { diffs: [{ x, line }], unclear, solved }
async function crossCheck(ask, q) {
  let j = null;
  let error = '';
  for (let i = 0; i < 2 && !j; i++) {      // a call that fails or gives no code gets one more try
    const r = await ask('You solve coding questions exactly as they are written. You answer with a single JSON object only.', solverPrompt(q), { effort: 'medium', limitMs: CALL_MS });
    if (r.needLogin) return { error: r.error, needLogin: true };
    const got = r.error ? null : parseJson(r.text, 'code');
    if (got && typeof got.code === 'string') j = got; else error = r.error || 'the independent solver gave no code';
  }
  if (!j) return { error };
  const tests = listTests(q);
  const got = await runAll('js', j.code, specOf(q), tests.map((x) => x.t.args), REF_MS);
  const diffs = [];
  tests.forEach((x, i) => {
    const s = read(got[i]);
    if (!s.ok || !equal(q, s.v, x.t.out)) diffs.push({ x, line: `${x.name}, input ${short(x.t.args)}: your reference returns ${short(x.t.out)}, the independent solution ${s.ok ? `returns ${short(s.v)}` : s.why}` });
  });
  return { diffs, code: j.code, unclear: (isList(j.unclear) ? j.unclear : []).map((u) => str(u, 300)).filter((u) => u && !/^(nothing|none|n\/a)\.?$/i.test(u)).slice(0, 5) };
}

// big inputs: keep the generator only when it runs and the reference handles its output inside the platform's limit
async function applyGenerator(q, limitMs) {
  q.seed = 1 + Math.floor(Math.random() * 1e9);
  q.bigCount = 0;
  if (!q.generator) return '';
  const g = await generateInputs(q.generator, q.seed, q.io === 'stdin');
  if (g.error || !g.inputs.length) return g.error || 'generate() returned no inputs';
  const inputs = g.inputs.slice(0, MAX_BIG);
  const outs = await runAll('js', q.reference, specOf(q), inputs, limitMs);
  const bad = outs.find((o) => !read(o).ok);
  if (bad) return bad.tle ? `the reference itself runs out of the ${limitMs / 1000} s time limit on a generated input: make the reference faster or the input smaller` : `the reference fails on a generated input: ${read(bad).why}`;
  if (outs.some((o) => o.ms >= limitMs / 2)) return `the reference needs more than half of the ${limitMs / 1000} s time limit on a generated input`;
  q.bigCount = inputs.length;
  return '';
}
// the numbers in a constraint, in the ways people write them: 10^5, 2 * 10^5, 10⁵, 10<sup>5</sup>, 1e5, 100,000, 100000, 100k
function numbersIn(text) {
  const out = [];
  const t = String(text).replace(/<sup>\s*(\d+)\s*<\/sup>/gi, '^$1').replace(/[⁰¹²³⁴-⁹]+/g, (x) => '^' + [...x].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join(''))
    .replace(/\\(cdot|times)/g, '*').replace(/[{}$\\]/g, '').replace(/\*\*/g, '^')
    .replace(/(?:(\d+(?:\.\d+)?)\s*[*·×⋅x]\s*)?(\d+)\s*\^\s*(\d+)/gi, (_, k, base, e) => { out.push(Number(k || 1) * Number(base) ** Number(e)); return ' '; });
  for (const m of t.matchAll(/(\d{1,3}(?:[,_ \u00a0\u202f]\d{3})+(?!\d)|\d+(?:\.\d+)?(?:e\d+)?)(?:(k\b)|\s*(thousand|million)\b)?/gi)) out.push(Number(m[1].replace(/[,_ \u00a0\u202f]/g, '')) * (m[3] && /million/i.test(m[3]) ? 1e6 : m[2] || m[3] ? 1e3 : 1));
  return out;
}
// Do the constraints allow large inputs? Limits on a value are left out where they can be told apart: "arr[i] ≤ 10^6",
// "each element ...", a number parameter that is not itself a size, and anything over 10^7 (no input holds that many items).
function allowsLarge(q) {
  const SIZE = /\blen(gth)?s?\b|\bsizes?\b|\bnumber of\b|\bcount\b|\b(over|across)\b|[\d⁰¹²³⁴-⁹>}$]\s*(characters|elements|items|numbers|rows|columns|lines|queries|calls)\b/i;
  const VALUE = /\w\s*(\[[^\d\]]+\]|_\{?[a-z]\b)|\b(each|every|all|any)\b|\bvalues?\b|\belements? (of|in)\b/i;
  return (q.constraints || []).flatMap((c) => c.split(/;|,\s+|\band\b/)).some((part) => {
    if (!numbersIn(part).some((n) => n >= BIG_SIZE && n <= 1e7)) return false;
    if (SIZE.test(part)) return true;
    if (VALUE.test(part)) return false;
    const named = (q.params || []).filter((p) => new RegExp(`(^|[^\\w])${p.name}([^\\w]|$)`).test(part));
    return !named.length || named.some((p) => !/^(int|integer|long|number)$/i.test(p.type) || SIZE.test(p.desc));
  });
}

// Would slow code fail the large tests? -> '' when it does, else what is wrong
async function slowProblem(q, slowMs) {
  if (!q.slow) return 'the constraints allow large inputs, but "slow" is empty, so nothing proves that a slow solution fails';
  const small = listTests(q);
  const outs = await runAll('js', q.slow, specOf(q), small.map((x) => x.t.args), REF_MS);   // a "slow" that hangs or is wrong proves nothing
  for (const [i, x] of small.entries()) {
    const r = read(outs[i]);
    if (!r.ok || !equal(q, r.v, x.t.out)) return `the "slow" solution must be correct, but on ${x.name}, input ${short(x.t.args)}, it ${r.ok ? `returns ${short(r.v)}` : r.why} (the reference returns ${short(x.t.out)})`;
  }
  const made = await generateInputs(q.generator, q.seed, q.io === 'stdin');
  if (made.error) return made.error;
  const big = await runAll('js', q.slow, specOf(q), made.inputs.slice(0, q.bigCount), slowMs);
  const failed = big.map((o) => !!(o.tle || o.ms > slowMs || /^Memory limit/.test(o.error || '')));
  if (failed.filter(Boolean).length * 2 >= big.length) return '';
  return `the "slow" solution is fast enough on ${failed.filter((f) => !f).length} of the ${big.length} generated inputs (${big.map((o, i) => (failed[i] ? 'too slow' : o.error ? 'crashed' : `${o.ms} ms`)).join(', ')}; the limit is ${slowMs} ms), so a brute-force answer would pass`;
}
// Large tests that slow code fails. A problem gets one repair of the generator. -> '' or what is still wrong
async function largeTests(ask, q, limitMs, slowMs) {
  const large = !!q.slow || allowsLarge(q);
  const problem = async () => (await applyGenerator(q, limitMs)) || (large ? (q.bigCount ? slowProblem(q, slowMs) : 'the constraints allow large inputs, but there is no generator') : '');
  const why = await problem();
  if (!why) { if (large) q.speedChecked = true; return ''; }
  const before = { generator: q.bigCount ? q.generator : '', seed: q.seed, bigCount: q.bigCount, slow: q.slow };
  const r = await ask(SYSTEM, `The generator of large tests for this question does not do its job: ${why}.

${statementText(q)}

REFERENCE
${q.reference}

GENERATOR
${q.generator || '(none)'}

SLOW (a correct brute-force solution that the large tests must catch)
${q.slow || '(none)'}

Answer with a JSON object: { "generator": "function generate(rand) { ... }", "slow": "..." }. Give "slow" only when it has to
change; it has the same form as the reference. generate returns 6-8 ${q.io === 'stdin' ? 'stdin texts: [ text, ... ]' : 'argument lists: [ [...args], ... ]'}, most of them at or near the maximum
sizes that the constraints allow, in different shapes (random, the worst case for the obvious slow approach, extreme values),
using rand() (a number in [0, 1)) and never Math.random. At least half of them must take the slow solution longer than
${slowMs / 1000} seconds. Every input obeys the constraints.`, { effort: 'medium', limitMs: CALL_MS });
  const j = r.error ? null : parseJson(r.text, 'generator');
  let still = why;
  if (j && typeof j.generator === 'string' && j.generator.trim()) {
    q.generator = j.generator;
    if (large && typeof j.slow === 'string' && j.slow.trim()) q.slow = j.slow;
    still = await problem();
    if (!still) { if (large) q.speedChecked = true; return ''; }
  }
  if (!q.bigCount || still === why) Object.assign(q, before);      // the repair broke what worked, or never came
  return large ? still : '';
}

// does the planted bug behave: runs, fails something, passes something, in both languages?
async function bugProblem(q) {
  const tests = listTests(q);
  for (const lang of ['js', 'py']) {
    const outs = await runAll(lang, q.buggy[lang], specOf(q), tests.map((x) => x.t.args), REF_MS);
    if (outs.some((o) => /Python was not found/.test((o && o.error) || ''))) continue;
    const pass = outs.filter((o, i) => { const r = read(o); return r.ok && equal(q, r.v, tests[i].t.out); }).length;
    if (outs.some((o) => /does not run|No function named/.test((o && o.error) || ''))) return `the buggy ${lang} code does not load: ${short(outs[0].error)}`;
    if (pass === tests.length) return `the buggy ${lang} code passes every test: the bug has no effect, or no test catches it`;
    if (pass === 0) return `the buggy ${lang} code fails every test: make the bug subtler, so the code is right for some inputs`;
  }
  return '';
}

// ---------------------------------------------------------------- one question, start to finish
// ask: agent.askOnce. note(text): progress for the page. -> { ok: true, q } | { ok: false, why, needLogin? }
// limitMs: the time the reference may use; slowMs: the platform's JavaScript limit, which a slow solution must break
async function writeQuestion({ ask, slot, brief, limitMs, slowMs = limitMs, note = () => {} }) {
  const base = askFor(slot, brief, slowMs);
  let feedback = '';
  let why = 'no answer';
  let spare = null;                   // the best sound question that missed something (fewest misses, then closest to the wanted difficulty): used when no round gets everything right
  for (let round = 0; round < 3; round++) {
    note(round ? 'Fixing what the checks found' : 'Writing the question and its tests');
    const r = await ask(SYSTEM, base + feedback, { effort: slot.effort || 'high', limitMs: CALL_MS });
    if (r.needLogin) return { ok: false, why: r.error, needLogin: true };
    if (r.error) { why = r.error; continue; }
    const n = normalize(slot, parseJson(r.text));
    if (n.problem) { why = n.problem; feedback = `\n\nYOUR PREVIOUS ANSWER WAS REJECTED: ${n.problem}`; continue; }
    const q = n.q;
    const again = (title, lines) => {
      why = lines[0];
      feedback = `\n\nYOUR PREVIOUS ANSWER\n${short(r.text, 60000)}\n\n${title}\n${lines.slice(0, 12).map((l) => `- ${l}`).join('\n')}\n\nReturn the full corrected JSON object. Keep what was right.`;
    };
    note('Running the reference solution');
    const wrong = await applyReference(q);
    if (wrong.length) { again('THE APP RAN YOUR REFERENCE AND FOUND PROBLEMS. Work out which side is wrong (the reference, the example, or an input that breaks the constraints) and fix it:', wrong); continue; }
    if (slot.type === 'bugfix') {
      const p = await bugProblem(q);
      if (p) { again('THE PLANTED BUG DOES NOT WORK:', [p]); continue; }
    }
    note(judged(q) ? 'Solving it independently and checking the difficulty' : 'Checking it with an independent solver');
    const [c, level] = await Promise.all([crossCheck(ask, q), judged(q) ? judge(ask, q) : { error: 'not judged' }]);
    const login = [c, level].find((x) => x.needLogin);
    if (login) return { ok: false, why: login.error, needLogin: true };
    if (c.error) { q.checked = false; q.checkedWhy = short(c.error, 300); } else {
      if (c.diffs.length) {
        const visible = c.diffs.some((d) => d.x.example);
        const dropped = new Set(c.diffs.map((d) => d.x.t));
        const groups = q.io === 'class' ? q.levels : [q];
        const enough = groups.every((g) => g.hidden.filter((t) => !dropped.has(t)).length >= MIN_HIDDEN);
        // first time round, let the author fix the wording; after that, drop the few tests that are still in dispute
        if (round < 1 || visible || !enough) {
          again(`AN INDEPENDENT SOLVER, SEEING ONLY YOUR STATEMENT, GOT DIFFERENT ANSWERS. Either the statement is ambiguous or incomplete there (fix the wording), or your reference does not follow it (fix the reference):`,
            [...c.diffs.map((d) => d.line), ...c.unclear.map((u) => `the solver found this unclear: ${u}`)]);
          continue;
        }
        for (const g of groups) g.hidden = g.hidden.filter((t) => !dropped.has(t));
      }
      q.checked = true;
    }
    note('Building the large tests');
    const speed = await largeTests(ask, q, limitMs, slowMs);
    if (speed) q.speedChecked = false;
    // everything that does not fit goes back in one message. Without a rating (the judge was not available) the question passes as it is.
    const issues = [];
    if (!level.error) {
      q.rating = level.rating;
      const miss = fits(slot, level.rating, level.solution);
      q.difficultyOk = !miss;
      if (miss) issues.push(`DIFFICULTY: ${miss} Change the core task or its constraints until the idea itself is as hard as it should be. Do not add rules, cases or story as decoration.`);
    }
    const limits = limitProblems(slot, q);
    q.limitsOk = !limits.length;
    if (limits.length) q.limitsWhy = limits.join('; ');
    issues.push(...limits.map((l) => `SIZE: ${l}. Change the task itself, not the formatting of the code.`));
    if (speed) issues.push(`THE LARGE TESTS DO NOT YET CATCH SLOW SOLUTIONS: ${speed}. Change the constraints, the generator or the slow solution so that brute force runs out of time; or, if nothing slow is natural here, keep every size at 1000 or less and set "generator" and "slow" to "".`);
    if (!issues.length) return { ok: true, q };
    const mine = { q, issues: issues.length, off: q.rating === undefined ? 0 : distance(slot, q.rating) };
    if (!spare || mine.issues < spare.issues || (mine.issues === spare.issues && mine.off <= spare.off)) spare = mine;
    again('THE QUESTION IS SOUND, BUT IT DOES NOT FIT ITS SLOT YET. Fix all of this at once:', issues);
  }
  return spare ? { ok: true, q: spare.q } : { ok: false, why };
}

// every test for a question (or one level of it), with expected outputs: examples, hidden, then large (regenerated from
// the stored seed, never stored themselves)
async function testsFor(q, level, limitMs) {
  const g = q.io === 'class' ? q.levels[level - 1] : q;
  const list = [];
  for (const e of g.examples) list.push({ args: e.args, out: e.out, kind: 'example' });
  for (const t of g.hidden) list.push({ args: t.args, out: t.out, kind: 'hidden', note: t.note });
  if (q.generator && q.bigCount) {
    const made = await generateInputs(q.generator, q.seed, q.io === 'stdin');
    if (!made.error) {
      const inputs = made.inputs.slice(0, q.bigCount);
      const outs = await runAll('js', q.reference, specOf(q), inputs, limitMs * 2);
      inputs.forEach((args, i) => { const r = read(outs[i]); if (r.ok) list.push({ args, out: r.v, kind: 'large', note: 'maximum size' }); });
    }
  }
  return list;
}

module.exports = { writeQuestion, testsFor, statementText, parseJson, normalize, short, allowsLarge };
