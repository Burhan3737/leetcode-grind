// What riders pay, in cents. The rules are in README.md.
const TRIP_START = 100;
const PER_MINUTE = { classic: 15, electric: 25 };

// The price of a trip with only this ride.
function ridePrice(ride) {
  const minutes = Math.round((ride.end - ride.start) / 60);
  return TRIP_START + minutes * PER_MINUTE[ride.bike];
}

// The price of every trip, from the rides of one rider, sorted by start.
function tripPrices(rides) {
  throw new Error('tripPrices is not written yet');
}

// What every rider pays for every day: a list of { day, rider, cents }.
function dailyBills(rides) {
  throw new Error('dailyBills is not written yet');
}

module.exports = { ridePrice, tripPrices, dailyBills };
