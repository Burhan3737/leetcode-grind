// REFERENCE SOLUTION for P1. Don't read until you've finished (or given up on) all 4 levels.
//
// Design notes (what to say out loud in an interview):
// - Group events by delivery id FIRST, then price each delivery. That one decision makes
//   Level 3 (unsorted, duplicates) and Level 4 (many dashers) small changes, not rewrites.
// - Store the earliest time per event type -> duplicates handled for free.
// - Price minutes with interval overlap, not a per-minute loop (both are fine at this size;
//   overlap math is O(#windows) and shows you think about scale).

const BASE = 30;
const PEAK = 45;
const PEAK_WINDOWS = [[11 * 60, 14 * 60], [17 * 60, 20 * 60]]; // [start, end)

function toMin(t) {
  const parts = t.split(':');
  const h = Number(parts[0]);
  const m = Number(parts[1]);
  return h * 60 + m;
}

function overlap(a1, a2, b1, b2) {
  return Math.max(0, Math.min(a2, b2) - Math.max(a1, b1));
}

function priceInterval(start, end) {
  const total = end - start;
  let peakMin = 0;
  for (const peakWindow of PEAK_WINDOWS) {
    const ps = peakWindow[0];
    const pe = peakWindow[1];
    peakMin += overlap(start, end, ps, pe);
  }
  return peakMin * PEAK + (total - peakMin) * BASE;
}

// id -> { dasher, ACCEPTED, DELIVERED, CANCELLED } with earliest minute per type
function groupDeliveries(events) {
  const byId = new Map();
  for (const e of events) {
    const id = e.id;
    const type = e.type;
    if (!byId.has(id)) {
      byId.set(id, { dasher: e.dasher });
    }
    const d = byId.get(id);
    const t = toMin(e.time);
    if (d[type] === undefined || t < d[type]) {
      d[type] = t;
    }
  }
  return byId;
}

function priceDelivery(d) {
  const acc = d.ACCEPTED;
  const del = d.DELIVERED;
  const can = d.CANCELLED;
  if (acc === undefined || del === undefined) return 0;
  if (del < acc) return 0;
  if (can !== undefined && can <= del) return 0;
  return priceInterval(acc, del);
}

function payout(events) {
  let total = 0;
  const deliveries = groupDeliveries(events);
  for (const d of deliveries.values()) {
    total += priceDelivery(d);
  }
  return total;
}

function leaderboard(events, k) {
  const earnings = new Map();
  const deliveries = groupDeliveries(events);
  for (const d of deliveries.values()) {
    const amount = priceDelivery(d);
    if (earnings.has(d.dasher)) {
      earnings.set(d.dasher, earnings.get(d.dasher) + amount);
    } else {
      earnings.set(d.dasher, amount);
    }
  }
  const rows = [];
  for (const dasher of earnings.keys()) {
    rows.push([dasher, earnings.get(dasher)]);
  }
  // highest earnings first; ties broken by name A-Z
  rows.sort((a, b) => {
    if (a[1] !== b[1]) {
      return b[1] - a[1];
    }
    if (a[0] < b[0]) return -1;
    if (a[0] > b[0]) return 1;
    return 0;
  });
  return rows.slice(0, k);
}

module.exports = { payout, leaderboard };
