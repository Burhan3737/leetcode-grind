const { it } = require('node:test');
const { code, same, hold, idOf } = require('./setup');

const next = (holds, branch, today, book = 'River Maps') => idOf(code.nextForBranch(holds, book, branch, today));

it('a copy goes to the first in line at the branch where it came back', () => {
  const holds = [hold(1, 2, 30, 'South'), hold(2, 6, 30, 'North'), hold(3, 5, 30, 'North'), hold(4, 1, 30, 'North', 'Night Trains')];
  same(next(holds, 'North', 8), 3, 'North: hold 2 (from day 6) and hold 3 (from day 5). A copy comes back at North on day 8');
  same(next(holds, 'South', 8), 1, 'the same holds, and a copy comes back at South');
  same(next([hold(1, 2, 8, 'North')], 'North', 8), 1, 'a North hold for days 2-8. A copy comes back at North on day 8');
});

it('a copy goes to the other branch when nobody waits at this one', () => {
  const holds = [hold(1, 2, 7, 'North'), hold(2, 9, 30, 'North'), hold(3, 5, 30, 'South'), hold(4, 4, 30, 'South')];
  same(next(holds, 'North', 8), 4, 'North has holds for days 2-7 and 9-30, South from day 5 and day 4. A copy comes back at North on day 8');
  same(next([hold(5, 1, 30, 'North')], 'South', 8), 5, 'only a North hold, and a copy comes back at South');
});

it('a copy that is sent to the other branch has to arrive in time', () => {
  const holds = [hold(1, 2, 8, 'South'), hold(2, 3, 9, 'South')];
  same(next(holds, 'North', 7), 1, 'South holds for days 2-8 and 3-9. A copy comes back at North on day 7');
  same(next(holds, 'North', 8), 2, 'the same holds, and a copy comes back at North on day 8');
  same(next(holds, 'North', 9), null, 'the same holds, and a copy comes back at North on day 9');
  same(next(holds, 'South', 9), 2, 'the same holds, and a copy comes back at South on day 9');
});

it('a hold that starts tomorrow does not get a copy today', () => {
  same(next([hold(1, 9, 30, 'South')], 'North', 8), null, 'a South hold for days 9-30. A copy comes back at North on day 8');
  same(next([hold(1, 9, 30, 'South')], 'South', 8), null, 'the same hold, and a copy comes back at South on day 8');
});

it('asking for a branch leaves the list as it was', () => {
  const holds = [hold(3, 9, 30, 'South'), hold(2, 4, 5), hold(1, 7, 30, 'South')];
  const before = structuredClone(holds);
  next(holds, 'North', 10);
  same(holds, before, 'the list of holds after nextForBranch');
});
