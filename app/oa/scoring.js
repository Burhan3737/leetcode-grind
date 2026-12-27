// Turns the graded items of a finished test into the platform's kind of score.
// -> { headline, max?, value?, note, items: { id: { label, pct } } }
const pct = (x) => Math.round(x * 100);

// tests that count: on most platforms the visible samples carry no points
function counted(f, samplesScore) {
  if (f.none) return { passed: 0, total: 1 };
  const rows = samplesScore === false ? f.rows.filter((r) => r.kind !== 'example') : f.rows;
  const list = rows.length ? rows : f.rows;
  return { passed: list.filter((r) => r.status === 'pass').length, total: list.length || 1, list };
}

// CodeSignal's published table: all solved 600; only Q1 296; Q1-2 396; Q1-3 496; Q1, 2 and 4 500; none solved 200-279.
// So a solved question adds 96, 100, 100 and 104, and four unsolved ones share at most 79.
const GCA_FULL = [96, 100, 100, 104];
const GCA_PART = 79 / 4;

function scoreOf({ platform, format }, items, final) {
  const ui = { ...platform.ui, ...(format.ui || {}) };
  const per = items.map((it) => { const f = final[it.id]; const c = counted(f, ui.samplesScore); return { it, f, ...c, share: c.passed / c.total }; });
  const out = { items: {} };
  per.forEach((p) => { out.items[p.it.id] = { label: `${pct(p.share)}%`, pct: pct(p.share) }; });
  const mean = per.reduce((n, p) => n + p.share, 0) / per.length;

  if (format.score === 'gca') {
    const v = Math.round(200 + per.reduce((n, p, i) => n + (p.share === 1 ? GCA_FULL[i] : p.share * GCA_PART), 0));
    return { ...out, value: v, max: 600, headline: `${v} / 600`, note: 'Estimated from CodeSignal\'s published score table (200-600). The exact formula for partly solved questions is not public.' };
  }
  if (format.score === 'levels') {
    const done = per.filter((p) => p.share === 1).length;
    // a level also runs the tests of the levels before it: those count for the level, but only once in the totals
    const own = per.map((p) => (p.f.rows.length ? p.f.rows.filter((r) => !r.regression) : [])), sum = (f) => own.reduce((n, l, i) => n + f(l, per[i]), 0);
    return { ...out, value: done, max: per.length, headline: `${done} of ${per.length} levels`, note: `${sum((l) => l.filter((r) => r.status === 'pass').length)} of ${sum((l, p) => l.length || p.f.total)} tests passed. CodeSignal reports this test on a 200-600 scale but does not publish how levels convert to it.` };
  }
  if (format.score === 'points') {
    const max = per.reduce((n, p) => n + p.it.slot.points, 0);
    const got = per.reduce((n, p) => { const v = Math.round(p.share * p.it.slot.points); out.items[p.it.id].label = `${v} / ${p.it.slot.points}`; return n + v; }, 0);
    return { ...out, value: got, max, headline: `${got} / ${max}`, note: 'Points follow the share of hidden tests passed on each question. Sample tests carry none.' };
  }
  if (format.score === 'codility') {
    per.forEach((p) => {
      const part = (kind) => { const l = (p.list || []).filter((r) => (r.kind === 'large') === (kind === 'large')); return l.length ? pct(l.filter((r) => r.status === 'pass').length / l.length) : null; };
      Object.assign(out.items[p.it.id], { correctness: p.f.none ? 0 : part('small'), performance: p.f.none ? null : part('large') });
    });
    return { ...out, value: pct(mean), max: 100, headline: `${pct(mean)}%`, note: 'Each task is the share of its assessed tests that pass, correctness and performance together. Tasks weigh the same.' };
  }
  return { ...out, value: pct(mean), max: 100, headline: `${pct(mean)}%`, note: 'The average share of tests passed per question.' };
}
module.exports = { scoreOf };
