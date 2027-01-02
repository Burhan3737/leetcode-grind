import unittest

from holds import active_holds, is_active
from setup import hold
from test_tools import same


def ids(holds, book, today):
    return [h['id'] for h in active_holds(holds, book, today)]


class Part1(unittest.TestCase):
    def test_last_day(self):
        """a hold counts on its last day"""
        same(ids([hold(1, 3, 8), hold(2, 5, 12)], 'River Maps', 8), [1, 2], 'holds 3-8 and 5-12: active on day 8')
        same(is_active(hold(1, 3, 8), 8), True, 'a hold from day 3 to 8 on day 8')

    def test_one_day(self):
        """a hold for one day counts on that day"""
        same([is_active(hold(1, 5, 5), day) for day in (4, 5, 6)], [False, True, False], 'a hold from day 5 to 5, on days 4, 5 and 6')

    def test_after(self):
        """a hold does not count after its last day"""
        same(ids([hold(1, 3, 8), hold(2, 5, 12)], 'River Maps', 9), [2], 'holds 3-8 and 5-12: active on day 9')

    def test_from(self):
        """a hold counts from the day on which it was placed"""
        same([is_active(hold(1, 3, 8), day) for day in (2, 3, 4)], [False, True, True], 'a hold from day 3 to 8, on days 2, 3 and 4')

    def test_desk_list(self):
        """the desk list has one book, in the order of the list"""
        holds = [hold(9, 4, 20), hold(2, 1, 20, 'South', 'Night Trains'), hold(3, 2, 20, 'South')]
        same(ids(holds, 'River Maps', 5), [9, 3], 'active holds for River Maps')
        same(ids(holds, 'Salt and Stone', 5), [], 'active holds for a book without holds')
