// What riders pay, in cents. The rules are in README.md.
const TRIP_START = 100;
const PER_MINUTE = { classic: 15, electric: 25 };
const CHANGE_SECONDS = 300;
const DAY_MAX = 1500;
const DAY_SECONDS = 86400;

// The price of a trip with only this ride.
function ridePrice(ride) {
  return tripPrice([ride]);
}

// Adds up seconds x cents per minute, which are whole numbers, and divides and rounds once at the end.
function tripPrice(rides) {
  const time = rides.reduce((sum, ride) => sum + (ride.end - ride.start) * PER_MINUTE[ride.bike], 0);
  return TRIP_START + Math.round(time / 60);
}

// The rides of one rider, sorted by start, as a list of trips. A trip is a list of rides.
function splitTrips(rides) {
  const trips = [];
  let last = null;
  for (const ride of rides) {
    if (last && ride.start - last.end <= CHANGE_SECONDS) trips.at(-1).push(ride);
    else trips.push([ride]);
    last = ride;
  }
  return trips;
}

// The price of every trip, from the rides of one rider, sorted by start.
function tripPrices(rides) {
  return splitTrips(rides).map(tripPrice);
}

// What every rider pays for every day: a list of { day, rider, cents }.
function dailyBills(rides) {
  const byRider = new Map();
  for (const ride of [...rides].sort((a, b) => a.start - b.start)) {
    if (!byRider.has(ride.rider)) byRider.set(ride.rider, []);
    byRider.get(ride.rider).push(ride);
  }

  const bills = [];
  for (const [rider, own] of byRider) {
    const days = new Map();
    for (const trip of splitTrips(own)) {
      const day = Math.floor(trip[0].start / DAY_SECONDS);
      days.set(day, (days.get(day) || 0) + tripPrice(trip));
    }
    for (const [day, cents] of days) bills.push({ day, rider, cents: Math.min(cents, DAY_MAX) });
  }
  return bills.sort((a, b) => a.day - b.day || (a.rider < b.rider ? -1 : 1));
}

module.exports = { ridePrice, tripPrices, dailyBills };
