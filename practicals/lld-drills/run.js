// Runs the tests of an object-design drill against your own code.
//   node practicals/lld-drills/run.js seat-booking              in JavaScript
//   node practicals/lld-drills/run.js seat-booking --py         in Python
//   node practicals/lld-drills/run.js seat-booking --reset      start over (your old code is kept as work.bak-<time>)
// The first run copies starter/ to work/. Only change files in work/.
const { main } = require('../_lib/runner');

const DRILL = { languages: ['js', 'py'], parts: { 1: ['drill'] } };
const EXERCISES = {
  'seat-booking': DRILL,
  logger: DRILL,
  'room-dates': DRILL,
  'lost-update': DRILL,
  'bounded-queue': DRILL,
};

if (require.main === module) main(__dirname, EXERCISES);
module.exports = { EXERCISES };
