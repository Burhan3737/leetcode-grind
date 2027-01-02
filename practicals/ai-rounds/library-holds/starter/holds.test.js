// The tests of this project. Run: node --test
const { it } = require('node:test');
const assert = require('node:assert');
const { activeHolds } = require('./holds');
const { holds } = require('./sample.json');

it('finds the active holds of the sample', () => {
  assert.deepStrictEqual(activeHolds(holds, 'River Maps', 11).map((hold) => hold.id), [4, 7, 8]);
  assert.deepStrictEqual(activeHolds(holds, 'Night Trains', 11), []);
});
