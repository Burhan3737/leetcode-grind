const { addDays } = require('./dates');

// name, room, days between two waterings, days from today until it needs water
const PLANTS = [
  ['Aloe', 'Living room', 21, 9],
  ['Basil', 'Kitchen', 2, 0],
  ['Fern', 'Bathroom', 4, 0],
  ['Monstera', 'Living room', 7, -1],
  ['Mint', 'Kitchen', 2, 1],
  ['Ivy', 'Hallway', 7, 3],
  ['Peace lily', 'Bedroom', 5, 2],
  ['Orchid', 'Bedroom', 10, 6],
  ['Cactus', 'Hallway', 30, 17],
  ['Spider plant', 'Hallway', 7, 5],
  ['Rubber plant', 'Living room', 10, 8],
  ['Calathea', 'Bathroom', 5, 4],
];

function samplePlants(today) {
  return PLANTS.map(([name, room, everyDays, dueIn], index) => ({
    id: index + 1, name, room, everyDays, lastWatered: addDays(today, dueIn - everyDays), snoozedUntil: null,
  }));
}

module.exports = { samplePlants };
