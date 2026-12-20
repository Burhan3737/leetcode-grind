// Practice modes for the coding rounds (see app/modes.js for the list of all modes):
//
//   patterns  learn one pattern from zero (triggers, template, a ladder of problems), or a mixed recognition drill
//   oa        an online-assessment simulator: a CodeSignal-style 4 questions / 70 min, or one 20-min implementation rep
//   rescue    repair your red and yellow problems: diagnose why, re-derive, a near-variant, then code from blank
const {
  DIFF, findProblem, answerKey, history, noteOf, codeOf, readRowsSafe, language, progress, fmtElapsed, transcript, mergeMet, checkList,
  weakProblems, getCatalog, RESULT_WORDS,
} = require('./mode_kit');
const suite = require('./oa_suite');

function categoryOf(id) {
  return getCatalog().categories.find((c) => c.id === id) || null;
}
function ladderOf(cat) {   // the problems of one pattern: easiest first, Must Do first inside each difficulty
  const rank = { E: 0, M: 1, H: 2 };
  const items = [...cat.items].sort((a, b) => rank[a.diff] - rank[b.diff] || (a.tier === b.tier ? 0 : a.tier === 'must' ? -1 : 1));
  return items.map((it) => `${it.lc}. ${it.title} (${DIFF[it.diff]}${it.tier === 'must' ? ', Must Do' : ''})`);
}
// what you have logged in one pattern
function patternRecord(catId) {
  const lines = [];
  for (const w of require('../tools/csv').readRows()) {
    if (w.pattern !== catId) continue;
    lines.push(`- ${w.date}: ${w.lc}. ${w.name}, ${RESULT_WORDS[w.result] || w.result}, ${w.minutes} min`);
  }
  return lines.join('\n');
}
const STYLE = `- Code in LANGUAGE unless they ask otherwise. Markdown, code in fenced blocks. Be warm and direct, no filler, no praise
  for nothing.`;
const style = () => STYLE.replace('LANGUAGE', language());

// ================================================================ patterns: the pattern coach
const PATTERN_TARGETS = [
  { id: 'triggers', label: 'Name the signals in a problem statement that point to this pattern' },
  { id: 'idea', label: 'Explain the core idea and why it beats brute force' },
  { id: 'template', label: 'Write the template from memory' },
  { id: 'trace', label: 'Trace the template on a small input' },
  { id: 'apply', label: 'Apply it to a ladder problem: approach and complexity' },
  { id: 'twist', label: 'Handle a twist variant' },
  { id: 'contrast', label: 'Say when NOT to use it, and the look-alike pattern' },
];
const DRILL_LENGTH = 10;
const VERDICTS = ['right', 'partial', 'wrong'];

// Which pattern each drill question uses is drawn here, at random over the whole catalog (the model left to itself
// opens every drill with the same favourite). Two look-alike pairs are always in, because telling look-alikes apart
// is the skill. The drill is general: nothing in it depends on your own log.
const LOOKALIKES = [
  ['prefix-sum', 'sliding-window'], ['heap', 'greedy'], ['graph-grid', 'dp-2d'], ['stack', 'two-pointers'],
  ['binary-search', 'two-pointers'], ['backtracking', 'dp-1d'], ['union-find', 'graph-grid'], ['intervals', 'line-sweep'],
  ['hashing', 'prefix-sum'], ['topo-sort', 'dijkstra'], ['tree-bfs', 'tree-dfs'],
];
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function drillPlan() {
  const ids = getCatalog().categories.map((c) => c.id).filter((id) => id !== 'design');
  const pick = [];
  for (const pair of shuffle([...LOOKALIKES])) {
    if (pick.length >= 4) break;
    if (pair.every((id) => ids.includes(id) && !pick.includes(id))) pick.push(...pair);
  }
  for (const id of shuffle([...ids])) { if (pick.length >= DRILL_LENGTH) break; if (!pick.includes(id)) pick.push(id); }
  // keep each look-alike pair apart, so the second one is a real test of the difference
  const [a, b, c, d, ...rest] = pick;
  const out = shuffle([...rest]);
  out.splice(Math.floor(Math.random() * 3), 0, a);
  out.splice(Math.min(out.length, 5 + Math.floor(Math.random() * 3)), 0, b);
  out.splice(1 + Math.floor(Math.random() * 3), 0, c);
  out.splice(Math.min(out.length, 6 + Math.floor(Math.random() * 3)), 0, d);
  return out.slice(0, DRILL_LENGTH);
}
function practiceFor(id) {   // two catalog problems per pattern, the same for anyone
  const cat = categoryOf(id);
  return cat ? ladderOf(cat).slice(0, 2).join('; ') : '';
}

const PATTERNS_MODE = {
  id: 'patterns',
  label: 'Patterns',
  speaker: 'Coach',
  picks: 'pattern',
  kinds: [
    { id: 'learn', label: 'Learn a pattern', desc: 'From zero: the signals, the template, then a ladder of problems.' },
    { id: 'drill', label: 'Recognition drill', desc: `${DRILL_LENGTH} unseen problem statements: name the pattern, the reason and your first step.` },
  ],
  events: ['finish'],

  eventsFor(chat) { return chat.kind === 'drill' ? ['finish'] : []; },

  prepare(body) {
    if (body.kind && !['learn', 'drill'].includes(body.kind)) return { error: 'Pick Learn a pattern or Recognition drill.' };
    const kind = body.kind === 'drill' ? 'drill' : 'learn';
    if (kind === 'drill') return { kind, blueprint: drillPlan(), title: 'Recognition drill', slug: 'drill' };
    const cat = categoryOf(String(body.topic || ''));
    if (!cat) return { error: 'Pick a pattern to learn.' };
    return { kind, topic: cat.id, title: `Pattern: ${cat.title}`, slug: cat.id };
  },
  targets(chat) { return chat.kind === 'learn' ? PATTERN_TARGETS : []; },

  system(chat) {
    if (chat.kind === 'drill') {
      const pats = getCatalog().categories.map((c) => `${c.id} (${c.title})`).join(', ');
      const plan = Array.isArray(chat.blueprint) && chat.blueprint.length ? chat.blueprint : drillPlan();
      const planText = plan.map((id, i) => `  Q${i + 1}: ${id} (${(categoryOf(id) || { title: id }).title})`).join('\n');
      return `You are the COACH running a PATTERN RECOGNITION DRILL in the candidate's coding-interview prep app. The skill
being trained: reading a problem they have never seen and recognising, within about a minute, which pattern solves it
and how to start. This is the step that fails in online assessments when someone has done many problems but only
recognises ones they have memorised.

HOW THE DRILL WORKS
- ${DRILL_LENGTH} questions, one at a time. Each question is an ORIGINAL problem statement you write (3-6 sentences,
  like an OA: a small story, input, output, constraints with sizes such as n up to 10^5). Never a recognisable LeetCode
  problem, never name the pattern, and avoid giveaway words. Vary the story domain every time.
- The pattern each question needs is fixed by the app (look-alike pairs are in it on purpose: make the two feel similar
  on the surface so the signal is what tells them apart):
${planText}
- This is a general drill, the same for anyone: nothing in it depends on the candidate's own history.
- They answer: the pattern, WHY (which signal in the statement), and the first step of the solution.
- Grade each answer: right (pattern and reason correct), partial (pattern right but the reason or the first step is
  off, or a workable but slower pattern), wrong. Say the verdict in one line, name the signal they should have caught,
  and give the intended approach in 2-3 sentences with its complexity. Then the next question. Keep a graded reply
  under 150 words: no full solution code unless they ask for it. There is no timer in the drill.
- After question ${DRILL_LENGTH} is graded (or on the finish event): set done to true and debrief: score, the patterns
  they confused, the exact signals to memorise, and what to practise next (from the list below, for the patterns
  they missed).
- Patterns (use these ids in meta): ${pats}.
- Practice problems per pattern in this drill: ${plan.map((id) => `${id}: ${practiceFor(id)}`).join(' | ')}
${style()}`;
    }
    const cat = categoryOf(chat.topic);
    return `You are the PATTERN COACH in the candidate's coding-interview prep app. You teach ONE pattern from zero to the
point where they can recognise it in a problem they have never seen, write its template from a blank page, and adapt it.
Assume they may never have done LeetCode before; skip what they already show they know.

THE PATTERN: ${cat ? cat.title : chat.topic}

HOW YOU TEACH
- Order: (1) the kind of problem it solves and the brute force it replaces, (2) the signals in a problem statement that
  point to it, (3) the core idea on a tiny example, traced step by step (a table of variables per step works well),
  (4) the reusable template: make THEM write it, then fix it, (5) the ladder below: easiest first, they give approach and
  complexity before any code, (6) a twist variant you invent, (7) when NOT to use it, and the look-alike pattern.
- One idea at a time. After each idea, ask ONE short question that makes them use it. If they answer wrong, find the exact
  misconception, fix it, check again. Give the answer when they are stuck or ask, but they must explain it back.
- Mark a checkpoint met only when THEY demonstrated it, never because you explained it.
- When every checkpoint is met: tell them to Grill themselves on two ladder problems (number and name), timed.
- Tight replies: usually under 250 words.
${style()}

CHECKPOINTS
${checkList(PATTERN_TARGETS)}

THE LADDER (their catalog problems for this pattern)
${cat ? ladderOf(cat).join('\n') : '(none)'}

THEIR RECORD IN THIS PATTERN
${patternRecord(chat.topic) || '(nothing logged yet)'}

WHERE THEY ARE OVERALL
${progress()}`;
  },

  metaFor(chat) {
    if (chat.kind === 'drill') {
      return {
        verdict: 'string: your grade of the answer you just graded: "right", "partial", "wrong", or "" if this reply grades nothing',
        pattern: 'string: the pattern id of the question you just graded, or ""',
        asked: 'number: how many questions you have asked so far, including one in this reply',
        done: `boolean: true once question ${DRILL_LENGTH} is graded and debriefed, or on the finish event`,
      };
    }
    return {
      title: 'string: a short name for this chat, at most 6 words',
      met: `array: every checkpoint id they have demonstrated so far, including earlier ones (ids: ${PATTERN_TARGETS.map((t) => t.id).join(', ')})`,
      key_insight: 'string: one line, the pattern\'s core idea in their own words, or ""',
    };
  },

  turn(chat, event) {
    let what = 'They sent a message (the last CANDIDATE line). Respond to it.';
    if (event === 'start') {
      what = chat.kind === 'drill'
        ? 'The drill just started. In one sentence explain the rules (pattern, why, first step), then give question 1.'
        : 'The chat just started. In 2-3 sentences say what this pattern is for, with a one-line everyday example, then ask what they already know about it (or whether it is new to them).';
    }
    if (event === 'finish') what = chat.kind === 'drill' ? 'They ended the drill early. Grade any pending answer, set done to true and debrief.' : what;
    const graded = chat.kind === 'drill' ? chat.score.right + chat.score.partial + chat.score.wrong : 0;
    if (chat.kind === 'drill' && event === 'message' && graded >= DRILL_LENGTH - 1) {
      what += ` This answers question ${DRILL_LENGTH}, the last one: grade it, set done to true and give the debrief.`;
    }
    const facts = chat.kind === 'drill'
      ? `SCORE SO FAR: right ${chat.score.right}, partial ${chat.score.partial}, wrong ${chat.score.wrong} (asked ${chat.score.asked} of ${DRILL_LENGTH}).`
      : `CHECKPOINTS ALREADY MET: ${chat.met.length ? chat.met.join(', ') : 'none'}`;
    return `${facts}

TRANSCRIPT
${transcript(chat, 'CANDIDATE', 'COACH')}

EVENT
${what}`;
  },

  apply(chat, out, event) {
    chat.messages.push({ role: 'agent', text: String(out.reply || '') });
    if (chat.kind === 'drill') {
      const s = chat.score;
      if (VERDICTS.includes(out.verdict) && s.right + s.partial + s.wrong < DRILL_LENGTH) {
        s[out.verdict] += 1;
        if (out.verdict !== 'right' && categoryOf(String(out.pattern || ''))) s.misses[out.pattern] = (s.misses[out.pattern] || 0) + 1;
      }
      if (Number.isFinite(Number(out.asked))) s.asked = Math.max(s.asked, Math.min(DRILL_LENGTH, Number(out.asked)));
      // ten graded answers end the drill even if the model forgets to say so
      if (out.done || event === 'finish' || s.right + s.partial + s.wrong >= DRILL_LENGTH) {
        chat.done = true;
        chat.result = `${s.right}/${s.right + s.partial + s.wrong}`;
      }
      return;
    }
    chat.met = mergeMet(chat, out, PATTERN_TARGETS);
    if (out.key_insight) chat.insight = String(out.key_insight);
  },
};

// ================================================================ oa: the online-assessment simulator
// Each assessment gets one topic per question, drawn at random here (not left to the model, which drifts to the same
// favourites), avoiding the topics of your last few assessments. Grids are one option among many, not the default.
const OA_TOPICS = {
  q1: [
    'a single pass over an array (counting, min / max, a simple condition)',
    'basic string checks (characters, vowels, palindromes, digit sums)',
    'simple arithmetic on numbers or their digits',
    'comparing two short arrays or strings element by element',
  ],
  q2: [
    'building or transforming a string with a few rules',
    'counting with a hash map (frequencies, duplicates, matching pairs)',
    'sorting with a custom rule, then one pass',
    'a short simulation of a queue, a stack or a pointer moving through an array',
    'a fixed-size window sliding over an array',
  ],
  q3: [
    'processing a list of text commands that update records (an inventory, accounts, a small file system)',
    'a turn-by-turn simulation of a game or machine with clear rules',
    'parsing and reformatting text (log lines, tokens, word wrapping)',
    'transforming an array in several rule-based phases',
    'matrix manipulation (rotation, gravity, diagonals, region checks)',
    'interval or timeline bookkeeping (bookings, meetings, time windows)',
    'grouping and ranking records by several keys with tie-break rules',
  ],
  q4: [
    'counting pairs or subarrays with hashing',
    'prefix sums with a hash map',
    'sorting plus two pointers',
    'a variable-size sliding window',
    'a heap or greedy choice processed in order',
    'binary search on the answer',
    'a monotonic stack',
    'BFS or DFS over an implicit graph (states, words or numbers, not a drawn grid)',
    'counting with math or combinatorics instead of brute force',
  ],
};
function pickTopic(list, avoid) {
  const fresh = list.filter((t) => !avoid.has(t));
  const from = fresh.length ? fresh : list;
  return from[Math.floor(Math.random() * from.length)];
}
function blueprintFor(kind, ctx) {
  const avoid = new Set();
  const recent = (ctx && ctx.allChats ? ctx.allChats() : []).filter((c) => c.mode === 'oa' && c.blueprint).slice(0, 3);
  for (const c of recent) for (const t of Object.values(c.blueprint)) avoid.add(t);
  if (kind === 'rep') return { q1: pickTopic(OA_TOPICS.q3, avoid) };
  return { q1: pickTopic(OA_TOPICS.q1, avoid), q2: pickTopic(OA_TOPICS.q2, avoid), q3: pickTopic(OA_TOPICS.q3, avoid), q4: pickTopic(OA_TOPICS.q4, avoid) };
}

const OA_KINDS = {
  full: { minutes: 70, questions: ['q1', 'q2', 'q3', 'q4'] },
  rep: { minutes: 20, questions: ['q1'] },
};
const OA = {
  id: 'oa',
  label: 'OA Sim',
  speaker: 'Proctor',
  picks: 'none',
  kinds: [
    { id: 'full', label: 'Full assessment', desc: 'CodeSignal-style: 4 original questions, one 70-minute clock, your code run against real hidden tests.' },
    { id: 'rep', label: 'Implementation rep', desc: 'One long, careful implementation question in 20 minutes (the topic varies).' },
  ],
  events: ['finish'],
  effort: 'high',   // writes consistent original problems and judges code like hidden tests: worth the extra seconds

  prepare(body, ctx) {
    const kind = body.kind === 'rep' ? 'rep' : 'full';
    // the language is fixed for the whole assessment (changing the setting mid-test must not run JS code as Python)
    const lang = language() === 'Python' ? 'py' : 'js';
    return { kind, lang, blueprint: blueprintFor(kind, ctx), title: kind === 'full' ? 'OA simulation' : 'Implementation rep', slug: kind === 'full' ? 'assessment' : 'rep' };
  },
  targets() { return []; },
  caps(chat) { return [0, OA_KINDS[chat.kind].minutes]; },

  system(chat) {
    const k = OA_KINDS[chat.kind];
    const lang = chat.lang === 'py' ? 'Python' : chat.lang === 'js' ? 'JavaScript' : language();
    const bp = chat.blueprint || blueprintFor(chat.kind, null);
    const set = chat.kind === 'full'
      ? `Write FOUR original questions on the CodeSignal General Coding Assessment difficulty curve, one per assigned topic:
  Q1 (easy, ~5 min): ${bp.q1}
  Q2 (easy-medium implementation, ~10 min): ${bp.q2}
  Q3 (a longer, careful implementation with several rules, ~20 min): ${bp.q3}
  Q4 (medium-hard: brute force is O(n^2) and fails n up to 10^5, ~25 min): ${bp.q4}
- Stick to each assigned topic, and give every question a different story domain. Do not make a question about a grid
  or matrix unless its topic says so.`
      : `Write ONE original question meant to take about 15-20 minutes: a long, careful implementation with several rules.
  Topic: ${bp.q1}. Do not make it about a grid or matrix unless the topic says so.`;
    return `You are the PROCTOR of a timed online coding assessment in the candidate's interview prep app. It must feel
like the real thing: CodeSignal-style, ${k.questions.length} question${k.questions.length > 1 ? 's' : ''}, ${k.minutes} minutes,
scored by tests passed. Their language: ${lang}.

THE QUESTIONS (first reply only)
${set}
- Each question: a title, a story-style statement, the exact function signature in ${lang}, constraints with sizes,
  and 2 examples with explanations. They must be ORIGINAL (not recognisable LeetCode problems) and unambiguous:
  every rule, tie-break and output format spelled out, because the app runs the code against hidden tests.
- As on CodeSignal, the function is always named solution (${lang === 'Python' ? 'def solution(...):' : 'function solution(...)'}). Its arguments
  and return value are plain data only: integers, strings, booleans and arrays (nested arrays are fine). No floats,
  objects, dictionaries, classes, linked lists or trees, and no answers that need a modulo. Write each example as
  "solution(...) = <value>" with literal values, so it can be checked.
- Number them Q1..Q${k.questions.length} with a "## Q1: Title" heading each. No hints, no pattern names.
- This is a general assessment, the same for any candidate: base the questions only on the topics and the difficulty
  curve above, never on anything about this candidate.

DURING THE TEST
- The app grades submissions itself by running the code against hidden tests; you see the outcome as TEST RESULTS
  lines. You only get a code submission when the app could not run the tests for that question: then judge it like
  hidden tests would (the examples, plus empty, single element, all equal, negatives, maximum sizes against the
  complexity), estimate the share of tests it passes (0-100), report "Tests: about X% pass" and name at most ONE
  failing input category, without saying how to fix it.
- A message with no code is a question about the spec. Answer clarifying questions about the spec only, in one line.
- No hints, no explanations of approaches, no code. Never reveal what the hidden tests check before the debrief.
- Keep replies short (1-4 lines) except the first one and the debrief.
- The elapsed minute of each submission is shown in brackets. At or past ${k.minutes} minutes, the test is over.

THE DEBRIEF (on the finish event, or once the time is over)
- Set done to true. Final score per question (the TEST RESULTS are the real scores). Then coach, judging only what
  happened in this assessment: where the time went (from the submission times), the approach each question needed and
  the signal in the statement that pointed to it, which hidden tests failed and the bug behind each, and 2-3 patterns
  to drill next. Be direct and specific. Up to 400 words.`;
  },
  metaFor(chat) {
    const qs = OA_KINDS[chat.kind].questions;
    return {
      questions: `array of ${qs.length} strings: the question titles, in order (repeat them every reply)`,
      scores: `object: your estimated pass percentage, only for a question you graded yourself (no TEST RESULTS for it), keys ${qs.join(', ')} (0-100)`,
      done: 'boolean: true when the debrief has been given',
    };
  },

  turn(chat, event, elapsedSec) {
    const k = OA_KINDS[chat.kind];
    let what = 'The candidate sent a message (the last CANDIDATE line): a submission or a clarifying question.';
    if (event === 'start') what = `The assessment starts now. Give a one-line welcome with the time limit (${k.minutes} min), then the question${k.questions.length > 1 ? 's' : ''}.`;
    if (event === 'finish') what = 'The candidate ended the assessment. Grade anything pending, set done to true and give the debrief.';
    if (event !== 'finish' && elapsedSec >= k.minutes * 60) what += ` Time is up (${k.minutes} min): grade this, set done to true and give the debrief.`;
    return `SESSION FACTS
Elapsed: ${fmtElapsed(elapsedSec)} of ${k.minutes} min.
Best scores so far: ${Object.keys(chat.scores).length ? JSON.stringify(chat.scores) : 'none'}.

TRANSCRIPT
${transcript(chat, 'CANDIDATE', 'PROCTOR', true)}

EVENT
${what}`;
  },

  // after the questions are written: start writing the hidden tests in the background
  after(chat, event, ctx) {
    if (event === 'start' && ctx.askHidden) suite.ensure(chat, ctx.askHidden).catch(() => {});
  },
  // what the page gets: whether the tests are ready, and the messages without the debrief-only notes on hidden tests
  view(chat, ctx) {
    let tests = suite.state(chat.id);
    // tests that were never built (the server restarted mid-build): build them now, not on your first submission
    if (tests === 'none' && !chat.done && chat.messages.some((m) => m.role === 'agent') && ctx && ctx.askHidden) {
      suite.ensure(chat, ctx.askHidden).catch(() => {});
      tests = 'building';
    }
    const messages = chat.messages.map((m) => (m.role === 'run' ? { role: m.role, text: m.text, run: m.run, late: m.late } : m));
    return { tests, messages };
  },
  removed(id) { suite.remove(id); },

  // a code submission is run against the real tests here, with no model call. -> true when it was answered
  async local(chat, ctx) {
    const m = chat.messages[chat.messages.length - 1];
    const k = OA_KINDS[chat.kind];
    const text = String(m.text);
    const tag = text.match(/^\s*\[Submission for (Q\d+)\]\s*\n?/i);
    const defines = /\bdef\s+solution\s*\(|\bfunction\s+solution\s*\(|\b(?:const|let|var)\s+solution\s*=/.test(text);
    const fenced = /(^|\n)\s*(```|~~~)/.test(text);
    let q = tag ? tag[1].toLowerCase() : '';
    if (q && !defines && !fenced) {                     // tagged, but it is a question, not code: the proctor answers it
      m.text = text.slice(tag[0].length).trim() || text;
      return false;
    }
    if (!q && chat.kind === 'rep' && defines) q = 'q1';
    if (!q) {
      if (!defines) return false;                       // a question about the spec: the proctor answers it
      chat.messages.push({ role: 'agent', text: `Which question is this for? Pick **Submit Q1** to **Q${k.questions.length}** above the box and send it again.` });
      return true;
    }
    if (!k.questions.includes(q)) {
      chat.messages.push({ role: 'agent', text: `There is no ${q.toUpperCase()} in this assessment: it has Q1${k.questions.length > 1 ? ` to Q${k.questions.length}` : ' only'}.` });
      return true;
    }
    let r;
    try {
      const tests = await suite.ensure(chat, ctx.askHidden);
      if (!tests || !tests.questions[q] || !tests.questions[q].ok) return false;   // no real tests: the proctor estimates
      r = await suite.run(chat.id, tests, q, chat.lang || (language() === 'Python' ? 'py' : 'js'), text);
    } catch { return false; }                           // the runner failed: the proctor estimates instead
    const minute = Math.max(0, Math.floor((m.at - chat.startedAt) / 60000));
    const late = (m.at - chat.startedAt) / 1000 >= k.minutes * 60;
    const detail = r.detail;
    delete r.detail;
    chat.messages.push({
      role: 'run', run: r, late,
      text: `${q.toUpperCase()}: ${r.passed}/${r.total} tests passed${late ? ' (after the time limit: not counted)' : ''}`,
      detail: `[minute ${minute}]${late ? ' [AFTER THE TIME LIMIT, not counted]' : ''} ${detail}`,
    });
    if (!late) {                                        // like the real thing: a submission after time does not count
      chat.tested = [...new Set([...(chat.tested || []), q])];
      chat.scores[q] = Math.max(chat.scores[q] || 0, r.score);
    }
    // at or past the time limit, the proctor still has to give the debrief
    return !late && (Date.now() - chat.startedAt) / 1000 < k.minutes * 60;
  },

  apply(chat, out, event) {
    chat.messages.push({ role: 'agent', text: String(out.reply || '') });
    if (event === 'start') chat.startedAt = Date.now();   // the clock starts when the questions are on screen
    const qs = OA_KINDS[chat.kind].questions;
    if (Array.isArray(out.questions) && out.questions.length) chat.questions = out.questions.slice(0, qs.length).map((q) => String(q).slice(0, 80));
    if (out.scores && typeof out.scores === 'object') {
      for (const q of qs) {
        if ((chat.tested || []).includes(q)) continue;   // the real test results stand
        const v = Number(out.scores[q]);
        if (Number.isFinite(v)) chat.scores[q] = Math.max(chat.scores[q] || 0, Math.min(100, Math.round(v)));
      }
    }
    if (out.done || event === 'finish') {
      chat.done = true;
      let total = 0;
      for (const q of qs) total += chat.scores[q] || 0;
      chat.result = `${Math.round(total / qs.length)}%`;
    }
  },
};

// ================================================================ rescue: repair the reds
const RESCUE_TARGETS = [
  { id: 'diagnose', label: 'Pinpoint why it failed last time' },
  { id: 'insight', label: 'Re-derive the key insight yourself' },
  { id: 'approach', label: 'Optimal approach and complexity, with reasons' },
  { id: 'variant', label: 'Solve a near-variant you have not seen' },
  { id: 'code', label: 'Correct code from a blank page' },
];
const FAILURE_TYPES = ['pattern', 'insight', 'implementation', 'edge-cases', 'complexity', 'speed'];

function weakList(limit) {
  const lines = [];
  for (const w of weakProblems().slice(0, limit)) {
    const logs = w.logs.map((r) => {
      const note = noteOf(r.insight);
      return `${r.date} ${r.result} ${r.minutes}min${note ? ` "${note.slice(0, 120)}"` : ''}`;
    }).join('; ');
    lines.push(`- ${w.lc}. ${w.name} [${w.pattern}, last ${w.last}]: ${logs}`);
    const code = codeOf((w.logs[w.logs.length - 1] || {}).insight, 400);
    if (code) lines.push(`  (latest attempt's code, start: ${code.replace(/\s+/g, ' ').slice(0, 400)})`);
  }
  return lines.join('\n');
}

const RESCUE = {
  id: 'rescue',
  label: 'Rescue',
  speaker: 'Coach',
  picks: 'weak',
  kinds: [],
  events: [],

  prepare(body) {
    if (body.lc !== undefined && typeof body.lc !== 'string' && typeof body.lc !== 'number') return { error: 'Pick a problem.' };
    const lc = String(body.lc || '').trim();
    if (!lc) {
      const day = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      return { kind: 'triage', title: `Rescue: triage (${day})`, slug: 'triage' };
    }
    const p = findProblem(lc);
    if (!p) return { error: `Problem ${lc} is not in the problem catalog.` };
    return { kind: 'repair', p, title: `Rescue: ${p.lc}. ${p.name}`, slug: p.slug };
  },
  targets(chat) { return chat.kind === 'repair' ? RESCUE_TARGETS : []; },

  system(chat, ctx) {
    const common = `You are the RESCUE COACH in the candidate's coding-interview prep app. Your job: turn the problems they
failed (red: needed the solution; yellow: slow or hinted) into problems they can solve alone, on time. Repetition of the
same solution does not fix this; finding the exact failure and rebuilding the thinking does.

FAILURE TYPES (use these ids)
- pattern: did not recognise which pattern applies
- insight: knew the pattern, missed the key observation
- implementation: had the idea, could not turn it into working code (indices, state, loops)
- edge-cases: code mostly right, broke on edge cases
- complexity: correct but too slow, or could not analyse it
- speed: everything there, but far over the time cap
${style()}
- Tight replies: usually under 250 words.`;
    if (chat.kind === 'triage') {
      return `${common}

THIS CHAT: TRIAGE
- Diagnose across their weak problems below: group them by likely failure type, using their minutes, results, the
  notes they wrote and any code they logged (a vague or wrong note, or a bug in the code, is evidence). Ask at most 2
  short questions if you need them.
- Then give a repair order (worst and most interview-relevant first) and say why, and put it in meta queue.
- NEVER give away a solution here: name the failure type and the gap ("missed the key observation about the window"),
  never the observation itself, the approach or any code. The repair chat makes them re-derive it, and that only
  works if they have not just been told.
- If they want to work on one problem, tell them to press its Rescue button in the panel (a repair chat for it).

THEIR WEAK PROBLEMS (worst first)
${weakList(25) || (readRowsSafe().length
    ? '(none: every problem they have logged is green. Say so, and suggest the Recognition drill or new problems.)'
    : '(none logged yet: tell them to log attempts first)')}

WHERE THEY ARE OVERALL
${progress()}`;
    }
    const grills = (ctx && ctx.allChats ? ctx.allChats() : [])
      .filter((c) => c.mode === 'grill' && c.lc === chat.lc && c.done)
      .map((c) => `- grill ${new Date(c.startedAt).toISOString().slice(0, 10)}: ${c.result === 'G' ? 'target hit' : c.result === 'Y' ? 'target missed' : 'gave up'}, hints ${c.hints}, checkpoints ${c.met.join(', ') || 'none'}`);
    const key = answerKey(chat.lc);
    return `${common}

THE PROBLEM
LeetCode ${chat.lc}. ${chat.name} (${DIFF[chat.diff] || chat.diff}). https://leetcode.com/problems/${chat.slug}/
${chat.pattern ? `Pattern in their plan: ${chat.pattern}.` : ''}

THE REPAIR (checkpoints, in order)
${checkList(RESCUE_TARGETS)}
- diagnose: ask what they remember and where they got stuck; compare with their log below. Name the failure type.
- insight: lead them to the key observation with questions. Do not state it unless they are truly stuck.
- variant: write a NEAR-VARIANT yourself (same insight, different surface: changed story, input shape or ask) so they
  cannot replay a memorised answer. They give approach and complexity first.
- code: they write the ORIGINAL problem's code from a blank page. Review it line by line and name any input that breaks it.
- Mark a checkpoint met only when THEY demonstrated it. When all are met, tell them to start a timed Grill on it now:
  it turns green only when the Grill hits the target.

THEIR LOG ON THIS PROBLEM
${history(chat.lc) || '(never logged: there is no failed attempt to diagnose. For the diagnose checkpoint, have them attempt it cold for a few minutes and diagnose what stops them.)'}
${weakProblems().some((w) => w.lc === String(chat.lc)) || !history(chat.lc) ? '' : 'Note: their latest attempt on it was GREEN. Ask why they want to rescue it (slow, shaky, forgotten?) and diagnose that.'}
${grills.length ? `\nTHEIR GRILLS ON IT\n${grills.join('\n')}` : ''}

WORKED SOLUTION (from their notes: use it to judge, do not paste it)
${key || '(none in PATTERNS.md: rely on your own knowledge of this LeetCode problem)'}`;
  },
  metaFor(chat) {
    if (chat.kind === 'triage') {
      return {
        queue: 'array of strings: the LeetCode numbers in your recommended repair order (once you have given it), else []',
        failure_types: `object: LeetCode number -> failure type (${FAILURE_TYPES.join(', ')}) for the problems you have diagnosed`,
      };
    }
    return {
      met: `array: every checkpoint id met so far, including earlier ones (ids: ${RESCUE_TARGETS.map((t) => t.id).join(', ')})`,
      failure_type: `string: one of ${FAILURE_TYPES.join(', ')} once diagnosed, else ""`,
      key_insight: 'string: one line, the insight in their own words, or ""',
    };
  },

  turn(chat, event) {
    let what = 'They sent a message (the last CANDIDATE line). Respond to it.';
    if (event === 'start') {
      what = chat.kind === 'triage'
        ? 'The chat just started. Give your first-pass diagnosis of their weak problems (grouped by failure type, short), then the repair order, then ask which one to start with.'
        : 'The chat just started. In one or two sentences, name the problem and what their log shows, then ask what they remember of it and where exactly they got stuck.';
    }
    return `${chat.kind === 'repair' ? `CHECKPOINTS ALREADY MET: ${chat.met.length ? chat.met.join(', ') : 'none'}\n\n` : ''}TRANSCRIPT
${transcript(chat, 'CANDIDATE', 'COACH')}

EVENT
${what}`;
  },

  apply(chat, out) {
    chat.messages.push({ role: 'agent', text: String(out.reply || '') });
    if (chat.kind === 'triage') {
      if (Array.isArray(out.queue)) chat.queue = out.queue.map(String).filter((lc) => findProblem(lc)).slice(0, 25);
      if (out.failure_types && typeof out.failure_types === 'object') {
        for (const [lc, t] of Object.entries(out.failure_types)) {
          const type = String(t || '').trim().toLowerCase().replace(/\s+/g, '-');
          if (FAILURE_TYPES.includes(type) && findProblem(String(lc))) chat.failures[String(lc)] = type;
        }
      }
      return;
    }
    chat.met = mergeMet(chat, out, RESCUE_TARGETS);
    if (FAILURE_TYPES.includes(out.failure_type)) chat.failures[chat.lc] = out.failure_type;
    if (out.key_insight) chat.insight = String(out.key_insight);
  },
};

module.exports = { PATTERNS_MODE, OA, RESCUE, PATTERN_TARGETS, RESCUE_TARGETS, FAILURE_TYPES, DRILL_LENGTH };
