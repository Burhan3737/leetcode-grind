"""What riders pay, in cents. The rules are in README.md."""
import math

TRIP_START = 100
PER_MINUTE = {'classic': 15, 'electric': 25}


def round_half_up(value):
    return math.floor(value + 0.5)


def ride_price(ride):
    """The price of a trip with only this ride."""
    minutes = round_half_up((ride['end'] - ride['start']) / 60)
    return TRIP_START + minutes * PER_MINUTE[ride['bike']]


def trip_prices(rides):
    """The price of every trip, from the rides of one rider, sorted by start."""
    raise NotImplementedError('trip_prices is not written yet')


def daily_bills(rides):
    """What every rider pays for every day: a list of { day, rider, cents }."""
    raise NotImplementedError('daily_bills is not written yet')
