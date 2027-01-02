import copy
import unittest

import holds as code
from setup import hold, id_of
from test_tools import same


def first(holds, today, book='River Maps'):
    return id_of(code.next_in_line(holds, book, today))


class Part2(unittest.TestCase):
    def test_earliest(self):
        """the first in line is the one with the earliest day"""
        holds = [hold(1, 7, 30), hold(2, 10, 30), hold(3, 2, 30, 'South')]
        same(first(holds, 10), 3, 'holds 1, 2 and 3 were placed on days 7, 10 and 2: first in line on day 10')
        same(code.next_in_line(holds, 'River Maps', 10), holds[2], 'next_in_line gives the whole hold')

    def test_same_day(self):
        """on the same day the lower id is first"""
        same(first([hold(10, 4, 30), hold(9, 4, 30), hold(11, 4, 30)], 5), 9, 'holds 10, 9 and 11 were placed on day 4: first in line')

    def test_active(self):
        """the first in line has an active hold for this book"""
        holds = [hold(1, 1, 5), hold(2, 2, 6), hold(3, 3, 30), hold(4, 1, 30, 'North', 'Night Trains')]
        same(first(holds, 6), 2, 'hold 1 is for days 1-5, hold 2 for days 2-6: first in line on day 6')
        same(first(holds, 7), 3, 'the same holds: first in line on day 7')

    def test_nobody(self):
        """nobody in line gives nothing"""
        same(first([], 1), None, 'no holds at all')
        same(first([hold(1, 3, 5)], 2), None, 'a hold for days 3-5, on day 2')
        same(first([hold(1, 3, 5)], 6), None, 'a hold for days 3-5, on day 6')

    def test_place(self):
        """a place in line counts the active holds for the same book"""
        holds = [hold(8, 4, 30), hold(5, 4, 30, 'South'), hold(2, 9, 30), hold(3, 1, 6), hold(1, 1, 30, 'North', 'Night Trains')]

        def places(today):
            return [code.place_in_line(holds, id, today) for id in (8, 5, 2, 3, 1)]
        same(places(9), [2, 1, 3, None, 1], 'places of holds 8, 5, 2, 3 and 1 on day 9')
        same(places(6), [3, 2, None, 1, 1], 'places of holds 8, 5, 2, 3 and 1 on day 6')

    def test_no_place(self):
        """a hold that is not active has no place in line"""
        holds = [hold(1, 3, 5), hold(2, 1, 30)]
        same([code.place_in_line(holds, 1, day) for day in (2, 3, 5, 6)], [None, 2, 2, None], 'place of a hold for days 3-5, on days 2, 3, 5 and 6')
        same(code.place_in_line(holds, 77, 4), None, 'place of an id that does not exist')

    def test_unchanged(self):
        """asking for the line leaves the list as it was"""
        holds = [hold(3, 9, 30), hold(2, 4, 5), hold(1, 7, 30)]
        before = copy.deepcopy(holds)
        code.next_in_line(holds, 'River Maps', 10)
        code.place_in_line(holds, 3, 10)
        same(holds, before, 'the list of holds after next_in_line and place_in_line')
