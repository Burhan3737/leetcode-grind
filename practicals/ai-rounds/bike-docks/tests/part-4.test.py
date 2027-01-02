import copy
import unittest

import stations
from setup import HOUR, ride
from test_tools import same


def trip(start, seconds, from_, to):
    return ride(start, seconds, 'classic', f'Rider {start}', from_, to)


def top(hour, station, count):
    return {'hour': hour, 'station': station, 'count': count}


class Part4(unittest.TestCase):
    def test_both_ends(self):
        """a ride counts where it starts and where it ends"""
        same(stations.busiest_stations([trip(100, 60, 'Park', 'Market'), trip(200, 60, 'Market', 'Canal')]), [top(0, 'Market', 2)], 'rides from Park to Market and from Market to Canal in hour 0')
        same(stations.busiest_stations([trip(100, 60, 'Park', 'Park')]), [top(0, 'Park', 2)], 'one ride from Park to Park in hour 0')

    def test_two_hours(self):
        """a ride can count in two hours"""
        same(stations.busiest_stations([trip(HOUR - 60, 120, 'Park', 'Canal')]), [top(0, 'Park', 1), top(1, 'Canal', 1)], 'a ride from Park in hour 0 to Canal in hour 1')

    def test_first_second(self):
        """an hour starts at its first second"""
        same(stations.busiest_stations([trip(HOUR - 1, 1, 'Park', 'Canal')]), [top(0, 'Park', 1), top(1, 'Canal', 1)], 'a ride from Park at 3,599 to Canal at 3,600')

    def test_tie(self):
        """a tie goes to the first name in the alphabet"""
        same(stations.busiest_stations([trip(0, 60, 'Park', 'Museum'), trip(100, 60, 'Market', 'Park'), trip(200, 60, 'Museum', 'Market')]), [top(0, 'Market', 2)],
             'Park, Museum and Market have 2 each in hour 0')

    def test_hours(self):
        """hours are sorted as numbers, and hours without rides are left out"""
        rides = [trip(100 * HOUR, 60, 'Park', 'Park'), trip(9 * HOUR, 60, 'Canal', 'Canal'), trip(24 * HOUR, 60, 'Museum', 'Museum')]
        same(stations.busiest_stations(rides), [top(9, 'Canal', 2), top(24, 'Museum', 2), top(100, 'Park', 2)], 'rides in hours 100, 9 and 24')
        same(stations.busiest_stations([]), [], 'an empty list of rides')

    def test_unchanged(self):
        """asking for the busiest stations leaves the list as it was"""
        rides = [trip(5000, 60, 'Park', 'Canal'), trip(100, 60, 'Museum', 'Park')]
        before = copy.deepcopy(rides)
        stations.busiest_stations(rides)
        same(rides, before, 'the list of rides after busiest_stations')
