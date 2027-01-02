const { it } = require('node:test');
const { start, same, plant } = require('./setup');

const plants = (count) => Array.from({ length: count }, (_, i) => plant(i + 1, `Plant ${String.fromCharCode(65 + i)}`, 'Attic', 7, '2026-05-07'));
const names = (list) => list.map(({ name }) => name);

it('every plant is on exactly one page', async (t) => {
  for (const count of [7, 10, 11]) {
    const app = await start(t, plants(count));
    const found = [];
    const { pages } = (await app.get('/api/plants')).body;
    for (let page = 1; page <= pages; page += 1) found.push(...names((await app.get(`/api/plants?page=${page}`)).body.plants));
    same(found, names(plants(count)), `the plants on all ${pages} pages, with ${count} plants`);
  }
});

it('a single page shows all its plants', async (t) => {
  for (const count of [1, 4, 5]) {
    const app = await start(t, plants(count));
    same(names((await app.get('/api/plants')).body.plants), names(plants(count)), `page 1, with ${count} plants`);
  }
});
