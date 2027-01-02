# Part 3: one bill a day

Suggested time: 15 minutes.

Write one function:

- `dailyBills(rides)`, in Python `daily_bills(rides)`: a list of bills, such as `{ "day": 0, "rider": "Lena", "cents": 750 }`.

Rules:

- `rides` has the rides of many riders, in any order.
- There is one bill for each rider and each day with a trip of that rider. The bill adds up the prices of the trips.
- One bill is never more than the highest price for one day. The README has the number, and says to which day a trip belongs.
- Sort the bills by `day`, then by `rider` in alphabetical order.
