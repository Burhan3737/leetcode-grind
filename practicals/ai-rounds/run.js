// Runs the tests of an AI-round exercise against your own copy of its code.
//   node practicals/ai-rounds/run.js lost-and-found              all tickets
//   node practicals/ai-rounds/run.js lost-and-found 1            ticket 1 only
//   node practicals/ai-rounds/run.js library-holds 2 --py        parts 1 and 2, in Python
//   node practicals/ai-rounds/run.js lost-and-found --reset      start over (your old code is kept as work.bak-<time>)
// The first run copies starter/ to work/. Only change files in work/.
const { main } = require('../_lib/runner');

// contract: what already works and has to keep working, so it runs with every ticket
const TICKETS = { 1: ['contract', 'ticket-1'], 2: ['contract', 'ticket-2'], 3: ['contract', 'ticket-3'] };
// every part builds on the parts before it, so their tests run again
const PARTS = { 1: ['part-1'], 2: ['part-1', 'part-2'], 3: ['part-1', 'part-2', 'part-3'], 4: ['part-1', 'part-2', 'part-3', 'part-4'] };

const EXERCISES = {
  'lost-and-found': { languages: ['js'], parts: TICKETS },
  'plant-reminders': { languages: ['js'], parts: TICKETS },
  'library-holds': { languages: ['js', 'py'], parts: PARTS },
  'bike-docks': { languages: ['js', 'py'], parts: PARTS },
};

if (require.main === module) main(__dirname, EXERCISES);
module.exports = { EXERCISES };
