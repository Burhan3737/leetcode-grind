# Bike docks: what was wrong, and the later parts

Read this after you have finished, or given up on, the parts. `reference/` has one solution in each language.

| Part | Cause or idea |
|---|---|
| 1 | `ridePrice` rounds the length of the ride to whole minutes and then multiplies. Multiply the seconds first, divide by 60, and round the price |
| 2 | Compare each start with the end of the ride before it. Add up seconds x price per minute for the whole trip, which are whole numbers, then divide and round once |
| 3 | Sort by start, split by rider, make trips, and add each trip to the day of its first ride. Apply the highest price at the end |
| 4 | Two events for each ride. Count them for each hour and station. Sort hours as numbers, and use the name when counts are equal |

## Part 1: why multiply first?

Seconds x cents is a whole number, so only the division can lose something. When you divide first, the minutes are often not exact, and the small error can move a half cent. An electric ride of 1,938 seconds costs 807.5 cents for the time, so 808. But `1938 / 60 * 25` gives 807.4999999999999 in JavaScript and Python, and that becomes 807. The tests do not use such a ride, so both ways pass.

## The trap in part 2

The quick solution adds up `ridePrice` for every ride and takes off the extra start prices. Each ride was already rounded, so small errors add up: two rides of 90 seconds cost 22.5 + 22.5 = 45 cents, but 23 + 23 is 46. The README says that the price of a trip is rounded once. This is the same kind of mistake as in part 1: rounding before the calculation is finished.

What to say in an interview: "I keep exact values as long as I can, and I round in one place."

## Questions to ask yourself

- Part 1: which ride lengths give the right price even with the bug? Would a test with 10 minutes have found it?
- Python's `round()` turns 22.5 into 22. Which of your tests would catch that?
- Part 3: a rider changes bikes at midnight. What goes wrong when you split the rides into days first?
