// How busy the stations are.
const HOUR_SECONDS = 3600;

// The busiest station of every hour: a list of { hour, station, count }.
function busiestStations(rides) {
  const hours = new Map();   // hour -> (station -> count)
  const add = (time, station) => {
    const hour = Math.floor(time / HOUR_SECONDS);
    if (!hours.has(hour)) hours.set(hour, new Map());
    const counts = hours.get(hour);
    counts.set(station, (counts.get(station) || 0) + 1);
  };
  for (const ride of rides) {
    add(ride.start, ride.from);
    add(ride.end, ride.to);
  }
  return [...hours].sort(([a], [b]) => a - b).map(([hour, counts]) => {
    const [station, count] = [...counts].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0];
    return { hour, station, count };
  });
}

module.exports = { busiestStations };
