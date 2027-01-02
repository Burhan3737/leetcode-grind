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

it('answers with the sample items', async (t) => {
  const address = await start(t);
  const { total, items } = await (await fetch(`${address}/api/items`)).json();
  assert.strictEqual(total, 8);
  assert.strictEqual(items[0].title, 'Laptop sleeve');
});

it('moves an item to another place', async (t) => {
  const address = await start(t);
  const res = await fetch(`${address}/api/items/3`, { method: 'PATCH', body: JSON.stringify({ place: 'Shelf D' }) });
  assert.strictEqual((await res.json()).place, 'Shelf D');
});
