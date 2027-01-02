# Bike docks

A city rents out bikes. A rider takes a bike from the dock of one station and puts it back at the dock of any station. These functions work out what riders pay and which stations are busy.

```
node report.js              # the prices of the sample rides    (Python: python report.py)
node --test                 # the tests of this project         (Python: python pricing.test.py)
```

Node 22 or Python 3, no packages.

## Files

| File | What it does |
|---|---|
| `pricing.js`, `pricing.py` | Prices, trips and bills |
| `stations.js`, `stations.py` | How busy the stations are |
| `report.js`, `report.py` | Prints the prices of the sample rides |
| `sample.json` | Sample rides |
| `pricing.test.js`, `pricing.test.py` | Tests of this project. Add your own here |

The functions that are not written yet say so when you call them.

## Data

```json
{ "id": 1, "rider": "Lena", "bike": "classic", "from": "Canal", "to": "Museum", "start": 28800, "end": 29400 }
```

- `start` and `end` are times: whole seconds since midnight at the start of day 0. Day 1 starts at 86,400. There are no dates and no time zones. `end` is never before `start`.
- `bike` is `classic` or `electric`.
- A rider has one bike at a time, so the rides of one rider never overlap.

## Prices

All prices are in cents.

| What | Price |
|---|---|
| Start of a trip | 100 |
| Classic bike | 15 per minute |
| Electric bike | 25 per minute |
| One day, for one rider | at most 1500 |

**Time.** Every second counts: 20 seconds cost a third of a minute.

**Trips.** A rider can change bikes during a trip. When a ride starts 300 seconds or less after the rider's last ride ended, it belongs to the same trip. Otherwise it starts a new trip. A trip costs the start price once, plus the time of all its rides. The time between two rides is free.

**Rounding.** The price of a trip is a whole number of cents. It is rounded once, after the prices of all its rides have been added up. Half a cent or more goes up: 22.25 becomes 22, and 22.5 becomes 23.

**Days.** A whole trip belongs to the day on which its first ride started.

**Everywhere.** No function changes the rides that it gets.

Python: `round()` turns 22.5 into 22. `round_half_up` in `pricing.py` follows the rule above. In JavaScript, `Math.round` does.
