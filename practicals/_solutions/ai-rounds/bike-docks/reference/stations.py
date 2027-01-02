"""How busy the stations are."""
from collections import Counter, defaultdict

HOUR_SECONDS = 3600


def busiest_stations(rides):
    """The busiest station of every hour: a list of { hour, station, count }."""
    hours = defaultdict(Counter)   # hour -> (station -> count)
    for ride in rides:
        hours[ride['start'] // HOUR_SECONDS][ride['from']] += 1
        hours[ride['end'] // HOUR_SECONDS][ride['to']] += 1
    result = []
    for hour, counts in sorted(hours.items()):
        station, count = min(counts.items(), key=lambda item: (-item[1], item[0]))
        result.append({'hour': hour, 'station': station, 'count': count})
    return result
