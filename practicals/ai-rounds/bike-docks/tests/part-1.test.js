const { it } = require('node:test');
const { load, same, ride } = require('./setup');

const { ridePrice } = load('pricing.js');
const prices = (bike, seconds) => seconds.map((s) => ridePrice(ride(1000, s, bike)));

it('a classic ride is priced by the second', () => {
  same(prices('classic', [4, 20, 40, 80]), [101, 105, 110, 120], 'prices of classic rides of 4, 20, 40 and 80 seconds');
});

it('an electric ride is priced by the second', () => {
  same(prices('electric', [12, 24, 48, 612]), [105, 110, 120, 355], 'prices of electric rides of 12, 24, 48 and 612 seconds');
});

it('exactly half a cent goes up', () => {
  same(prices('classic', [89, 90, 91]), [122, 123, 123], 'prices of classic rides of 89, 90 and 91 seconds (22.25, 22.5 and 22.75 cents for the time)');
  same(prices('electric', [29, 30, 31]), [112, 113, 113], 'prices of electric rides of 29, 30 and 31 seconds (12.08, 12.5 and 12.92 cents for the time)');
});

it('whole minutes cost the price per minute', () => {
  same(prices('classic', [60, 600]), [115, 250], 'prices of classic rides of 1 and 10 minutes');
  same(prices('electric', [60, 600]), [125, 350], 'prices of electric rides of 1 and 10 minutes');
});

it('a ride of 0 seconds costs the start price', () => {
  same(prices('classic', [0]), [100], 'price of a classic ride of 0 seconds');
});
