// Runs the tests of an AI-round exercise against your own copy of its code.
//   node practicals/ai-rounds/run.js lost-and-found              all tickets
//   node practicals/ai-rounds/run.js lost-and-found 1            ticket 1 only
//   node practicals/ai-rounds/run.js lost-and-found --reset      start over (your old code is kept as work.bak-<time>)
// The first run copies starter/ to work/. Only change files in work/.
const { main } = require('../_lib/runner');

// contract: what already works and has to keep working, so it runs with every ticket
const TICKETS = { 1: ['contract', 'ticket-1'], 2: ['contract', 'ticket-2'], 3: ['contract', 'ticket-3'] };

const EXERCISES = {
  'lost-and-found': { languages: ['js'], parts: TICKETS },
  'plant-reminders': { languages: ['js'], parts: TICKETS },
};

if (require.main === module) main(__dirname, EXERCISES);
module.exports = { EXERCISES };
