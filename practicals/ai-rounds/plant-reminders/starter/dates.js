// Dates are strings such as '2026-03-05', so < and > compare them in the right order.
const DAY = 24 * 60 * 60 * 1000;

function toDay(date) {
  return date.toISOString().slice(0, 10);
}

function addDays(day, count) {
  return toDay(new Date(Date.parse(day) + count * DAY));
}

// False for text that only looks like a date, such as '2026-02-30'.
function isDay(text) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const time = Date.parse(`${text}T00:00:00Z`);
  return !Number.isNaN(time) && toDay(new Date(time)) === text;
}

module.exports = { toDay, addDays, isDay };
