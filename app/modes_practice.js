// Practice modes for the coding rounds (see app/modes.js for the list of all modes):
//
//   patterns  learn one pattern from zero (triggers, template, a ladder of problems), or a mixed recognition drill
//   rescue    repair your red and yellow problems: diagnose why, re-derive, a near-variant, then code from blank
const {
  DIFF, findProblem, answerKey, history, noteOf, codeOf, readRowsSafe, language, progress, transcript, mergeMet, checkList,
  weakProblems, getCatalog, RESULT_WORDS,
} = require('./mode_kit');
const { MISTAKES } = require('../tools/mistakes');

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

// ================================================================ rescue: repair the reds
const RESCUE_TARGETS = [
  { id: 'diagnose', label: 'Pinpoint why it failed last time' },
  { id: 'insight', label: 'Re-derive the key insight yourself' },
  { id: 'approach', label: 'Optimal approach and complexity, with reasons' },
  { id: 'variant', label: 'Solve a near-variant you have not seen' },
  { id: 'code', label: 'Correct code from a blank page' },
];
const FAILURE_TYPES = MISTAKES.map((m) => m.id);

function weakList(limit) {
  const lines = [];
  for (const w of weakProblems().slice(0, limit)) {
    const logs = w.logs.map((r) => {
      const note = noteOf(r.insight);
      return `${r.date} ${r.result} ${r.minutes}min${r.mistake ? ` mistake: ${r.mistake}` : ''}${note ? ` "${note.slice(0, 120)}"` : ''}`;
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

module.exports = { PATTERNS_MODE, RESCUE, PATTERN_TARGETS, RESCUE_TARGETS, FAILURE_TYPES, DRILL_LENGTH };
