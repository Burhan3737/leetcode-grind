// Who is waiting for which book. The rules are in README.md.

// Does this hold count on this day?
function isActive(hold, today) {
  return hold.placed <= today && hold.until > today;
}

// The active holds for one book, in the same order as in the list.
function activeHolds(holds, book, today) {
  return holds.filter((hold) => hold.book === book && isActive(hold, today));
}

// The hold that is first in line for a book, or null.
function nextInLine(holds, book, today) {
  throw new Error('nextInLine is not written yet');
}

// The place of a hold in the line for its book: 1 is first. null when the hold is not in line.
function placeInLine(holds, id, today) {
  throw new Error('placeInLine is not written yet');
}

// The hold that gets a copy of a book that came back at this branch, or null.
function nextForBranch(holds, book, branch, today) {
  throw new Error('nextForBranch is not written yet');
}

// For every returned copy { day, book, branch }, the id of the hold that gets it, or null.
function handOut(holds, returns) {
  throw new Error('handOut is not written yet');
}

module.exports = { isActive, activeHolds, nextInLine, placeInLine, nextForBranch, handOut };
