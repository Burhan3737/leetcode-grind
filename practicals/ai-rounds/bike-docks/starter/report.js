// Prints the price of every sample ride. Run: node report.js
const { ridePrice } = require('./pricing');
const rides = require('./sample.json');

for (const ride of rides) {
  console.log(`#${ride.id} ${ride.rider}, ${ride.bike}, ${ride.from} to ${ride.to}, ${ride.end - ride.start} seconds: ${ridePrice(ride)} cents`);
}
