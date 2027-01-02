const { it } = require('node:test');
const { code, same, hold } = require('./setup');

const ids = (holds, book, today) => code.activeHolds(holds, book, today).map((h) => h.id);

it('a hold counts on its last day', () => {
  same(ids([hold(1, 3, 8), hold(2, 5, 12)], 'River Maps', 8), [1, 2], 'holds 3-8 and 5-12: active on day 8');
  same(code.isActive(hold(1, 3, 8), 8), true, 'a hold from day 3 to 8 on day 8');
});

it('a hold for one day counts on that day', () => {
  same([4, 5, 6].map((day) => code.isActive(hold(1, 5, 5), day)), [false, true, false], 'a hold from day 5 to 5, on days 4, 5 and 6');
});

it('a hold does not count after its last day', () => {
  same(ids([hold(1, 3, 8), hold(2, 5, 12)], 'River Maps', 9), [2], 'holds 3-8 and 5-12: active on day 9');
});

it('a hold counts from the day on which it was placed', () => {
  same([2, 3, 4].map((day) => code.isActive(hold(1, 3, 8), day)), [false, true, true], 'a hold from day 3 to 8, on days 2, 3 and 4');
});

it('the desk list has one book, in the order of the list', () => {
  const holds = [hold(9, 4, 20), hold(2, 1, 20, 'South', 'Night Trains'), hold(3, 2, 20, 'South')];
  same(ids(holds, 'River Maps', 5), [9, 3], 'active holds for River Maps');
  same(ids(holds, 'Salt and Stone', 5), [], 'active holds for a book without holds');
});
