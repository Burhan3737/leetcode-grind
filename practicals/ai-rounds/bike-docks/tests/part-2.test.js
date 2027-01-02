const { it } = require('node:test');
const { load, same, ride } = require('./setup');

const { tripPrices } = load('pricing.js');

it('one ride is one trip', () => {
  same(tripPrices([ride(1000, 600)]), [250], 'one classic ride of 10 minutes');
  same(tripPrices([ride(1000, 90)]), [123], 'one classic ride of 90 seconds (22.5 cents for the time)');
});

it('a new bike within 300 seconds belongs to the same trip', () => {
  const after = (gap) => tripPrices([ride(1000, 600), ride(1600 + gap, 1200, 'electric')]);
  same(after(0), [750], '10 minutes classic, then at once 20 minutes electric');
  same(after(300), [750], '10 minutes classic, then 300 seconds later 20 minutes electric');
  same(after(301), [250, 600], '10 minutes classic, then 301 seconds later 20 minutes electric');
});

it('the 300 seconds start again after every ride', () => {
  same(tripPrices([ride(0, 600), ride(900, 600), ride(1800, 600), ride(2701, 600)]), [550, 250],
    'four classic rides of 10 minutes, with 300, 300 and 301 seconds between them');
});

it('the price of a trip with more rides is rounded once', () => {
  same(tripPrices([ride(0, 90), ride(100, 90)]), [145], 'one trip: two classic rides of 90 seconds (22.5 + 22.5 cents for the time)');
  same(tripPrices([ride(0, 30), ride(100, 30, 'electric')]), [120], 'one trip: 30 seconds classic and 30 seconds electric (7.5 + 12.5 cents for the time)');
  same(tripPrices([ride(0, 1), ride(10, 1)]), [101], 'one trip: two classic rides of 1 second (0.25 + 0.25 cents for the time)');
});

it('every trip is rounded on its own', () => {
  same(tripPrices([ride(0, 90), ride(1000, 90), ride(2000, 89)]), [123, 123, 122], 'three trips: classic rides of 90, 90 and 89 seconds (22.5, 22.5 and 22.25 cents for the time)');
});

it('no rides give no trips', () => {
  same(tripPrices([]), [], 'an empty list of rides');
});

it('asking for trip prices leaves the list as it was', () => {
  const rides = [ride(0, 600), ride(700, 600, 'electric'), ride(5000, 600)];
  const before = structuredClone(rides);
  tripPrices(rides);
  same(rides, before, 'the list of rides after tripPrices');
});
