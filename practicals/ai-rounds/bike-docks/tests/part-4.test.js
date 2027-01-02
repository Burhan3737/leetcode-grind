const { it } = require('node:test');
const { load, same, ride, HOUR } = require('./setup');

const { busiestStations } = load('stations.js');
const trip = (start, seconds, from, to) => ride(start, seconds, 'classic', `Rider ${start}`, from, to);
const top = (hour, station, count) => ({ hour, station, count });

it('a ride counts where it starts and where it ends', () => {
  same(busiestStations([trip(100, 60, 'Park', 'Market'), trip(200, 60, 'Market', 'Canal')]), [top(0, 'Market', 2)], 'rides from Park to Market and from Market to Canal in hour 0');
  same(busiestStations([trip(100, 60, 'Park', 'Park')]), [top(0, 'Park', 2)], 'one ride from Park to Park in hour 0');
});

it('a ride can count in two hours', () => {
  same(busiestStations([trip(HOUR - 60, 120, 'Park', 'Canal')]), [top(0, 'Park', 1), top(1, 'Canal', 1)], 'a ride from Park in hour 0 to Canal in hour 1');
});

it('an hour starts at its first second', () => {
  same(busiestStations([trip(HOUR - 1, 1, 'Park', 'Canal')]), [top(0, 'Park', 1), top(1, 'Canal', 1)], 'a ride from Park at 3,599 to Canal at 3,600');
});

it('a tie goes to the first name in the alphabet', () => {
  same(busiestStations([trip(0, 60, 'Park', 'Museum'), trip(100, 60, 'Market', 'Park'), trip(200, 60, 'Museum', 'Market')]), [top(0, 'Market', 2)],
    'Park, Museum and Market have 2 each in hour 0');
});

it('hours are sorted as numbers, and hours without rides are left out', () => {
  const rides = [trip(100 * HOUR, 60, 'Park', 'Park'), trip(9 * HOUR, 60, 'Canal', 'Canal'), trip(24 * HOUR, 60, 'Museum', 'Museum')];
  same(busiestStations(rides), [top(9, 'Canal', 2), top(24, 'Museum', 2), top(100, 'Park', 2)], 'rides in hours 100, 9 and 24');
  same(busiestStations([]), [], 'an empty list of rides');
});

it('asking for the busiest stations leaves the list as it was', () => {
  const rides = [trip(5000, 60, 'Park', 'Canal'), trip(100, 60, 'Museum', 'Park')];
  const before = structuredClone(rides);
  busiestStations(rides);
  same(rides, before, 'the list of rides after busiestStations');
});
