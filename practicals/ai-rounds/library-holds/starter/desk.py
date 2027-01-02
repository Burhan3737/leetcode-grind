"""Prints the active holds of the sample day. Run: python desk.py"""
import json
import os

from holds import active_holds

with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sample.json'), encoding='utf-8') as file:
    sample = json.load(file)

print(f"Day {sample['today']}")
for book in sorted({hold['book'] for hold in sample['holds']}):
    print(f'\n{book}')
    for hold in active_holds(sample['holds'], book, sample['today']):
        print(f"  #{hold['id']} {hold['member']}, {hold['branch']}, day {hold['placed']} to {hold['until']}")
