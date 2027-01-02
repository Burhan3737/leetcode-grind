// The tests of this project. Run: node --test
const { it } = require('node:test');
const assert = require('node:assert');
const { createApp } = require('./app');

// Starts the app on a free port and closes it when the test ends.
async function start(t, options) {
  const server = createApp(options);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  return `http://127.0.0.1:${server.address().port}`;
}

const fern = { id: 1, name: 'Fern', room: 'Bathroom', everyDays: 4, lastWatered: '2026-03-01', snoozedUntil: null };

it('reminds people of a plant that needs water today', async (t) => {
  const address = await start(t, { now: () => new Date('2026-03-05T12:00:00Z'), plants: [fern] });
  const { reminders } = await (await fetch(`${address}/api/reminders`)).json();
  assert.deepStrictEqual(reminders, [{ plantId: 1, name: 'Fern', room: 'Bathroom', dueOn: '2026-03-05', late: false }]);
});

it('takes a watered plant off the list', async (t) => {
  const address = await start(t, { now: () => new Date('2026-03-05T12:00:00Z'), plants: [fern] });
  await fetch(`${address}/api/plants/1/water`, { method: 'POST' });
  const { reminders } = await (await fetch(`${address}/api/reminders`)).json();
  assert.deepStrictEqual(reminders, []);
});
