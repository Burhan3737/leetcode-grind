const { it } = require('node:test');
const { start, same, ids, shown } = require('./setup');

it('a claimed item is still claimed when it is read again', async (t) => {
  const app = await start(t);
  await app.post('/api/items/4/claim', { name: 'Yuki' });
  const claimed = { ...shown(4), status: 'claimed', claimedBy: 'Yuki', claimedOn: '2026-05-08' };
  same((await app.get('/api/items/4')).body, claimed, 'item 4 after Yuki claimed it');
  same((await app.get('/api/items')).body.items, [shown(3), shown(2), claimed, shown(1), shown(6), shown(5)], 'the list after Yuki claimed item 4');
  same(ids(await app.get('/api/items?status=open')), [2, 1, 6], 'ids of the open items after item 4 was claimed');
});

it('a claimed item cannot be claimed by a second person', async (t) => {
  const app = await start(t);
  await app.post('/api/items/1/claim', { name: 'Yuki' });
  same((await app.post('/api/items/1/claim', { name: 'Sam' })).status, 409, 'status of the second claim of item 1');
  same((await app.get('/api/items/1')).body.claimedBy, 'Yuki', 'claimedBy of item 1 after both claims');
});
