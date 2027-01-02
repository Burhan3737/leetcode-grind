// Prints the active holds of the sample day. Run: node desk.js
const { activeHolds } = require('./holds');
const { today, holds } = require('./sample.json');

console.log(`Day ${today}`);
for (const book of [...new Set(holds.map((hold) => hold.book))].sort()) {
  console.log(`\n${book}`);
  for (const hold of activeHolds(holds, book, today)) {
    console.log(`  #${hold.id} ${hold.member}, ${hold.branch}, day ${hold.placed} to ${hold.until}`);
  }
}
