import copy
import json
import time
import unittest

import holds as code
from setup import back, hold, id_of
from test_tools import same


class Part4(unittest.TestCase):
    def test_each_copy(self):
        """every copy goes to the next in line, and a hold gets one copy"""
        holds = [hold(1, 3, 30), hold(2, 1, 30), hold(3, 1, 30, 'North', 'Night Trains')]
        same(code.hand_out(holds, [back(4), back(4), back(5), back(6, 'North', 'Night Trains')]), [2, 1, None, 3],
             'hold 1 from day 3 and hold 2 from day 1. Three copies come back at North on days 4, 4 and 5, then one of another book')
        same(code.hand_out(holds, []), [], 'no returned copies')
        same(code.hand_out([], [back(1), back(2)]), [None, None], 'two copies and no holds')

    def test_other_branch(self):
        """handing out follows the rule for the other branch"""
        holds = [hold(1, 1, 5, 'South'), hold(2, 2, 6, 'South'), hold(3, 3, 30, 'South')]
        same(code.hand_out(holds, [back(5), back(6), back(6)]), [2, 3, None],
             'South holds for days 1-5, 2-6 and 3-30. Copies come back at North on days 5, 6 and 6')

    def test_own_branch_later(self):
        """a hold that is too late for a sent copy can still get one at its own branch"""
        holds = [hold(1, 1, 5, 'South'), hold(2, 2, 30, 'South')]
        same(code.hand_out(holds, [back(5, 'North'), back(5, 'South'), back(5, 'South')]), [2, 1, None],
             'South holds for days 1-5 and 2-30. On day 5 copies come back at North, South and South')

    def test_not_before(self):
        """a hold gets no copy before it was placed"""
        same(code.hand_out([hold(1, 5, 9), hold(2, 7, 9)], [back(4), back(5), back(6), back(7)]), [None, 1, None, 2],
             'holds for days 5-9 and 7-9. Copies come back on days 4, 5, 6 and 7')

    def test_one_by_one(self):
        """handing out gives the same answers as asking for one copy at a time"""
        seed = 7

        def random(limit):
            nonlocal seed
            seed = (seed * 16807) % 2147483647
            return seed % limit

        def branch():
            return ['North', 'South'][random(2)]

        def book():
            return ['River Maps', 'Night Trains'][random(2)]

        for _ in range(300):
            holds = []
            for i in range(7):
                placed = random(8)
                holds.append(hold((i * 3) % 7 + 1, placed, placed + random(5), branch(), book()))
            returns = sorted((back(random(12), branch(), book()) for _ in range(8)), key=lambda r: r['day'])
            left, one_by_one = holds, []
            for returned in returns:
                id = id_of(code.next_for_branch(left, returned['book'], returned['branch'], returned['day']))
                left = [h for h in left if h['id'] != id]
                one_by_one.append(id)
            lines = '\n  '.join(json.dumps(x) for x in [*holds, *returns])
            same(code.hand_out(holds, returns), one_by_one, f'hand_out, compared with your next_for_branch, for\n  {lines}')

    def test_unchanged(self):
        """handing out leaves both lists as they were"""
        holds = [hold(3, 9, 30, 'South'), hold(2, 4, 5), hold(1, 7, 30)]
        returns = [back(5), back(10), back(10)]
        before = copy.deepcopy([holds, returns])
        code.hand_out(holds, returns)
        same([holds, returns], before, 'holds and returns after hand_out')

    def test_large(self):
        """100,000 holds and 100,000 copies"""
        n = 50000
        holds, returns, expected = [], [], []
        # River Maps: 100 new holds a day, one copy for each of them
        for i in range(n):
            day = i // 100
            holds.append(hold((499 - day) * 100 + i % 100 + 1, day, 2000, 'North' if i % 2 else 'South'))
            returns.append(back(1000, 'North' if i % 2 else 'South'))
            expected.append(holds[i]['id'])
        # Night Trains: the first half is over before the first copy comes back
        for i in range(n):
            over = i < n // 2
            holds.append(hold(n + i + 1, i, i + 5 if over else 200000, 'North', 'Night Trains'))
            returns.append(back(100000, 'North', 'Night Trains'))
            expected.append(n + n // 2 + i + 1 if over else None)
        mixed = [holds[i * 7919 % len(holds)] for i in range(len(holds))]

        counted = counting(400 * len(holds))
        timed, check_time = timing(20)
        same(code.hand_out([counted(h) for h in mixed], [timed(r) for r in returns]), expected, 'hand_out for 100,000 holds and 100,000 copies')
        check_time()


def counting(limit):
    """A dict that counts how often its values are read. That does not depend on how busy the computer is."""
    reads = 0

    class Counted(dict):
        def __getitem__(self, key):
            nonlocal reads
            reads += 1
            if reads > limit:
                raise AssertionError(f'reads of a value of a hold\n  expected: at most {limit}\n  got: more than {limit}')
            return dict.__getitem__(self, key)

        def get(self, key, default=None):
            return self[key] if key in self else default
    return Counted


def timing(limit):
    """For code that copies the holds first, so that its reads are not counted. Only the time of this program counts, not that of
    other programs on the computer."""
    start = time.process_time()

    def check():
        if time.process_time() - start > limit:
            raise AssertionError(f'seconds of computing\n  expected: at most {limit}\n  got: more than {limit}')

    class Timed(dict):
        def __getitem__(self, key):
            check()
            return dict.__getitem__(self, key)
    return Timed, check
