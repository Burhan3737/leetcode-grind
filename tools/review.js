// Shows today's REVIEW QUEUE (spaced repetition) + your stats.
// Usage:  node tools/review.js
// Rules live in tools/schedule.js (shared with the web app).
const { readRows, today, dayNumber } = require('./csv');
const { analyze, LATER_PER_DAY } = require('./schedule');

const rows = readRows();
const now = today();
console.log(`\n=== ${now}  |  Big Tech Interview Prep · Review Queue ===\n`);

if (rows.length === 0) {
  console.log('No attempts logged yet. Solve something, then: node tools/log.js ...');
  process.exit(0);
}

const { due, laterWaiting, patterns, totals, misses } = analyze(rows, now);

if (due.length === 0) {
  console.log('REVIEW QUEUE: empty. Pick your next Must-Do problem in the web app (http://localhost:4321).\n');
} else {
  console.log(`REVIEW QUEUE (${due.length}) - re-solve each from a BLANK file, no peeking at your old code:`);
  for (const d of due) {
    const od = d.overdue > 0 ? `  (${d.overdue}d overdue)` : '';
    console.log(`  [${d.last}] LC ${d.lc.padStart(4)}  ${d.name}  <${d.pattern}>${d.later ? '  (later check)' : ''}${od}`);
  }
  console.log('\n  After each one, log it again with node tools/log.js (same lc#).\n');
}
if (laterWaiting > 0) console.log(`LATER CHECKS WAITING: ${laterWaiting} (${LATER_PER_DAY} a day is enough)\n`);

console.log(`STATS: ${totals.unique} unique problems | latest status: G ${totals.G}  Y ${totals.Y}  R ${totals.R} | ${totals.attempts} total attempts`);
console.log('\nBY PATTERN (green / total). Anything under 50% green is a weak spot:');
for (const p of patterns) {
  const flag = p.pct < 50 ? '  <-- WEAK' : '';
  console.log(`  ${p.pattern.padEnd(15)} ${p.G}/${p.total}  (${p.pct}%)${flag}`);
}
if (misses.tagged > 0) {
  console.log(`\nRECENT MISSES (last ${misses.window} yellow/red): ${misses.counts.map((c) => `${c.id} ${c.count}`).join(', ')}`);
}
console.log(`\nTODAY: ${totals.todayAttempts} attempts logged, ${totals.todayMinutes} minutes of solving.`);
console.log('Web app: node app/server.js  ->  http://localhost:4321\n');
