const { it } = require('node:test');
const { code, same, hold, idOf } = require('./setup');

const first = (holds, today, book = 'River Maps') => idOf(code.nextInLine(holds, book, today));

it('the first in line is the one with the earliest day', () => {
  const holds = [hold(1, 7, 30), hold(2, 10, 30), hold(3, 2, 30, 'South')];
  same(first(holds, 10), 3, 'holds 1, 2 and 3 were placed on days 7, 10 and 2: first in line on day 10');
  same(code.nextInLine(holds, 'River Maps', 10), holds[2], 'nextInLine gives the whole hold');
});

it('on the same day the lower id is first', () => {
  same(first([hold(10, 4, 30), hold(9, 4, 30), hold(11, 4, 30)], 5), 9, 'holds 10, 9 and 11 were placed on day 4: first in line');
});

it('the first in line has an active hold for this book', () => {
  const holds = [hold(1, 1, 5), hold(2, 2, 6), hold(3, 3, 30), hold(4, 1, 30, 'North', 'Night Trains')];
  same(first(holds, 6), 2, 'hold 1 is for days 1-5, hold 2 for days 2-6: first in line on day 6');
  same(first(holds, 7), 3, 'the same holds: first in line on day 7');
});

it('nobody in line gives nothing', () => {
  same(first([], 1), null, 'no holds at all');
  same(first([hold(1, 3, 5)], 2), null, 'a hold for days 3-5, on day 2');
  same(first([hold(1, 3, 5)], 6), null, 'a hold for days 3-5, on day 6');
});

it('a place in line counts the active holds for the same book', () => {
  const holds = [hold(8, 4, 30), hold(5, 4, 30, 'South'), hold(2, 9, 30), hold(3, 1, 6), hold(1, 1, 30, 'North', 'Night Trains')];
  const places = (today) => [8, 5, 2, 3, 1].map((id) => code.placeInLine(holds, id, today));
  same(places(9), [2, 1, 3, null, 1], 'places of holds 8, 5, 2, 3 and 1 on day 9');
  same(places(6), [3, 2, null, 1, 1], 'places of holds 8, 5, 2, 3 and 1 on day 6');
});

it('a hold that is not active has no place in line', () => {
  const holds = [hold(1, 3, 5), hold(2, 1, 30)];
  same([2, 3, 5, 6].map((day) => code.placeInLine(holds, 1, day)), [null, 2, 2, null], 'place of a hold for days 3-5, on days 2, 3, 5 and 6');
  same(code.placeInLine(holds, 77, 4), null, 'place of an id that does not exist');
});

it('asking for the line leaves the list as it was', () => {
  const holds = [hold(3, 9, 30), hold(2, 4, 5), hold(1, 7, 30)];
  const before = structuredClone(holds);
  code.nextInLine(holds, 'River Maps', 10);
  code.placeInLine(holds, 3, 10);
  same(holds, before, 'the list of holds after nextInLine and placeInLine');
});
