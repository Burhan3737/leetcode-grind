// Spaced-repetition rules + stats, shared by tools/review.js and the web app (app/server.js).
//
// Rules (based on the LAST attempt of each problem):
//   R (red)    -> re-solve from a blank file TOMORROW
//   Y (yellow) -> re-solve in 3 days
//   G (green), first G after a non-G or first ever -> re-solve in 7 days (Mediums/Hards only)
//   G twice in a row -> retired (you own it)
//   Easy solved G on the first try -> retired immediately
const { addDays, daysBetween } = require('./csv');
const { recentMisses } = require('./mistakes');

function analyze(rows, now) {
  const byLc = new Map();
  for (const r of rows) {
    if (!byLc.has(r.lc)) byLc.set(r.lc, []);
    byLc.get(r.lc).push(r);
  }

  const problems = [];
  const due = [];
  for (const [lc, attempts] of byLc) {
    attempts.sort((a, b) => a.date.localeCompare(b.date));
    const last = attempts[attempts.length - 1];
    let trailingG = 0;
    for (let i = attempts.length - 1; i >= 0 && attempts[i].result === 'G'; i--) trailingG++;

    let next = null;
    if (last.result === 'R') next = addDays(last.date, 1);
    else if (last.result === 'Y') next = addDays(last.date, 3);
    else if (trailingG >= 2) next = null;
    else if (attempts.length === 1 && last.diff === 'E') next = null;
    else next = addDays(last.date, 7);

    const p = { lc, name: last.name, pattern: last.pattern, diff: last.diff, last: last.result, attempts: attempts.length, nextReview: next, retired: next === null, insight: last.insight };
    problems.push(p);
    if (next && next <= now) due.push({ ...p, overdue: daysBetween(next, now) });
  }
  due.sort((a, b) => b.overdue - a.overdue || (a.last === 'R' ? -1 : b.last === 'R' ? 1 : 0));

  const byPattern = new Map();
  for (const p of problems) {
    const s = byPattern.get(p.pattern) || { pattern: p.pattern, total: 0, G: 0, Y: 0, R: 0 };
    s.total++; s[p.last]++;
    byPattern.set(p.pattern, s);
  }
  const patterns = [...byPattern.values()]
    .map((s) => ({ ...s, pct: Math.round((100 * s.G) / s.total) }))
    .sort((a, b) => a.pct - b.pct || b.total - a.total);

  const todays = rows.filter((r) => r.date === now);
  return {
    problems,
    due,
    patterns,
    misses: recentMisses(rows),
    totals: {
      unique: problems.length,
      attempts: rows.length,
      G: problems.filter((p) => p.last === 'G').length,
      Y: problems.filter((p) => p.last === 'Y').length,
      R: problems.filter((p) => p.last === 'R').length,
      todayAttempts: todays.length,
      todayMinutes: todays.reduce((s, r) => s + Number(r.minutes || 0), 0),
    },
  };
}

module.exports = { analyze };
