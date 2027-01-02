// The tests of this project. Run: node --test
const { it } = require('node:test');
const assert = require('node:assert');
const { ridePrice } = require('./pricing');
const rides = require('./sample.json');

it('gives the prices of the long sample rides', () => {
  assert.strictEqual(ridePrice(rides[0]), 250);
  assert.strictEqual(ridePrice(rides[3]), 600);
});
