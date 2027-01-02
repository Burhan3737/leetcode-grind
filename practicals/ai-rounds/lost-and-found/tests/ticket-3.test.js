const { it } = require('node:test');
const { start, same, shown } = require('./setup');

it('reopening one item leaves the other items as they were', async (t) => {
  const app = await start(t);
  await app.post('/api/items/5/reopen');
  const reopened = { ...shown(5), status: 'open', claimedBy: null, claimedOn: null };
  same((await app.get('/api/items')).body.items, [...[3, 2, 4, 1, 6].map(shown), reopened], 'the list after reopening item 5');
});
