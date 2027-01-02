// The critical-line drill: a whole solution with one line missing. You type that line, and it runs against real tests.
//
//   The code runs through grade() in app/oa/runner.js, so your line gets the same sandbox, time limit and process
//   handling as the OA simulator. Nothing is saved: the drill does not touch tracker.csv.
//   The answer, the reason and the expected outputs stay here until a line passes or the page asks for them (reveal).
const { grade, pyCommand } = require('../oa/runner');
const { getCatalog } = require('../catalog');
const BANK = require('./bank');

const LIMIT_MS = 2000;      // per test
const MAX_LINE = 300;       // characters
const MAX_GOT = 2000;       // a longer result is not sent to the page
const TOKENS = { js: '/*LINE*/', py: '#LINE#' };

const LANGS = Object.keys(TOKENS);
const byLc = new Map(BANK.map((e) => [e.lc, e]));
const catalog = new Map(getCatalog().problems.map((p) => [p.lc, p]));
const patternOf = (e) => catalog.get(e.lc).pattern;

function needLang(lang) {
  if (!LANGS.includes(lang)) throw Object.assign(new Error('The language must be js or py.'), { status: 400 });
}

// what the page may see before you answer
function publicItem(e, lang) {
  const { lc, title, slug, diff, pattern } = catalog.get(e.lc);
  return { lc, title, slug, diff, pattern, prompt: e.prompt, code: e[lang].code, token: TOKENS[lang] };
}
function list(lang) {
  needLang(lang);
  return BANK.map((e) => publicItem(e, lang));
}

// A random problem you have not seen, from another pattern than the last one (seenLcs: in the order you saw them).
// It leaves out a choice that would force the same pattern twice in a row later on. When everything was seen, it
// starts again with the one seen longest ago.
function next(lang, seenLcs = []) {
  needLang(lang);
  const seen = seenLcs.map((lc) => byLc.get(String(lc))).filter(Boolean);
  const last = seen.length ? patternOf(seen[seen.length - 1]) : '';
  const fresh = BANK.filter((e) => !seen.includes(e));
  if (!fresh.length) {
    const oldest = [...BANK].sort((a, b) => seen.lastIndexOf(a) - seen.lastIndexOf(b));
    return publicItem(oldest.find((e) => patternOf(e) !== last), lang);
  }
  const other = fresh.filter((e) => patternOf(e) !== last);
  const safe = other.filter((e) => {
    const left = fresh.filter((x) => x !== e).map(patternOf);
    // n problems can be put in order without a repeat if no pattern has more than half of them, rounded up
    // (rounded down for the pattern that was just used)
    return left.every((p) => left.filter((x) => x === p).length <= (p === patternOf(e) ? left.length : left.length + 1) / 2);
  });
  const pool = [safe, other, fresh].find((l) => l.length);
  return publicItem(pool[Math.floor(Math.random() * pool.length)], lang);
}

// the solution with your line in the blank, at the blank's own indentation
// (a function as the replacement: "$&" in your line is then plain text)
const fill = (lang, entry, line) => entry[lang].code.replace(TOKENS[lang], () => line.trim());

// the last line of an error text, with the line number: Python errors come with the whole traceback
function shortError(text) {
  const lines = String(text).replace(/^Your code does not run: /, '').split('\n').map((l) => l.trim()).filter(Boolean);
  const message = lines[lines.length - 1] || 'error';
  const at = [...String(text).matchAll(/File "solution\.py", line (\d+)/g)].pop();
  return at && !/\(line \d+\)$/.test(message) ? `${message} (line ${at[1]})` : message;
}
// a function that Node has but the sandbox does not, such as structuredClone: say so, it is no typing mistake
const noSuchHere = (message) => message.replace(/^ReferenceError: (\w+) is not defined/, (m, name) => (name in globalThis ? `${name} is not available here. Write it with plain JavaScript.` : m));
// A JavaScript line that should open a block but has no { gives an error far below it. The closing } is on the
// screen, so the hint gives nothing away.
const missingBrace = (lang, entry, line) => lang === 'js' && entry.js.answer.endsWith('{') && line.split('{').length <= line.split('}').length;

const noLine = (line) => typeof line !== 'string' || !line.trim();
function refusal(lang, entry, line) {
  if (!LANGS.includes(lang)) return 'The language must be js or py.';
  if (!entry) return 'There is no drill for that problem.';
  if (noLine(line)) return 'Type the missing line first.';
  if (line.length > MAX_LINE) return `Keep it to one line of at most ${MAX_LINE} characters.`;
  if (/[\r\n\u2028\u2029]/.test(line)) return 'Type one line only, without line breaks.';
  return '';
}

// runs your line -> { ok, status, failing?: { args, expected, got? }, message?, answer?, why? }
//   status: pass | wrong | error | syntax | tle | refused | no-python, or revealed (reveal without a line: nothing runs)
async function check(lang, lc, line, { reveal = false } = {}) {
  const entry = byLc.get(String(lc));
  const solution = entry && LANGS.includes(lang) ? { answer: entry[lang].answer, why: entry.why } : {};
  const result = (r) => ({ ...r, ...(r.ok || reveal === true ? solution : {}) });
  if (reveal === true && solution.answer && noLine(line)) return result({ ok: false, status: 'revealed' });
  const no = refusal(lang, entry, line);
  if (no) return result({ ok: false, status: 'refused', message: no });

  const graded = await grade(lang, fill(lang, entry, line), entry.spec, entry.tests, LIMIT_MS);
  const i = graded.findIndex((r) => r.status !== 'pass');
  if (i === -1) return result({ ok: true, status: 'pass' });
  const bad = graded[i];
  if (lang === 'py' && !pyCommand()) return result({ ok: false, status: 'no-python', message: bad.error });
  if (bad.status === 'error' && bad.error.startsWith('Your code does not run: ')) {
    let message = shortError(bad.error);
    // the error ends with its line number, not with a full stop
    if (missingBrace(lang, entry, line)) message = `${message.replace(/\.$/, '')}. This line has to open the block with {.`;
    return result({ ok: false, status: 'syntax', message });
  }
  const failing = { args: entry.tests[i].args, expected: entry.tests[i].out };
  let message = 'The result is wrong for this input.';
  if (bad.status === 'tle') message = `No result after ${LIMIT_MS / 1000} seconds for this input. Does the loop ever end?`;
  else if (bad.status === 'error') message = noSuchHere(shortError(bad.error));
  else if (JSON.stringify(bad.got).length <= MAX_GOT) failing.got = bad.got;
  else message = 'The result is wrong for this input, and too long to show.';
  return result({ ok: false, status: bad.status, failing, message });
}

// ---------------------------------------------------------------- the API (app/server.js calls handle)
// One check at a time, like a run in the OA simulator: pressing Enter twice does not start a second set of processes.
// A check always ends by itself (every test has a time limit), also when the browser is closed in the meantime.
let busy = false;
async function handle(method, action, params, body) {
  if (method === 'GET' && action === '') {
    const lang = params.get('lang');
    if (!LANGS.includes(lang)) return { status: 400, body: { error: 'The language must be js or py.' } };
    return { status: 200, body: { items: list(lang), next: next(lang, (params.get('seen') || '').split(',')).lc } };
  }
  if (method !== 'POST' || action !== 'check') return { status: 404, body: { error: 'Not found' } };
  const answer = (status, r) => ({ status, body: status === 200 ? r : { ...r, error: r.message } });
  const run = async () => {
    const r = await check(body.lang, body.lc, body.line, { reveal: body.reveal === true });
    if (r.status !== 'refused') return answer(200, r);
    return answer(LANGS.includes(body.lang) && !byLc.has(String(body.lc)) ? 404 : 400, r);
  };
  if (noLine(body.line)) return run();      // nothing to run: it only shows the answer, or refuses
  if (busy) return answer(429, { ok: false, status: 'busy', message: 'Your last line is still being checked.' });
  busy = true;
  try { return await run(); } finally { busy = false; }
}

module.exports = { LIMIT_MS, list, next, check, fill, handle };
