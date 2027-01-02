const { it } = require('node:test');
const { code, same, hold, back, idOf } = require('./setup');

it('every copy goes to the next in line, and a hold gets one copy', () => {
  const holds = [hold(1, 3, 30), hold(2, 1, 30), hold(3, 1, 30, 'North', 'Night Trains')];
  same(code.handOut(holds, [back(4), back(4), back(5), back(6, 'North', 'Night Trains')]), [2, 1, null, 3],
    'hold 1 from day 3 and hold 2 from day 1. Three copies come back at North on days 4, 4 and 5, then one of another book');
  same(code.handOut(holds, []), [], 'no returned copies');
  same(code.handOut([], [back(1), back(2)]), [null, null], 'two copies and no holds');
});

it('handing out follows the rule for the other branch', () => {
  const holds = [hold(1, 1, 5, 'South'), hold(2, 2, 6, 'South'), hold(3, 3, 30, 'South')];
  same(code.handOut(holds, [back(5), back(6), back(6)]), [2, 3, null], 'South holds for days 1-5, 2-6 and 3-30. Copies come back at North on days 5, 6 and 6');
});

it('a hold that is too late for a sent copy can still get one at its own branch', () => {
  const holds = [hold(1, 1, 5, 'South'), hold(2, 2, 30, 'South')];
  same(code.handOut(holds, [back(5, 'North'), back(5, 'South'), back(5, 'South')]), [2, 1, null],
    'South holds for days 1-5 and 2-30. On day 5 copies come back at North, South and South');
});

it('a hold gets no copy before it was placed', () => {
  same(code.handOut([hold(1, 5, 9), hold(2, 7, 9)], [back(4), back(5), back(6), back(7)]), [null, 1, null, 2],
    'holds for days 5-9 and 7-9. Copies come back on days 4, 5, 6 and 7');
});

it('handing out gives the same answers as asking for one copy at a time', () => {
  let seed = 7;
  const random = (limit) => { seed = (seed * 16807) % 2147483647; return seed % limit; };
  const branch = () => ['North', 'South'][random(2)];
  const book = () => ['River Maps', 'Night Trains'][random(2)];
  for (let round = 0; round < 300; round++) {
    const holds = Array.from({ length: 7 }, (_, i) => {
      const placed = random(8);
      return hold(((i * 3) % 7) + 1, placed, placed + random(5), branch(), book());
    });
    const returns = Array.from({ length: 8 }, () => back(random(12), branch(), book())).sort((a, b) => a.day - b.day);
    let left = holds;
    const oneByOne = returns.map((copy) => {
      const id = idOf(code.nextForBranch(left, copy.book, copy.branch, copy.day));
      left = left.filter((h) => h.id !== id);
      return id;
    });
    const lines = [...holds.map((h) => JSON.stringify(h)), ...returns.map((r) => JSON.stringify(r))].join('\n  ');
    same(code.handOut(holds, returns), oneByOne, `handOut, compared with your nextForBranch, for\n  ${lines}`);
  }
});

it('handing out leaves both lists as they were', () => {
  const holds = [hold(3, 9, 30, 'South'), hold(2, 4, 5), hold(1, 7, 30)];
  const returns = [back(5), back(10), back(10)];
  const before = structuredClone({ holds, returns });
  code.handOut(holds, returns);
  same({ holds, returns }, before, 'holds and returns after handOut');
});

// Every hold counts how often its values are read. That does not depend on how busy the computer is.
function counted(holds, limit) {
  let reads = 0;
  const read = (value) => {
    reads += 1;
    if (reads > limit) throw new Error(`reads of a value of a hold\n  expected: at most ${limit}\n  got: more than ${limit}`);
    return value;
  };
  return holds.map((h) => ({
    get id() { return read(h.id); },
    get member() { return read(h.member); },
    get book() { return read(h.book); },
    get branch() { return read(h.branch); },
    get placed() { return read(h.placed); },
    get until() { return read(h.until); },
  }));
}

// Processor time. Other programs do not count, but it still goes up when the computer runs slowly, so the limit is far above
// what a good solution needs. It is for code that copies the holds first: then the reads are not counted.
function stopwatch(limit) {
  const start = process.cpuUsage();
  return () => {
    const { user, system } = process.cpuUsage(start);
    if ((user + system) / 1e6 > limit) throw new Error(`seconds of computing\n  expected: at most ${limit}\n  got: more than ${limit}`);
  };
}

// Half of the holds are for each book. There are four times as many copies as holds.
function manyHolds(size) {
  const n = size / 2;
  const holds = [], returns = [], expected = [];
  // River Maps: 100 new holds a day, one copy for each of them
  for (let i = 0; i < n; i++) {
    const day = Math.floor(i / 100);
    holds.push(hold((n / 100 - 1 - day) * 100 + (i % 100) + 1, day, 2000, i % 2 ? 'North' : 'South'));
    returns.push(back(1000, i % 2 ? 'North' : 'South'));
    expected.push(holds[i].id);
  }
  // Night Trains: the first half is over before the first copy comes back, and there are more copies than holds
  for (let i = 0; i < n; i++) holds.push(hold(n + i + 1, i, i < n / 2 ? i + 5 : 200000, 'North', 'Night Trains'));
  for (let i = 0; i < 7 * n; i++) {
    returns.push(back(100000, i < n || i % 2 ? 'North' : 'South', 'Night Trains'));
    expected.push(i < n / 2 ? n + n / 2 + i + 1 : null);
  }
  return { holds: holds.map((_, i) => holds[(i * 7919) % size]), returns, expected };
}

it('100,000 holds and 400,000 copies', () => {
  const small = manyHolds(4000);
  same(code.handOut(counted(small.holds, 400 * 4000), small.returns), small.expected, 'handOut for 4,000 holds and 16,000 copies');

  const large = manyHolds(100000);
  const checkTime = stopwatch(100);
  let days = 0;
  const returns = large.returns.map((r) => ({
    get day() { if (++days % 100 === 0) checkTime(); return r.day; },   // so that slow code stops early
    book: r.book,
    branch: r.branch,
  }));
  same(code.handOut(large.holds, returns), large.expected, 'handOut for 100,000 holds and 400,000 copies');
  checkTime();
});
