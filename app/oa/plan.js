// Decides what each question of a test is about, and words the brief its author gets.
// The topic is drawn here, at random by the weights in platforms.js, because a model left to choose drifts to the same few
// favourites. The draw skips topics already used in this test and, while others remain, the ones the same question had in
// your last tests of the same kind. Nothing else about the test-taker is used.
const { linesFor } = require('./platforms');

// the wanted difficulty in words, for the author. How a finished question is measured is in difficulty.js.
const IN_WORDS = {
  easy: 'a direct task: how to solve it is clear after one reading, and the work is writing it correctly',
  'easy to medium': 'mostly direct, with one step that needs some thought or more careful code',
  medium: 'one idea the candidate has to find, or a longer series of steps that needs careful code',
  'medium to hard': 'one idea that is not obvious, or two standard ideas that have to be combined; the first solution that comes to mind is not enough',
  hard: 'an idea that takes real thought to find, or several ideas combined, with cases that are easy to get wrong',
};

function draw(topics, rand) {
  const total = topics.reduce((n, t) => n + t.w, 0);
  let x = rand() * total;
  for (const t of topics) { x -= t.w; if (x < 0) return t; }
  return topics[topics.length - 1];
}
// recent: for each question position, the topics it had lately. Kept per position: one shared list would push the topics
// that several questions have in common out of the later ones, and flatten the weights.
function planFor(format, recent = [], rand = Math.random) {
  const used = new Set();
  return format.slots.map((slot, i) => {
    const free = slot.topics.filter((t) => !used.has(t.t));
    const fresh = free.filter((t) => !(recent[i] || []).includes(t.t));
    const topic = draw(fresh.length ? fresh : free.length ? free : slot.topics, rand);
    used.add(topic.t);
    return {
      key: `q${i + 1}`, label: slot.label, type: slot.type || 'code', io: slot.io || format.io, fn: topic.fn || format.fn || '', bugs: slot.bugs || '', levels: slot.levels || 0, examples: format.examples || '', lines: linesFor(slot),
      difficulty: slot.difficulty, minutes: slot.minutes, points: slot.points || 0, topic: topic.t,
      effort: /easy$/.test(slot.difficulty) ? 'medium' : 'high',
    };
  });
}

function briefFor(platform, format, slot, avoid = []) {
  const src = format.slots.find((x) => x.label === slot.label);
  const lines = [
    `Platform being simulated: ${platform.name}, ${format.name} (${format.minutes} minutes, ${format.slots.length} question${format.slots.length > 1 ? 's' : ''}).`,
    `This question: ${slot.label}. Difficulty: ${slot.difficulty}. A prepared candidate should need about ${slot.minutes} minutes, reading included.`,
    `What this question is, on the real platform:\n${src.text}`,
    `How hard and how big it should be: ${IN_WORDS[slot.difficulty] ? `${IN_WORDS[slot.difficulty]}. ` : ''}${linesFor(slot) ? `A normal solution${slot.levels ? ' with all levels' : ''} has about ${linesFor(slot).join('-')} lines of code. ` : ''}Do not make it harder with obscure rules or a longer story; difficulty comes from the idea and the care the code needs.`,
    `${slot.levels ? 'The system to build' : 'Topic'}: ${slot.topic}. Build the question on exactly this. Do not name the topic or technique in the title or statement, and do not add a second technique that the difficulty does not call for.`,
    `House style:\n${platform.style}`,
    'The question is for any candidate at any company. Write in clear, simple English. Keep the statement as short as the rules allow.',
  ];
  if (avoid.length) lines.push(`Titles used recently (write something with a different story): ${avoid.join('; ')}.`);
  return lines.join('\n\n');
}
module.exports = { planFor, briefFor, draw };
