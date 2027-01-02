"""The tests of this project. Run: python pricing.test.py"""
import json
import os
import unittest

from pricing import ride_price

with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sample.json'), encoding='utf-8') as file:
    RIDES = json.load(file)


class Sample(unittest.TestCase):
    def test_long_rides(self):
        """gives the prices of the long sample rides"""
        self.assertEqual(ride_price(RIDES[0]), 250)
        self.assertEqual(ride_price(RIDES[3]), 600)


if __name__ == '__main__':
    unittest.main()
