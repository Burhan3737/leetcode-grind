// Does a question fit its slot? Two checks: how hard it is (a judge) and how big it is (lines of code, words to read).
//
// The judge. Claude places the question on a ladder of well-known ones and gives it a number on the scale of LeetCode's contest
// ratings (measured from how many contestants solved a problem). It sees the statement only: not the title, the platform, the slot or
// the wanted difficulty, so nothing pulls its answer towards what we hope for.
//   Validated in December 2026 on contest problems from September to December 2026, against their measured ratings. Scored once on 38
//   problems that were not used for tuning: rank correlation 0.95, none two levels off, 1 of 38 fitting questions rejected, 41 of 53
//   clear misfits caught.
//   Those numbers hold only for this exact setup: the prompt, the ladder, effort 'medium', the mean of two calls, SHIFT, TOLERANCE,
//   and the Claude model of that time. Change one of them and it has to be validated again.
// Which ratings a platform's "easy" or "medium" stands for is our own assumption: no platform publishes one.
const { linesFor } = require('./platforms');

const RANGE = { easy: [0, 1400], 'easy to medium': [1200, 1650], medium: [1400, 1900], 'medium to hard': [1600, 2200], hard: [1900, 2500] };
const SHIFT = 170;                    // the judge rates this much too low on average
const TOLERANCE = 150;                // a miss smaller than this is within its error
const JUDGE_MS = 150000;

const LADDER = [[1104, 'Running sum of an array'], [1213, 'K points closest to the origin'], [1286, 'Repeatedly remove adjacent equal letters from a string'], [1432, 'Rotting oranges: minutes until a grid is all rotten (multi-source BFS)'],
  [1552, 'Largest sum of a length-K subarray whose elements are distinct'], [1655, 'Longest run of 1s if you may flip K zeros'], [1765, 'Koko eating bananas: smallest speed that finishes in H hours'], [1786, 'Fewest insertions to make a string a palindrome'],
  [1964, 'Bus routes: fewest buses between two stops'], [2022, 'Best profit from non-overlapping weighted jobs'], [2200, 'Shortest walk that visits every node of a small graph'], [2306, 'Shortest subarray with sum at least K, negatives allowed'], [2422, 'Cheapest way to merge stone piles K at a time']];
const SYS = 'You judge how hard coding questions are for people. You answer with a single JSON object only.';
const PROMPT = (t) => `Below is a ladder of well-known questions. The number is a difficulty rating measured from how many contestants solved each one (like a chess rating: higher is harder).

${LADDER.map(([r, n]) => `${r}  ${n}`).join('\n')}

QUESTION TO PLACE
${t}

First work out the intended solution that is fast enough for the constraints. Then judge how hard it is for a person who has never seen it: how hard the key idea is to
find, how many separate ideas must be combined, and how easy it is to get the code or an edge case wrong. A long statement with simple rules is not hard by itself, and a short one can be.
Compare it with the ladder: find the hardest question that is clearly easier and the easiest one that is clearly harder, then place it between them.

JSON: { "solution": "one or two sentences", "easier": <rating>, "harder": <rating>, "rating": <your number> }`;

// bug-fix and four-level questions were not part of the validation
const judged = (q) => q.io !== 'class' && q.type === 'code';

// -> { rating, solution } | { error, needLogin? }
async function judge(ask, q) {
  const { statementText, parseJson } = require('./author');       // here, because author.js needs this file first
  const prompt = PROMPT(statementText(q, 0, { title: false }));
  const answers = await Promise.all([1, 2].map(async () => {
    try {
      const r = await ask(SYS, prompt, { effort: 'medium', limitMs: JUDGE_MS });
      if (r.error) return { error: r.error, needLogin: r.needLogin };
      const j = parseJson(r.text, 'rating');
      const rating = j ? Number(j.rating) : NaN;
      return rating >= 500 && rating <= 4000 ? { rating, solution: typeof j.solution === 'string' ? j.solution.trim().slice(0, 400) : '' } : { error: 'the difficulty judge gave no usable rating' };
    } catch (e) { return { error: String((e && e.message) || e) }; }
  }));
  const login = answers.find((a) => a.needLogin);
  if (login) return { error: login.error, needLogin: true };
  const good = answers.filter((a) => a.rating);
  if (!good.length) return { error: answers[0].error };
  return { rating: Math.round(good.reduce((n, a) => n + a.rating, 0) / good.length) + SHIFT, solution: good.map((a) => a.solution).find(Boolean) || '' };
}

// how far a rating lies outside the slot's range (0 inside it)
function distance(slot, rating) {
  const r = RANGE[slot.difficulty];
  return r ? Math.max(r[0] - rating, rating - r[1], 0) : 0;
}
// '' or what is wrong, for the author
function fits(slot, rating, solution = '') {
  const range = RANGE[slot.difficulty];
  if (!range || (rating >= range[0] - TOLERANCE && rating < range[1] + TOLERANCE)) return '';
  const near = LADDER.filter(([n]) => n >= range[0] && n <= range[1]);
  const steps = [near[0], near[near.length - 1]].map(([n, name]) => `"${name}" is ${n}`).join(' and ');
  return `it is too ${rating < range[0] ? 'easy' : 'hard'} for this slot: rated about ${rating} on the ladder where ${steps}, and it should be ${range[0]}-${range[1]}.${solution ? ` The solution the judge found: ${solution}` : ''}`;
}
// for the report: 'fits' | 'easier' | 'harder' | 'unchecked' | 'kind' (never checked for this kind), or undefined for a question from
// before this check existed
function verdict(slot, q) {
  if (q.limitsOk === undefined) return undefined;
  if (!judged(q)) return 'kind';
  if (q.difficultyOk === undefined) return 'unchecked';
  return q.difficultyOk ? 'fits' : q.rating < RANGE[slot.difficulty][0] ? 'easier' : 'harder';
}

// ---------------------------------------------------------------- size
// Lines that hold code. Blank lines, comments and lines of only brackets do not count. Several statements on one line count one each, so
// packed code is not mistaken for a short solution; a statement spread over several lines counts them all, as on the page.
function codeLines(src) {
  const code = String(src || '').replace(/\r\n?/g, '\n');
  const starts = [];                   // per line: statements that begin on it, and whether it holds any code
  let line = 0;
  let fresh = true;                    // the next word begins a statement
  let last = '';                       // the last significant character, and the text of the statement so far
  let text = '';
  const stack = [];                    // open brackets: 'block' (statements inside) or 'expr'
  const row = () => (starts[line] = starts[line] || { n: 0, code: false });
  const inExpr = () => stack.length > 0 && stack[stack.length - 1] === 'expr';
  const word = () => { row().code = true; if (fresh && !inExpr()) { row().n++; fresh = false; } };
  for (let i = 0; i < code.length; i++) {
    const c = code[i];
    if (c === '\n') { line++; text += ' '; continue; }
    if (/\s/.test(c)) { text += ' '; continue; }
    if (c === '/' && code[i + 1] === '/') { while (i + 1 < code.length && code[i + 1] !== '\n') i++; continue; }
    if (c === '/' && code[i + 1] === '*') { const end = code.indexOf('*/', i + 2); const stop = end < 0 ? code.length : end + 2; line += code.slice(i, stop).split('\n').length - 1; i = stop - 1; continue; }
    const regex = c === '/' && (!last || /[(,=:[!&|?{};+\-*%~^<>]/.test(last) || /\b(return|case|typeof)\s*$/.test(text));
    if (c === '"' || c === "'" || c === '`' || regex) {
      word();
      for (let set = false, k = i + 1; k <= code.length; k++) {     // to the closing quote; inside [...] of a regex, "/" is a plain character
        i = k;
        if (code[k] === '\\') { if (code[k + 1] === '\n') line++; k++; continue; }
        if (code[k] === '\n') { line++; row().code = true; }
        if (regex && code[k] === '[') set = true; else if (regex && code[k] === ']') set = false;
        else if (code[k] === c && !set) break;
      }
      last = '"'; text += '"';
      continue;
    }
    if (c === '(' || c === '[') stack.push('expr');
    else if (c === ')' || c === ']') stack.pop();
    else if (c === '{') {
      // a block follows ")", "=>", else/do/try/finally, a class head, another statement or a case label; anything else is an object
      const block = !last || /[){;]/.test(last) || (last === '}' && !inExpr()) || /=>\s*$|\b(else|do|try|finally)\s*$|\bclass\b[^{}]*$|\b(case\b[^;{}]*|default\s*):\s*$/.test(text);
      stack.push(block ? 'block' : 'expr');
      if (block) { fresh = true; text = ''; }
    } else if (c === '}') { if (stack.pop() === 'block') { fresh = !inExpr(); text = ''; } } else if (c === ';') { if (!inExpr()) { fresh = true; text = ''; } } else if (/[\w$]/.test(c)) word();
    last = c;
    text += c;
  }
  return starts.reduce((n, x) => n + (x && x.code ? Math.max(1, x.n) : 0), 0);
}
const WPM = 180;
// What a slot can measure: the size of the solution, and the time it takes just to read the task -> [what is wrong, ...]
// Style varies a lot, so only a reference far outside the range is a problem.
function limitProblems(slot, q) {
  const { statementText } = require('./author');
  const out = [];
  const lines = linesFor(slot);
  if (lines) {
    const n = codeLines(q.reference);
    if (n < lines[0] / 2) out.push(`the reference solution is only about ${n} lines of code, and this slot calls for ${lines[0]}-${lines[1]}: the task is too small`);
    if (n > lines[1] * 1.6) out.push(`the reference solution is about ${n} lines of code, and this slot calls for ${lines[0]}-${lines[1]}: the task is too big`);
  }
  if (q.io !== 'class' && slot.minutes) {
    const words = statementText(q, 0, { title: false, examples: false }).split(/\s+/).filter(Boolean).length;
    const max = Math.floor((slot.minutes / 3) * WPM);
    if (words > max) out.push(`the statement has ${words} words, which takes too long to read in a slot of ${slot.minutes} minutes: stay under ${max}`);
  }
  return out;
}

module.exports = { judge, judged, fits, distance, verdict, codeLines, limitProblems, RANGE, SYS, PROMPT, LADDER };
