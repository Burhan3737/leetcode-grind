const { it } = require('node:test');
const { load, same, ride, DAY } = require('./setup');

const { dailyBills } = load('pricing.js');
const bill = (day, rider, cents) => ({ day, rider, cents });

it('a bill adds up the trips of one day', () => {
  same(dailyBills([ride(1000, 600), ride(5000, 600, 'electric'), ride(DAY, 600)]), [bill(0, 'Lena', 600), bill(1, 'Lena', 250)],
    'day 0: 10 minutes classic and, much later, 10 minutes electric. Day 1, from its first second: 10 minutes classic');
  same(dailyBills([]), [], 'an empty list of rides');
});

it('a bill adds up prices that are already rounded', () => {
  same(dailyBills([ride(1000, 90), ride(5000, 90)]), [bill(0, 'Lena', 246)], 'two trips on day 0: classic rides of 90 seconds (123 cents each)');
  same(dailyBills([ride(1000, 29, 'electric'), ride(5000, 91), ride(9000, 89)]), [bill(0, 'Lena', 357)],
    'three trips on day 0: 29 seconds electric, 91 seconds classic and 89 seconds classic (112, 123 and 122 cents)');
});

it('a day costs at most 1500 cents', () => {
  const classic = (seconds) => dailyBills([ride(0, seconds)])[0].cents;
  same([5596, 5600, 5604].map(classic), [1499, 1500, 1500], 'bills for one classic ride of 5,596, 5,600 and 5,604 seconds');
  same(dailyBills([ride(0, 3600), ride(10000, 3600), ride(DAY + 5, 3600)]), [bill(0, 'Lena', 1500), bill(1, 'Lena', 1000)],
    'two trips of 1000 cents on day 0, and one on day 1');
});

it('a trip over midnight belongs to the day on which it started', () => {
  same(dailyBills([ride(DAY - 300, 600)]), [bill(0, 'Lena', 250)], 'a classic ride from 300 seconds before midnight to 300 seconds after it');
  same(dailyBills([ride(DAY - 700, 600), ride(DAY + 100, 600)]), [bill(0, 'Lena', 400)],
    'a classic ride that ends 100 seconds before midnight, and another one that starts 100 seconds after midnight');
});

it('the trips of different riders stay apart, in any order of the list', () => {
  const rides = [ride(1700, 600, 'classic', 'Omar'), ride(1650, 600, 'classic', 'Lena'), ride(1000, 600, 'electric', 'Omar'), ride(1000, 600, 'classic', 'Lena')];
  same(dailyBills(rides), [bill(0, 'Lena', 400), bill(0, 'Omar', 500)],
    'Lena: 10 + 10 minutes classic, 50 seconds apart. Omar: 10 minutes electric + 10 minutes classic, 100 seconds apart');
});

it('bills are sorted by day, then by rider', () => {
  const rides = [ride(10 * DAY, 60, 'classic', 'Adam'), ride(9 * DAY, 60, 'classic', 'Priya'), ride(9 * DAY + 50, 60, 'classic', 'Omar'), ride(2 * DAY, 60, 'classic', 'Yara')];
  same(dailyBills(rides), [bill(2, 'Yara', 115), bill(9, 'Omar', 115), bill(9, 'Priya', 115), bill(10, 'Adam', 115)],
    'one ride of a minute for Adam (day 10), Priya and Omar (day 9) and Yara (day 2)');
});

it('making bills leaves the list as it was', () => {
  const rides = [ride(5000, 600), ride(1000, 600), ride(1000, 30, 'electric', 'Omar')];
  const before = structuredClone(rides);
  dailyBills(rides);
  same(rides, before, 'the list of rides after dailyBills');
});
