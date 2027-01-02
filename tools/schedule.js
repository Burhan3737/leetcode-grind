// Spaced-repetition rules + stats, shared by tools/review.js and the web app (app/server.js).
//
// Rules (based on the LAST attempt of each problem):
//   R (red)    -> re-solve from a blank file TOMORROW
//   Y (yellow) -> re-solve in 3 days
//   G (green) -> re-solve in 7 days
//   G twice in a row -> one later check in 28 days
//   G three times in a row -> retired (you own it)
//   An Easy you have only ever solved G is one step ahead: a later check after the first G, retired after the second
//
// A later check is a last look a month on. At most 2 show per day, after everything else that is due, so they never
// get in the way of your reds and yellows.
const { addDays, daysBetween } = require('./csv');
const { recentMisses } = require('./mistakes');

const LATER_DAYS = 28;
const LATER_PER_DAY = 2;

// When one problem comes back (null = retired), from its attempts, oldest first. later: that visit is a later check.
function plan(attempts) {
  const last = attempts[attempts.length - 1];
  if (last.result === 'R') return { next: addDays(last.date, 1), later: false };
  if (last.result === 'Y') return { next: addDays(last.date, 3), later: false };
  let greens = 0;   // in a row, at the end
  for (let i = attempts.length - 1; i >= 0 && attempts[i].result === 'G'; i--) greens++;
  if (last.diff === 'E' && greens === attempts.length) greens++;
  if (greens >= 3) return { next: null, later: false };
  const later = greens === 2;
  return { next: addDays(last.date, later ? LATER_DAYS : 7), later };
}

function analyze(rows, now) {
  const byLc = new Map();
  for (const r of rows) {
    if (!byLc.has(r.lc)) byLc.set(r.lc, []);
    byLc.get(r.lc).push(r);
  }

  const problems = [];
  const due = [];
  const dueLater = [];
  let laterDone = 0;   // later checks already re-done today: they use up today's places
  for (const [lc, attempts] of byLc) {
    attempts.sort((a, b) => a.date.localeCompare(b.date));
    const last = attempts[attempts.length - 1];
    const { next, later } = plan(attempts);

    const p = { lc, name: last.name, pattern: last.pattern, diff: last.diff, last: last.result, attempts: attempts.length, nextReview: next, later, retired: next === null, insight: last.insight };
    problems.push(p);
    if (next && next <= now) (later ? dueLater : due).push({ ...p, overdue: daysBetween(next, now) });

    const before = attempts.filter((a) => a.date < now);
    if (before.length && attempts.some((a) => a.date === now)) {
      const was = plan(before);
      if (was.later && was.next <= now) laterDone++;
    }
  }
  due.sort((a, b) => b.overdue - a.overdue || (a.last === 'R' ? -1 : b.last === 'R' ? 1 : 0));
  dueLater.sort((a, b) => b.overdue - a.overdue);   // oldest first
  const shown = dueLater.slice(0, Math.max(0, LATER_PER_DAY - laterDone));
  due.push(...shown);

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
    laterWaiting: dueLater.length - shown.length,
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

module.exports = { analyze, LATER_DAYS, LATER_PER_DAY };
