const { it } = require('node:test');
const { start, same, ids, shown } = require('./setup');

it('the category filter finds every spelling of a category', async (t) => {
  const app = await start(t);
  for (const typed of ['bags', 'Bags', 'BAGS', '+bAgs+']) {
    const { body } = await app.get(`/api/items?category=${typed}`);
    same(body, { total: 3, items: [shown(3), shown(2), shown(6)] }, `GET /api/items?category=${typed}`);
  }
  same(ids(await app.get('/api/items?category=bag')), [], 'ids for the category "bag"');
});

it('the category filter works together with the status filter', async (t) => {
  const app = await start(t);
  same(ids(await app.get('/api/items?category=bags&status=open')), [2, 6], 'ids of the open items in "bags"');
});
