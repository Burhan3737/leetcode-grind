"""What riders pay, in cents. The rules are in README.md."""
import math
from collections import defaultdict

TRIP_START = 100
PER_MINUTE = {'classic': 15, 'electric': 25}
CHANGE_SECONDS = 300
DAY_MAX = 1500
DAY_SECONDS = 86400


def round_half_up(value):
    return math.floor(value + 0.5)


def ride_price(ride):
    """The price of a trip with only this ride."""
    return trip_price([ride])


def trip_price(rides):
    """Adds up seconds x cents per minute, which are whole numbers, and divides and rounds once at the end."""
    time = sum((ride['end'] - ride['start']) * PER_MINUTE[ride['bike']] for ride in rides)
    return TRIP_START + round_half_up(time / 60)


def split_trips(rides):
    """The rides of one rider, sorted by start, as a list of trips. A trip is a list of rides."""
    trips = []
    last = None
    for ride in rides:
        if last and ride['start'] - last['end'] <= CHANGE_SECONDS:
            trips[-1].append(ride)
        else:
            trips.append([ride])
        last = ride
    return trips


def trip_prices(rides):
    """The price of every trip, from the rides of one rider, sorted by start."""
    return [trip_price(trip) for trip in split_trips(rides)]


def daily_bills(rides):
    """What every rider pays for every day: a list of { day, rider, cents }."""
    by_rider = defaultdict(list)
    for ride in sorted(rides, key=lambda r: r['start']):
        by_rider[ride['rider']].append(ride)

    totals = defaultdict(int)
    for rider, own in by_rider.items():
        for trip in split_trips(own):
            totals[trip[0]['start'] // DAY_SECONDS, rider] += trip_price(trip)
    return [{'day': day, 'rider': rider, 'cents': min(cents, DAY_MAX)} for (day, rider), cents in sorted(totals.items())]
