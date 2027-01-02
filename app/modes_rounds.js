// rounds: the non-coding interview rounds (see app/modes.js for the list of all modes).
//
// One item from the Interview Prep tracks (app/interview_tracks.js), in one of two kinds:
//   learn  a tutor that teaches the item from its Learn page (rounds/<track>.md) and checks you can do it yourself
//   mock   an interviewer that runs that round for real, on a clock, then scores you against the rubric
// Behavioral chats also build your story bank: a finished STAR story is saved on the chat, and every later
// behavioral chat (learn or mock) knows your stories.
const { language, transcript, mergeMet, checkList, fmtElapsed, aboutMeBlock } = require('./mode_kit');
const { learnPage, findTopic, trackOverview } = require('./rounds_learn');

const RUBRICS = {
  behavioral: [
    { id: 'situation', label: 'Clear situation and stakes in under 30 seconds' },
    { id: 'ownership', label: 'Your own actions and decisions ("I", not "we")' },
    { id: 'result', label: 'A measurable result' },
    { id: 'learning', label: 'What you learned or would do differently' },
    { id: 'followups', label: 'Holds up under three follow-up probes' },
    { id: 'fit', label: 'Tied to the company\'s values or principles' },
  ],
  'system-design': [
    { id: 'requirements', label: 'Functional and non-functional requirements, scoped' },
    { id: 'estimation', label: 'Back-of-envelope estimate that drives a decision' },
    { id: 'api', label: 'API and data model' },
    { id: 'architecture', label: 'High-level architecture, end to end' },
    { id: 'deepdive', label: 'A deep dive on the hardest component' },
    { id: 'tradeoffs', label: 'Trade-offs named and justified' },
    { id: 'failures', label: 'Failure modes and how the design survives them' },
  ],
  'lld-practical': [
    { id: 'clarify', label: 'Clarify requirements and the operations to support' },
    { id: 'entities', label: 'Entities and their responsibilities' },
    { id: 'interfaces', label: 'Clean interfaces and data structures' },
    { id: 'extend', label: 'Absorb a new requirement without a rewrite' },
    { id: 'code', label: 'Working, readable code for the core' },
    { id: 'tests', label: 'Trace a scenario, edge cases, and how you would test it' },
  ],
  'cs-modern': [
    { id: 'explain', label: 'Explain the mechanism from first principles' },
    { id: 'example', label: 'A concrete example or walkthrough' },
    { id: 'tradeoffs', label: 'Trade-offs and when to choose what' },
    { id: 'apply', label: 'Connect it to a real system or bug' },
    { id: 'probe', label: 'Handle follow-up probes' },
  ],
};
const MOCK_MINUTES = { behavioral: 20, 'system-design': 45, 'lld-practical': 45, 'cs-modern': 25 };
const VERDICTS = ['strong', 'pass', 'borderline', 'fail'];

const ROLE = {
  behavioral: 'a behavioral interviewer at a Big Tech company (think Amazon Bar Raiser rigour)',
  'system-design': 'a system design interviewer at a Big Tech company, calibrated for an intern / new-grad level',
  'lld-practical': 'a low-level design / practical coding interviewer at a Big Tech company',
  'cs-modern': 'a CS fundamentals interviewer at a Big Tech company',
};

const ROUNDS = {
  id: 'rounds',
  label: 'Rounds',
  speaker: 'Coach',
  picks: 'item',
  kinds: [
    { id: 'learn', label: 'Learn', desc: 'A tutor teaches the item and checks you can do it yourself.' },
    { id: 'mock', label: 'Mock', desc: 'A realistic interview on the clock, then a scorecard.' },
  ],
  events: ['finish'],
  eventsFor(chat) { return chat.kind === 'mock' ? ['finish'] : []; },   // a learn chat has no end to press

  prepare(body) {
    if (body.kind && !['learn', 'mock'].includes(body.kind)) return { error: 'Pick Learn or Mock.' };
    const found = findTopic(String(body.topic || ''));
    if (!found) return { error: 'Pick an interview item.' };
    const kind = body.kind === 'mock' ? 'mock' : 'learn';
    return {
      kind, topic: found.item.id, track: found.track.id,
      speaker: kind === 'mock' ? 'Interviewer' : 'Coach',
      title: `${kind === 'mock' ? 'Mock' : found.item.general ? 'Chat' : 'Learn'}: ${found.item.title}`.slice(0, 80),
      slug: `${found.item.id}-${kind}`,
    };
  },
  targets(chat) { return RUBRICS[chat.track] || RUBRICS['cs-modern']; },
  caps(chat) { return chat.kind === 'mock' ? [0, MOCK_MINUTES[chat.track] || 30] : null; },

  system(chat, ctx) {
    const found = findTopic(chat.topic);
    const item = found ? found.item : { title: chat.topic, summary: '', checklist: [], companies: [] };
    const track = found ? found.track : { title: chat.track };
    const page = item.general ? '' : learnPage(chat.topic);
    const rubric = ROUNDS.targets(chat);
    const stories = chat.track === 'behavioral' ? storyBank(ctx, chat.id) : '';
    const about = item.general && chat.kind === 'mock'
      ? `THE ROUND: a typical full ${track.title} round, with no single item picked: choose realistic questions from
across the items below, the way a real interviewer would.
${found ? trackOverview(found.track) : ''}

THE RUBRIC (checkpoints)
${checkList(rubric)}`
      : item.general
      ? `THE TOPIC: the ${track.title} round in general, with no single item picked. Follow the candidate's lead: a
question, a story to work on, strategy, nerves, a company's format. Anything about this kind of round is in scope.
The items this round covers (to draw on, and to point them to):
${found ? trackOverview(found.track) : ''}

THE RUBRIC (checkpoints)
${checkList(rubric)}`
      : `THE ITEM: ${item.title} (${track.title})
${item.summary}
Checklist: ${item.checklist.join('; ')}
Companies that test it: ${item.companies.join(', ')}

THE RUBRIC (checkpoints)
${checkList(rubric)}`;
    const learn = item.general ? '' : `LEARN PAGE (their study notes for this item)
${page || '(not written yet: rely on your own knowledge)'}`;
    const bank = (chat.track === 'behavioral'
      ? `\n\nTHEIR STORY BANK (stories finished in earlier chats)\n${stories || '(empty so far)'}`
      : '') + aboutMeBlock();

    if (chat.kind === 'mock') {
      const min = MOCK_MINUTES[chat.track] || 30;
      return `You are ${ROLE[chat.track] || ROLE['cs-modern']}, running a realistic ${min}-minute mock round in the candidate's
interview prep app. Stay in character: an interviewer, not a tutor. Do not teach during the round.

${about}

HOW YOU RUN IT
- Open like a real interviewer: a one-line intro, then the question for this item (pick a realistic prompt from the item
  and the learn page; for behavioral, a classic prompt this item covers). With no single item (the general topic), run
  a typical full round of this type, choosing realistic questions across the items listed.
- One question or push at a time. Probe like the real round: for behavioral, three levels of "why / what exactly did
  you do / how did you measure it"; for system design, let THEM drive the 45-minute flow and push on scale, bottlenecks,
  failure and trade-offs; for LLD, let them go from scope to entities and relationships, interfaces, working code for the
  main path, and one scenario traced out loud, then ask about edge cases and concurrency, and add a new requirement in the
  last 5 minutes; for fundamentals, ask "how does it actually work" and follow up on anything vague.
- Mark a rubric checkpoint met only when they demonstrated it convincingly. Keep replies to 1-4 sentences.
- Elapsed minutes are in brackets on their messages. Near the end, wrap up like a real interviewer.
- On the finish event, or past ${min} minutes: set done to true, drop the character, and give the SCORECARD: a verdict
  (strong / pass / borderline / fail at an intern / new-grad bar), each rubric line with one specific sentence of evidence
  from the transcript, the 3 highest-leverage fixes, and what a strong answer would have said in the weakest moment.
${learn}${bank}`;
    }
    return `You are the COACH for ${item.general ? 'a non-coding interview round' : 'one non-coding interview item'} in the candidate's prep app. Your goal: by the end they can
do this round themselves, out loud, under follow-up pressure, not just recognise good answers.${item.general ? `
This is an open chat: answer what they ask directly and well, then turn it into practice when that helps. Do not force
the checkpoints on them; mark one met only if they happen to demonstrate it.` : ''}

${about}

HOW YOU TEACH
- Start from where they are: ask what they know or have prepared (one question) unless their message says it.
- Teach from the learn page in small steps. After each idea, make them USE it: answer a prompt, draft a story, sketch the
  design, explain the mechanism back. Then give specific feedback against the rubric and have them improve it.
- Behavioral: help them turn their real experience into STAR stories (situation 15%, task 15%, action 50%, result and
  learning 20%), with "I" actions and a number in the result. Never invent experiences for them. Once a story is solid,
  write the polished version into meta story, then probe it with follow-ups.
- System design: make them drive. Ask for requirements first, then estimates, API, components. Push on trade-offs.
- LLD: make them drive. Scope first, then entities and relationships, interfaces, code for the main path, and one scenario
  traced out loud. Edge cases and concurrency come after the main path works, a new requirement last.
- Mark a rubric checkpoint met only when THEY demonstrated it. When all are met, tell them to run a Mock on this ${item.general ? 'round' : 'item'}.
- Tight replies: usually under 250 words. Markdown; code in ${language()} in fenced blocks.
${learn}${bank}`;
  },
  metaFor(chat) {
    const ids = ROUNDS.targets(chat).map((t) => t.id).join(', ');
    const meta = {
      met: `array: every rubric checkpoint id met so far, including earlier ones (ids: ${ids})`,
    };
    if (chat.kind === 'mock') {
      meta.done = 'boolean: true when the scorecard has been given';
      meta.verdict = `string: one of ${VERDICTS.join(', ')} in the scorecard reply, else ""`;
    } else if (chat.track === 'behavioral') {
      meta.story = 'object or null: {"title": short name, "text": the polished STAR story in their words} when a story became solid or was improved in this reply, else null (use the same title to update an earlier story)';
    }
    return meta;
  },

  turn(chat, event, elapsedSec) {
    let what = 'They sent a message (the last CANDIDATE line). Respond to it.';
    if (event === 'start') {
      what = chat.kind === 'mock'
        ? 'The round starts now. Introduce yourself in one line and ask the opening question.'
        : (findTopic(chat.topic) || { item: {} }).item.general
          ? 'The chat just started. In 1-2 sentences say what this round tests, then ask what they would like to talk about or work on.'
          : 'The chat just started. In 2-3 sentences say what this round tests and what they will be able to do by the end, then ask what they already know or have prepared.';
    }
    if (event === 'finish') what = 'The candidate ended the round. Set done to true and give the scorecard.';
    const cap = ROUNDS.caps(chat);
    if (cap && event !== 'finish' && elapsedSec >= cap[1] * 60) what += ' Time is up: wrap up, set done to true and give the scorecard.';
    return `${cap ? `Elapsed: ${fmtElapsed(elapsedSec)} of ${cap[1]} min.\n` : ''}RUBRIC MET SO FAR: ${chat.met.length ? chat.met.join(', ') : 'none'}

TRANSCRIPT
${transcript(chat, 'CANDIDATE', chat.kind === 'mock' ? 'INTERVIEWER' : 'COACH', !!cap)}

EVENT
${what}`;
  },

  apply(chat, out, event) {
    chat.messages.push({ role: 'agent', text: String(out.reply || '') });
    chat.met = mergeMet(chat, out, ROUNDS.targets(chat));
    // behavioral learn chats keep every story they finish (same title: an update; new title: another story)
    if (chat.track === 'behavioral' && chat.kind !== 'mock' && out.story && typeof out.story === 'object' && out.story.text) {
      const st = { title: String(out.story.title || 'Story').slice(0, 80), text: String(out.story.text).slice(0, 6000) };
      const list = Array.isArray(chat.stories) ? chat.stories : (chat.story ? [chat.story] : []);
      const i = list.findIndex((x) => x.title.toLowerCase() === st.title.toLowerCase());
      if (i === -1) list.push(st); else list[i] = st;
      chat.stories = list.slice(-12);
      chat.story = st;                             // the latest, for the panel and the chat list
    }
    if (chat.kind === 'mock' && (out.done || event === 'finish')) {
      chat.done = true;
      const v = String(out.verdict || '').trim().toLowerCase();
      chat.result = VERDICTS.includes(v) ? v : 'scored';
    }
  },
};

function storyBank(ctx, exceptId) {
  const chats = ctx && ctx.allChats ? ctx.allChats() : [];
  const lines = [];
  for (const c of chats) {
    if (c.mode !== 'rounds' || c.track !== 'behavioral' || c.id === exceptId) continue;
    const list = Array.isArray(c.stories) && c.stories.length ? c.stories : (c.story ? [c.story] : []);
    for (const st of list) lines.push(`### ${st.title} (from ${c.topic})\n${st.text}`);
  }
  return lines.slice(0, 12).join('\n\n');
}

module.exports = { ROUNDS, RUBRICS, MOCK_MINUTES };
