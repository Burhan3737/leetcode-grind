"""The tests of this project. Run: python holds.test.py"""
import json
import os
import unittest

from holds import active_holds

with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sample.json'), encoding='utf-8') as file:
    HOLDS = json.load(file)['holds']


class Sample(unittest.TestCase):
    def test_active(self):
        """finds the active holds of the sample"""
        self.assertEqual([hold['id'] for hold in active_holds(HOLDS, 'River Maps', 11)], [4, 7, 8])
        self.assertEqual(active_holds(HOLDS, 'Night Trains', 11), [])


if __name__ == '__main__':
    unittest.main()
