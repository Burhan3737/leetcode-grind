import unittest

from pricing import ride_price
from setup import ride
from test_tools import same


def prices(bike, seconds):
    return [ride_price(ride(1000, s, bike)) for s in seconds]


class Part1(unittest.TestCase):
    def test_classic(self):
        """a classic ride is priced by the second"""
        same(prices('classic', [4, 20, 40, 80]), [101, 105, 110, 120], 'prices of classic rides of 4, 20, 40 and 80 seconds')

    def test_electric(self):
        """an electric ride is priced by the second"""
        same(prices('electric', [12, 24, 48, 612]), [105, 110, 120, 355], 'prices of electric rides of 12, 24, 48 and 612 seconds')

    def test_half(self):
        """exactly half a cent goes up"""
        same(prices('classic', [89, 90, 91]), [122, 123, 123], 'prices of classic rides of 89, 90 and 91 seconds (22.25, 22.5 and 22.75 cents for the time)')
        same(prices('electric', [29, 30, 31]), [112, 113, 113], 'prices of electric rides of 29, 30 and 31 seconds (12.08, 12.5 and 12.92 cents for the time)')

    def test_minutes(self):
        """whole minutes cost the price per minute"""
        same(prices('classic', [60, 600]), [115, 250], 'prices of classic rides of 1 and 10 minutes')
        same(prices('electric', [60, 600]), [125, 350], 'prices of electric rides of 1 and 10 minutes')

    def test_zero(self):
        """a ride of 0 seconds costs the start price"""
        same(prices('classic', [0]), [100], 'price of a classic ride of 0 seconds')
