# Part 4: the busiest station

Suggested time: 15 minutes.

Write one function in `stations.js` or `stations.py`:

- `busiestStations(rides)`, in Python `busiest_stations(rides)`: a list with the busiest station of every hour, such as `{ "hour": 8, "station": "Canal", "count": 3 }`.

Rules:

- Hours are numbered from the start of day 0: hour 0 has the seconds 0 to 3,599, hour 1 starts at 3,600, and hour 24 is the first hour of day 1.
- A ride counts once at `from`, in the hour of its `start`, and once at `to`, in the hour of its `end`. When both are the same station in the same hour, that station gets 2.
- The busiest station of an hour has the highest count. In a tie, the first name in alphabetical order wins.
- Sort the list by `hour`. Leave out hours in which no ride starts or ends.
- `rides` has the rides of many riders, in any order.
