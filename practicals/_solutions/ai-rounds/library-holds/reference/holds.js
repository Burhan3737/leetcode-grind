// Who is waiting for which book. The rules are in README.md.

// Does this hold count on this day?
function isActive(hold, today) {
  return hold.placed <= today && today <= hold.until;
}

// The active holds for one book, in the same order as in the list.
function activeHolds(holds, book, today) {
  return holds.filter((hold) => hold.book === book && isActive(hold, today));
}

const byLine = (a, b) => a.placed - b.placed || a.id - b.id;

// The hold that is first in line for a book, or null.
function nextInLine(holds, book, today) {
  return activeHolds(holds, book, today).sort(byLine)[0] || null;   // filter made a new list, so sorting it is safe
}

// The place of a hold in the line for its book: 1 is first. null when the hold is not in line.
function placeInLine(holds, id, today) {
  const hold = holds.find((h) => h.id === id);
  if (!hold || !isActive(hold, today)) return null;
  return activeHolds(holds, hold.book, today).filter((h) => byLine(h, hold) <= 0).length;
}

// The hold that gets a copy of a book that came back at this branch, or null.
function nextForBranch(holds, book, branch, today) {
  const here = holds.filter((hold) => hold.branch === branch);
  // a sent copy arrives tomorrow
  const there = holds.filter((hold) => hold.branch !== branch && isActive(hold, today + 1));
  return nextInLine(here, book, today) || nextInLine(there, book, today);
}

const other = { North: 'South', South: 'North' };

// For every returned copy { day, book, branch }, the id of the hold that gets it, or null.
function handOut(holds, returns) {
  // One line per book and branch. `here` and `sent` are how far we are in it, for a copy that came back at this branch and
  // for a copy that is sent to it. They only move forward: a hold that is too late today is also too late tomorrow.
  const lines = new Map();
  for (const hold of [...holds].sort(byLine)) {
    const key = `${hold.branch} ${hold.book}`;
    if (!lines.has(key)) lines.set(key, { holds: [], here: 0, sent: 0 });
    lines.get(key).holds.push(hold);
  }

  const served = new Set();
  const take = (key, position, today, pickupDay) => {
    const line = lines.get(key);
    while (line && line[position] < line.holds.length) {
      const hold = line.holds[line[position]];
      if (hold.placed > today) return null;   // and so are all the holds after it
      line[position] += 1;
      if (hold.until >= pickupDay && !served.has(hold.id)) {
        served.add(hold.id);
        return hold.id;
      }
    }
    return null;
  };
  return returns.map(({ day, book, branch }) => take(`${branch} ${book}`, 'here', day, day)
    ?? take(`${other[branch]} ${book}`, 'sent', day, day + 1));
}

module.exports = { isActive, activeHolds, nextInLine, placeInLine, nextForBranch, handOut };
