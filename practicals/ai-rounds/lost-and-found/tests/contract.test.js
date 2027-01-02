// What the README promises and the app already does. These tests have to keep passing.
const { it } = require('node:test');
const { start, same, ids, shown } = require('./setup');

it('the list has every item, newest first, with the number hidden', async (t) => {
  const app = await start(t);
  const { status, body } = await app.get('/api/items');
  same([status, body], [200, { total: 6, items: [3, 2, 4, 1, 6, 5].map(shown) }], 'GET /api/items');
});

it('one item can be read by its id', async (t) => {
  const app = await start(t);
  same(await app.get('/api/items/2'), { status: 200, body: shown(2) }, 'GET /api/items/2');
  same((await app.get('/api/items/99')).status, 404, 'status of GET /api/items/99, an unknown id');
});

it('the contact page shows the full phone number', async (t) => {
  const app = await start(t);
  same(await app.get('/api/items/1/contact'), { status: 200, body: { id: 1, finderPhone: '555 0131' } }, 'contact page of item 1');
  await app.patch('/api/items/1', { place: 'Drawer 2' });
  same((await app.get('/api/items/1/contact')).body, { id: 1, finderPhone: '555 0131' }, 'contact page of item 1 after it was moved');
  await app.post('/api/items/2/claim', { name: 'Yuki' });
  same((await app.get('/api/items/2/contact')).body, { id: 2, finderPhone: '555 0122' }, 'contact page of item 2 after it was claimed');
});

it('the category filter matches the whole category', async (t) => {
  const app = await start(t);
  same(ids(await app.get('/api/items?category=Bags+and+cases')), [4], 'ids for the category "Bags and cases"');
  same(ids(await app.get('/api/items?category=Bag')), [], 'ids for the category "Bag"');
  same(ids(await app.get('/api/items?category=+Clothes+')), [1, 5], 'ids for the category " Clothes "');
});

it('the status filter shows open or claimed items', async (t) => {
  const app = await start(t);
  same(ids(await app.get('/api/items?status=open')), [2, 4, 1, 6], 'ids of the open items');
  same(ids(await app.get('/api/items?status=claimed')), [3, 5], 'ids of the claimed items');
});

it('a new item is open, found today, and keeps the category as it was typed', async (t) => {
  const app = await start(t);
  const fields = { title: 'Scarf', category: 'cLothes', place: 'Shelf A', finderPhone: '555 0177' };
  const expected = { id: 7, ...fields, foundOn: '2026-05-08', finderPhone: '*** 77', status: 'open', claimedBy: null, claimedOn: null };
  same(await app.post('/api/items', fields), { status: 201, body: expected }, 'POST /api/items');
  same((await app.get('/api/items/7')).body, expected, 'the new item when it is read again');
});

it('moving an item changes its place and nothing else', async (t) => {
  const app = await start(t);
  const moved = { ...shown(1), place: 'Drawer 2' };
  same(await app.patch('/api/items/1', { place: 'Drawer 2' }), { status: 200, body: moved }, 'PATCH /api/items/1');
  same((await app.get('/api/items')).body.items, [shown(3), shown(2), shown(4), moved, shown(6), shown(5)], 'the list after moving item 1');
});

it('claiming answers with the claimed item', async (t) => {
  const app = await start(t);
  const claimed = { ...shown(2), status: 'claimed', claimedBy: 'Yuki', claimedOn: '2026-05-08' };
  same(await app.post('/api/items/2/claim', { name: 'Yuki' }), { status: 200, body: claimed }, 'POST /api/items/2/claim');
});

it('reopening makes a claimed item open again', async (t) => {
  const app = await start(t);
  const reopened = { ...shown(3), status: 'open', claimedBy: null, claimedOn: null };
  same(await app.post('/api/items/3/reopen'), { status: 200, body: reopened }, 'POST /api/items/3/reopen');
  same((await app.get('/api/items/3')).body, reopened, 'item 3 when it is read again');
});

it('a refused request says why and changes nothing', async (t) => {
  const app = await start(t);
  const before = (await app.get('/api/items')).body;
  const refused = [
    ['a claim without a name', 400, await app.post('/api/items/1/claim', { name: '' })],
    ['a claim of a claimed item', 409, await app.post('/api/items/5/claim', { name: 'Yuki' })],
    ['a claim of an unknown item', 404, await app.post('/api/items/99/claim', { name: 'Yuki' })],
    ['reopening an open item', 409, await app.post('/api/items/1/reopen')],
    ['moving an item to an empty place', 400, await app.patch('/api/items/1', { place: '' })],
    ['a new item without a title', 400, await app.post('/api/items', { category: 'Keys', place: 'Shelf A', finderPhone: '555 0100' })],
  ];
  for (const [what, status, res] of refused) {
    same([res.status, typeof res.body.error], [status, 'string'], `status and type of "error" for ${what}`);
  }
  same((await app.get('/api/items')).body, before, 'the list after the refused requests');
});

it('the page loads', async (t) => {
  const app = await start(t);
  const page = await app.get('/');
  same([page.status, page.body.includes('<h1>Lost and found</h1>')], [200, true], 'GET / and its heading');
  same((await app.get('/page.js')).status, 200, 'status of GET /page.js');
});
