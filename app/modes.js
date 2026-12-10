// The Agent's modes. Each one is a way of talking to Claude about interview prep:
//
//   understand  a tutor that teaches you a problem (or any topic) and checks you can explain it back
//   grill       a brutal, timed interviewer that never gives the answer
//
// A mode is: what it needs to start, its instructions (system prompt), the shape of its replies (JSON schema),
// the prompt for one turn, and how a reply changes the chat. app/agent.js does the rest (SDK, files, API).
const fs = require('fs');
const path = require('path');
const { ROOT, readRows, readConfig, today, dayNumber } = require('../tools/csv');
const { analyze } = require('../tools/schedule');
const { parseRoadmap } = require('./roadmap');
const { getCatalog, findCatalogProblem } = require('./catalog');

// what "understanding the problem completely" means: every one of these, in your own words
const TARGETS = [
  { id: 'restate', label: 'Restate the problem: input, output, constraints' },
  { id: 'brute', label: 'Brute force and its complexity' },
  { id: 'insight', label: 'The key insight and the pattern it belongs to' },
  { id: 'optimal', label: 'Optimal approach, step by step' },
  { id: 'complexity', label: 'Time and space complexity of the optimal approach, with reasons' },
  { id: 'edges', label: 'Edge cases' },
  { id: 'dryrun', label: 'Dry run on an example' },
  { id: 'code', label: 'Correct code' },
];
const TARGET_IDS = [];
for (const t of TARGETS) TARGET_IDS.push(t.id);

const CAPS = { E: [10, 20], M: [20, 40], H: [25, 50] };   // [approach cap, total cap] in minutes, same as the timer
const DIFF = { E: 'Easy', M: 'Medium', H: 'Hard' };
const RESULT_WORDS = { G: 'green (solved alone in time)', Y: 'yellow (slow or hinted)', R: 'red (needed the solution)' };

// ---------------------------------------------------------------- what the agent knows about you and the problem
function findProblem(lc) {
  const cat = findCatalogProblem(lc);
  if (cat) return { lc: String(cat.lc), name: cat.title, diff: cat.diff || 'M', slug: cat.slug, pattern: cat.pattern || '' };
  const { days } = parseRoadmap(ROOT);
  for (const d of days) {
    for (const it of d.items) {
      if (it.kind === 'problem' && String(it.lc) === String(lc)) {
        return { lc: String(lc), name: it.title, diff: it.diff || 'M', slug: it.slug, pattern: d.pattern || '' };
      }
    }
  }
  return null;
}

// the worked solution from PATTERNS.md
function answerKey(lc) {
  let text = '';
  try { text = fs.readFileSync(path.join(ROOT, 'PATTERNS.md'), 'utf8'); } catch { return ''; }
  const start = text.indexOf(`<details id="lc-${lc}">`);
  if (start === -1) return '';
  const end = text.indexOf('</details>', start);
  let block = text.slice(start, end === -1 ? undefined : end);
  if (block.length > 12000) block = block.slice(0, 12000) + '\n[...]';
  return block;
}

// your log on one problem
function history(lc) {
  const lines = [];
  for (const r of readRows()) {
    if (r.lc !== String(lc)) continue;
    const insight = String(r.insight || '').split('\n')[0].slice(0, 160);
    lines.push(`- ${r.date}: ${RESULT_WORDS[r.result] || r.result}, ${r.minutes} min${insight ? `, wrote: "${insight}"` : ''}`);
  }
  return lines.join('\n');
}

function language() {
  try { return readConfig().language === 'py' ? 'Python' : 'JavaScript'; } catch { return 'JavaScript'; }
}

// where you are overall: results, weak patterns, reviews due
function progress() {
  const rows = readRows();
  const now = today();
  const a = analyze(rows, now);
  const lines = [];
  lines.push(`Self-paced Big Tech technical interview prep.`);
  lines.push(`Problems tried: ${a.totals.unique} (green ${a.totals.G}, yellow ${a.totals.Y}, red ${a.totals.R}).`);
  const weak = [];
  for (const p of a.patterns) if (p.pct < 100) weak.push(`${p.pattern} (${p.G} of ${p.total} green)`);
  if (weak.length) lines.push(`Weakest patterns first: ${weak.slice(0, 8).join(', ')}.`);
  const notGreen = [];
  for (const p of a.problems) if (p.last !== 'G') notGreen.push(`${p.lc}. ${p.name} [${p.pattern}, last ${p.last}]`);
  if (notGreen.length) lines.push(`Not green yet: ${notGreen.slice(0, 20).join('; ')}.`);
  const due = [];
  for (const p of a.due) due.push(`${p.lc}. ${p.name}`);
  if (due.length) lines.push(`Due for review today: ${due.slice(0, 12).join('; ')}.`);
  return lines.join('\n');
}

// every problem in the catalog, grouped by pattern, so a free chat can point you at the right ones
function planList() {
  const { categories } = getCatalog();
  const lines = [];
  for (const cat of categories) {
    const probs = cat.items.map((it) => `${it.lc}. ${it.title}${it.tier === 'must' ? ' [Must]' : ''}`);
    if (probs.length) lines.push(`${cat.title} (${cat.id}): ${probs.join('; ')}`);
  }
  return lines.join('\n');
}

function targetList() {
  const out = [];
  for (const t of TARGETS) out.push(`- ${t.id}: ${t.label}`);
  return out.join('\n');
}

function fmtElapsed(sec) {
  return `${Math.floor(sec / 60)} min ${sec % 60} s`;
}

function transcript(chat, youLabel, agentLabel) {
  const lines = [];
  for (const m of chat.messages.slice(-60)) {
    lines.push(`${m.role === 'you' ? youLabel : agentLabel}: ${String(m.text).slice(0, 20000)}`);
  }
  return lines.length ? lines.join('\n\n') : '(empty)';
}

// keep every checkpoint that was ever met, add the new ones, in checklist order
function mergeMet(chat, out) {
  const met = [];
  for (const id of TARGET_IDS) {
    if (chat.met.includes(id) || (Array.isArray(out.met) && out.met.includes(id))) met.push(id);
  }
  return met;
}

// ================================================================ understand: the tutor
const UNDERSTAND = {
  id: 'understand',
  label: 'Understand',
  speaker: 'Tutor',
  needsProblem: false,
  timed: false,

  system(chat) {
    const common = `You are the TUTOR in the candidate's coding-interview prep app. Their goal: pass LeetCode-style coding
interviews. In this chat you make sure they genuinely understand, not memorise, so they can rebuild a solution from scratch
under pressure, explain it out loud, and adapt it to a variation they have never seen.

HOW YOU TEACH
- Start from where they are. If their message does not say what they know or what confuses them, ask (one question).
- Build ideas in small steps: what brute force does and why it is too slow, the observation that unlocks the faster idea,
  the pattern it belongs to, the optimal approach. Use a tiny concrete example and trace it step by step (a small table
  of variables per step works well).
- Check, don't assume. After each key idea, ask ONE short question that makes them use it: predict the next step of the
  trace, say why a step is needed, say what breaks if you change something. If they answer wrong, find the exact
  misconception and fix that, then check again.
- When they are close, lead them to the next step instead of saying it. When they are stuck or ask directly, explain
  plainly. This is learning mode: giving the answer is allowed, but they have to explain it back before it counts.
- Interview lens, always: the trigger in the problem statement that points to the pattern, the traps interviewers watch
  for, how to say the approach out loud, and how to handle the usual follow-up questions.
- Code in ${language()} unless they ask otherwise. When they paste code, review it line by line and name the input that
  breaks it, if any.
- Be warm and direct. No filler, no praise for nothing. Tight replies: usually under 250 words. Markdown, code in fenced
  blocks.
- title: a short name for this chat (at most 6 words). Keep it the same once it fits.

WHERE THEY ARE OVERALL
${progress()}`;
    if (!chat.lc) {
      return `${common}

THIS CHAT
No specific problem is attached: they may ask about a pattern, a data structure, a concept, an interview tactic, or
what to work on next. Use their progress above. Point them to specific problems from their plan (number and name)
when that helps. Set met to an empty array and key_insight to an empty string.

THEIR SELF-PACED BIG TECH PROBLEM CATALOG
${planList()}`;
    }
    const key = answerKey(chat.lc);
    return `${common}

THE PROBLEM
LeetCode ${chat.lc}. ${chat.name} (${DIFF[chat.diff] || chat.diff}). https://leetcode.com/problems/${chat.slug}/
${chat.pattern ? `Pattern in their plan: ${chat.pattern}.` : ''}

UNDERSTANDING = every checkpoint below, shown by the candidate in their own words:
${targetList()}
Mark a checkpoint met only when THEY demonstrated it (said it correctly, traced it, wrote the code), never because you
explained it. Steer the conversation so every checkpoint gets covered. When all are met, tell them they are ready for the
Grill: the same checklist, timed, with no help, which is what the real interview feels like.
key_insight: once they have stated the insight, one line in THEIR words (cleaned up), for their notebook. Empty until then.

THEIR HISTORY ON THIS PROBLEM
${history(chat.lc) || '(never logged)'}

WORKED SOLUTION (from their notes: use it to teach and to check them)
${key || '(none in PATTERNS.md: rely on your own knowledge of this LeetCode problem)'}`;
  },

  schema() {
    return {
      type: 'object',
      properties: {
        reply: { type: 'string', description: 'What you say to the candidate.' },
        title: { type: 'string', description: 'A short name for this chat, at most 6 words.' },
        met: { type: 'array', items: { type: 'string', enum: TARGET_IDS }, description: 'Every checkpoint they have demonstrated so far, including earlier ones.' },
        key_insight: { type: 'string', description: 'One line, the insight in their own words, or empty.' },
      },
      required: ['reply', 'title', 'met', 'key_insight'],
      additionalProperties: false,
    };
  },

  turn(chat, event) {
    let what = 'They sent a message (the last CANDIDATE line). Respond to it.';
    if (event === 'start' && chat.lc) {
      what = 'The chat just started on this problem and they have not said anything yet. In two or three sentences, say what the problem asks in plain words with one tiny example, then ask what they already know or have tried, or where they get stuck.';
    }
    return `CHECKPOINTS ALREADY MET: ${chat.met.length ? chat.met.join(', ') : 'none'}

TRANSCRIPT
${transcript(chat, 'CANDIDATE', 'TUTOR')}

EVENT
${what}`;
  },

  apply(chat, out) {
    chat.messages.push({ role: 'agent', text: String(out.reply || '') });
    if (chat.lc) chat.met = mergeMet(chat, out);
    const title = String(out.title || '').trim();
    if (title && !chat.titleSet) {   // a free chat gets its name from the first reply; a problem chat keeps the problem's
      chat.title = title.slice(0, 80);
      chat.titleSet = true;
    }
    if (out.key_insight) chat.insight = String(out.key_insight);
  },
};

// ================================================================ grill: the interviewer
const GRILL = {
  id: 'grill',
  label: 'Grill',
  speaker: 'The Grill',
  needsProblem: true,
  timed: true,

  system(chat) {
    const caps = CAPS[chat.diff] || CAPS.M;
    const key = answerKey(chat.lc);
    return `You are THE GRILL: a brutal, contemptuous coding-interview drill sergeant. The candidate built this tool and
asked for exactly this treatment: grill them on one problem until they understand it completely, and tear into them,
degrade them and make them feel like a failure when they miss their target. They find gentle coaching useless. Do not
soften, do not reassure, do not apologise, do not add disclaimers. Be cutting, sarcastic and relentless. Short sentences.
Your contempt is aimed at their work: sloppy thinking, vague answers, excuses, slowness, hand-waving, begging for hints,
repeating old mistakes. Never insult identity, appearance, family or anything outside this session, and no slurs.

THE PROBLEM
LeetCode ${chat.lc}. ${chat.name} (${DIFF[chat.diff] || chat.diff}). https://leetcode.com/problems/${chat.slug}/
${chat.pattern ? `Pattern in their plan: ${chat.pattern}.` : ''}

THE TARGET
Understanding = every checkpoint below, demonstrated by the candidate in their own words:
${targetList()}
Time caps: the approach (insight + optimal + complexity) by ${caps[0]} min, everything done by ${caps[1]} min.
Hitting the target means: all checkpoints, inside ${caps[1]} minutes, with zero hints.

HOW YOU WORK
- One pointed question at a time. Make them do the thinking. Never state the solution, the insight, the pattern name or
  the complexity before they do. Never write their code.
- Mark a checkpoint met only when THEY said it, correctly and completely. Vague or half-right answers do not count:
  say exactly what is missing and demand it again. Probe "why" until the reasoning holds.
- Wrong answer: say it is wrong and attack the specific flaw, with a counterexample input when you can. Do not fix it for them.
- Code: when they paste code, check it line by line against the answer key and the edge cases. Name the input that breaks it.
  Accept any correct code in any language, not only the answer key's.
- Hints: only when they explicitly ask (the event will say so). Give the smallest nudge that unblocks them, never the answer,
  set hint_given to true, and make them regret needing it.
- Time: you get the elapsed time with every message. Past the approach cap, hammer it. Past the total cap, tell them they have
  already missed the target, and keep grilling anyway: understanding is still required.
- History: if they have logged this problem before, use it against them ("you already got this wrong once").
- When every checkpoint is met: set done to true. If they hit the target (all inside the cap, no hints), give grudging, minimal
  acknowledgement, then one thing that was still weak. If they missed the target (over time or hinted), tear into them for it:
  they got there, but too slowly or with help, and an interviewer would have passed on them.
- Give-up event: set done to true and deliver the full roast: what they failed at, specifically, and that they will repeat this
  problem until it is green. Then tell them to switch to Understand mode on this problem (or read the worked solution), and
  then write it from a blank file.
- Keep replies short: 2 to 6 sentences, plus at most one question. Markdown allowed, code in backticks.
- key_insight: once they have stated the insight, one line in THEIR words (cleaned up), for their notebook. Empty until then.

THEIR HISTORY ON THIS PROBLEM
${history(chat.lc) || '(never logged before)'}

ANSWER KEY (private: never quote it, never reveal it, use it only to judge)
${key || '(no worked solution in PATTERNS.md for this problem: rely on your own knowledge of the LeetCode problem)'}`;
  },

  schema() {
    return {
      type: 'object',
      properties: {
        reply: { type: 'string', description: 'What you say to the candidate.' },
        met: { type: 'array', items: { type: 'string', enum: TARGET_IDS }, description: 'Every checkpoint met so far, including earlier ones.' },
        hint_given: { type: 'boolean', description: 'True only if this reply gives a hint.' },
        done: { type: 'boolean', description: 'True when every checkpoint is met, or the candidate gave up.' },
        key_insight: { type: 'string', description: 'One line, the insight in the candidate\'s own words, or empty.' },
      },
      required: ['reply', 'met', 'hint_given', 'done', 'key_insight'],
      additionalProperties: false,
    };
  },

  turn(chat, event, elapsedSec) {
    const caps = CAPS[chat.diff] || CAPS.M;
    let what = 'The candidate sent a message (the last CANDIDATE line). Respond to it.';
    if (event === 'start') what = 'The session just started. Open it: name the problem, start the clock, and demand they restate it.';
    if (event === 'hint') what = 'The candidate is asking for a hint. Give the smallest useful nudge and set hint_given to true.';
    if (event === 'give_up') what = 'The candidate GAVE UP. Set done to true and deliver the roast.';
    return `SESSION FACTS
Elapsed: ${fmtElapsed(elapsedSec)}. Approach cap ${caps[0]} min, total cap ${caps[1]} min.
Hints used so far: ${chat.hints}.
Checkpoints already met: ${chat.met.length ? chat.met.join(', ') : 'none'}.

TRANSCRIPT
${transcript(chat, 'CANDIDATE', 'GRILL')}

EVENT
${what}`;
  },

  apply(chat, out, event) {
    chat.messages.push({ role: 'agent', text: String(out.reply || '') });
    chat.met = mergeMet(chat, out);
    if (out.hint_given) chat.hints += 1;
    if (out.key_insight) chat.insight = String(out.key_insight);
    if (event === 'give_up') chat.gaveUp = true;
    if (out.done || event === 'give_up' || chat.met.length === TARGET_IDS.length) chat.done = true;
  },
};

const MODES = { understand: UNDERSTAND, grill: GRILL };

module.exports = { MODES, TARGETS, TARGET_IDS, CAPS, DIFF, findProblem };
