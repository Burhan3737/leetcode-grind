"""Prints the price of every sample ride. Run: python report.py"""
import json
import os

from pricing import ride_price

with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sample.json'), encoding='utf-8') as file:
    rides = json.load(file)

for ride in rides:
    seconds = ride['end'] - ride['start']
    print(f"#{ride['id']} {ride['rider']}, {ride['bike']}, {ride['from']} to {ride['to']}, {seconds} seconds: {ride_price(ride)} cents")
