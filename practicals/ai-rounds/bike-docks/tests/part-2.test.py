import copy
import unittest

import pricing
from setup import ride
from test_tools import same


class Part2(unittest.TestCase):
    def test_one(self):
        """one ride is one trip"""
        same(pricing.trip_prices([ride(1000, 600)]), [250], 'one classic ride of 10 minutes')
        same(pricing.trip_prices([ride(1000, 90)]), [123], 'one classic ride of 90 seconds (22.5 cents for the time)')

    def test_change(self):
        """a new bike within 300 seconds belongs to the same trip"""
        def after(gap):
            return pricing.trip_prices([ride(1000, 600), ride(1600 + gap, 1200, 'electric')])
        same(after(0), [750], '10 minutes classic, then at once 20 minutes electric')
        same(after(300), [750], '10 minutes classic, then 300 seconds later 20 minutes electric')
        same(after(301), [250, 600], '10 minutes classic, then 301 seconds later 20 minutes electric')

    def test_chain(self):
        """the 300 seconds start again after every ride"""
        same(pricing.trip_prices([ride(0, 600), ride(900, 600), ride(1800, 600), ride(2701, 600)]), [550, 250],
             'four classic rides of 10 minutes, with 300, 300 and 301 seconds between them')

    def test_rounded_once(self):
        """the price of a trip with more rides is rounded once"""
        same(pricing.trip_prices([ride(0, 90), ride(100, 90)]), [145], 'one trip: two classic rides of 90 seconds (22.5 + 22.5 cents for the time)')
        same(pricing.trip_prices([ride(0, 30), ride(100, 30, 'electric')]), [120], 'one trip: 30 seconds classic and 30 seconds electric (7.5 + 12.5 cents for the time)')
        same(pricing.trip_prices([ride(0, 1), ride(10, 1)]), [101], 'one trip: two classic rides of 1 second (0.25 + 0.25 cents for the time)')

    def test_each_rounded(self):
        """every trip is rounded on its own"""
        same(pricing.trip_prices([ride(0, 90), ride(1000, 90), ride(2000, 89)]), [123, 123, 122], 'three trips: classic rides of 90, 90 and 89 seconds (22.5, 22.5 and 22.25 cents for the time)')

    def test_none(self):
        """no rides give no trips"""
        same(pricing.trip_prices([]), [], 'an empty list of rides')

    def test_unchanged(self):
        """asking for trip prices leaves the list as it was"""
        rides = [ride(0, 600), ride(700, 600, 'electric'), ride(5000, 600)]
        before = copy.deepcopy(rides)
        pricing.trip_prices(rides)
        same(rides, before, 'the list of rides after trip_prices')
