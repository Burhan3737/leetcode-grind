// Why an attempt failed: the tags you can put on a yellow or red log. One list for the tools, the server and the Agent.
const MISTAKES = [
  { id: 'pattern', label: 'Missed the pattern' },
  { id: 'insight', label: 'Missed the key idea' },
  { id: 'implementation', label: 'Could not turn it into code' },
  { id: 'edge-cases', label: 'Broke on edge cases' },
  { id: 'complexity', label: 'Too slow, or wrong complexity' },
  { id: 'speed', label: 'Right, but over time' },
];
const isMistake = (id) => MISTAKES.some((m) => m.id === id);
const unknownMistake = (id) => `Unknown mistake tag "${id}". Use one of: ${MISTAKES.map((m) => m.id).join(', ')}.`;

// What went wrong lately: the tags on the latest n yellow and red rows (rows are in the order they were logged).
function recentMisses(rows, n = 6) {
  const latest = rows.filter((r) => r.result === 'Y' || r.result === 'R').slice(-n);
  const counts = MISTAKES
    .map((m) => ({ id: m.id, label: m.label, count: latest.filter((r) => r.mistake === m.id).length }))
    .filter((c) => c.count)
    .sort((a, b) => b.count - a.count);   // stable, so ties stay in MISTAKES order
  return { window: latest.length, tagged: counts.reduce((s, c) => s + c.count, 0), counts };
}

module.exports = { MISTAKES, isMistake, unknownMistake, recentMisses };
