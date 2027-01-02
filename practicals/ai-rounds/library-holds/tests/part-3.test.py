import copy
import unittest

import holds as code
from setup import hold, id_of
from test_tools import same


def following(holds, branch, today, book='River Maps'):
    return id_of(code.next_for_branch(holds, book, branch, today))


class Part3(unittest.TestCase):
    def test_own_branch(self):
        """a copy goes to the first in line at the branch where it came back"""
        holds = [hold(1, 2, 30, 'South'), hold(2, 6, 30, 'North'), hold(3, 5, 30, 'North'), hold(4, 1, 30, 'North', 'Night Trains')]
        same(following(holds, 'North', 8), 3, 'North: hold 2 (from day 6) and hold 3 (from day 5). A copy comes back at North on day 8')
        same(following(holds, 'South', 8), 1, 'the same holds, and a copy comes back at South')
        same(following([hold(1, 2, 8, 'North')], 'North', 8), 1, 'a North hold for days 2-8. A copy comes back at North on day 8')

    def test_other_branch(self):
        """a copy goes to the other branch when nobody waits at this one"""
        holds = [hold(1, 2, 7, 'North'), hold(2, 9, 30, 'North'), hold(3, 5, 30, 'South'), hold(4, 4, 30, 'South')]
        same(following(holds, 'North', 8), 4, 'North has holds for days 2-7 and 9-30, South from day 5 and day 4. A copy comes back at North on day 8')
        same(following([hold(5, 1, 30, 'North')], 'South', 8), 5, 'only a North hold, and a copy comes back at South')

    def test_in_time(self):
        """a copy that is sent to the other branch has to arrive in time"""
        holds = [hold(1, 2, 8, 'South'), hold(2, 3, 9, 'South')]
        same(following(holds, 'North', 7), 1, 'South holds for days 2-8 and 3-9. A copy comes back at North on day 7')
        same(following(holds, 'North', 8), 2, 'the same holds, and a copy comes back at North on day 8')
        same(following(holds, 'North', 9), None, 'the same holds, and a copy comes back at North on day 9')
        same(following(holds, 'South', 9), 2, 'the same holds, and a copy comes back at South on day 9')

    def test_tomorrow(self):
        """a hold that starts tomorrow does not get a copy today"""
        same(following([hold(1, 9, 30, 'South')], 'North', 8), None, 'a South hold for days 9-30. A copy comes back at North on day 8')
        same(following([hold(1, 9, 30, 'South')], 'South', 8), None, 'the same hold, and a copy comes back at South on day 8')

    def test_unchanged(self):
        """asking for a branch leaves the list as it was"""
        holds = [hold(3, 9, 30, 'South'), hold(2, 4, 5), hold(1, 7, 30, 'South')]
        before = copy.deepcopy(holds)
        following(holds, 'North', 10)
        same(holds, before, 'the list of holds after next_for_branch')
