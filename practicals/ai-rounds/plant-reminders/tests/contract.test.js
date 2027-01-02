// What the README promises and the app already does. These tests have to keep passing.
const { it } = require('node:test');
const { start, same, due, shown } = require('./setup');

const TODAY = ['2026-05-05 Croton', '2026-05-07 Begonia', '2026-05-08 Dill', '2026-05-08 Palm', '2026-05-08 Tulip'];

it('without a date, the list has the plants that are due by today', async (t) => {
  const app = await start(t);
  const res = await app.get('/api/reminders');
  same([res.status, res.body.date], [200, '2026-05-08'], 'status and date of GET /api/reminders');
  same(due(res), TODAY, 'plants that are due by today');
  same(res.body.reminders[0], { plantId: 6, name: 'Croton', room: 'Attic', dueOn: '2026-05-05', late: true }, 'the first reminder');
});

it('late means due before today', async (t) => {
  const app = await start(t);
  for (const url of ['/api/reminders', '/api/reminders?date=2026-05-08', '/api/reminders?date=2026-05-14']) {
    const { reminders } = (await app.get(url)).body;
    for (const [name, late] of [['Croton', true], ['Begonia', true], ['Palm', false], ['Tulip', false]]) {
      const { dueOn, late: got } = reminders.find((reminder) => reminder.name === name);
      same(got, late, `GET ${url}, today is 2026-05-08: "late" of ${name}, due ${dueOn}`);
    }
  }
});

it('the first page has five plants by name', async (t) => {
  const app = await start(t);
  const { status, body } = await app.get('/api/plants');
  same([status, body.page, body.pages, body.total], [200, 1, 2, 7], 'status, page, pages and total of GET /api/plants');
  same(body.plants.map((plant) => plant.name), ['Begonia', 'Croton', 'Dill', 'Jasmine', 'Palm'], 'names on page 1');
  same(body.plants[3], shown(5, '2026-05-10'), 'Jasmine on page 1');
  same((await app.get('/api/plants?page=1')).body, body, 'GET /api/plants?page=1');
  for (const page of [3, 1001]) {
    same((await app.get(`/api/plants?page=${page}`)).body, { page, pages: 2, total: 7, plants: [] }, `GET /api/plants?page=${page}`);
  }
});

it('a new plant counts as watered today', async (t) => {
  const app = await start(t);
  const fields = { name: 'Agave', room: 'Office', everyDays: 12 };
  const expected = { id: 8, ...fields, lastWatered: '2026-05-08', snoozedUntil: null, dueOn: '2026-05-20' };
  same(await app.post('/api/plants', fields), { status: 201, body: expected }, 'POST /api/plants');
  const { total, plants } = (await app.get('/api/plants')).body;
  same([total, plants[0]], [8, expected], 'total and first plant after adding Agave');
});

it('watering takes a plant off the list and ends its snooze', async (t) => {
  const app = await start(t);
  const watered = { lastWatered: '2026-05-08', snoozedUntil: null };
  same(await app.post('/api/plants/2/water'), { status: 200, body: shown(2, '2026-05-11', watered) }, 'POST /api/plants/2/water');
  same((await app.post('/api/plants/5/water')).body, shown(5, '2026-05-13', watered), 'POST /api/plants/5/water');
  same(due(await app.get('/api/reminders')), TODAY.filter((text) => !text.includes('Begonia')), 'due by today after Begonia was watered');
});

it('snoozing moves a plant to a later day', async (t) => {
  const app = await start(t);
  same(await app.post('/api/plants/4/snooze', { days: 3 }), { status: 200, body: shown(4, '2026-05-11', { snoozedUntil: '2026-05-11' }) }, 'POST /api/plants/4/snooze');
  same((await app.post('/api/plants/3/snooze', { days: 1 })).body, shown(3, '2026-05-11', { snoozedUntil: '2026-05-09' }), 'Yucca, due 2026-05-11, snoozed for 1 day');
  same(due(await app.get('/api/reminders')), TODAY.filter((text) => !text.includes('Dill')), 'due by today after Dill was snoozed');
});

it('a removed plant is gone', async (t) => {
  const app = await start(t);
  same(await app.delete('/api/plants/6'), { status: 200, body: shown(6, '2026-05-05') }, 'DELETE /api/plants/6');
  same(due(await app.get('/api/reminders')), TODAY.slice(1), 'due by today after Croton was removed');
  same((await app.post('/api/plants/6/water')).status, 404, 'status of watering the removed plant');
});

it('a new plant never gets the id of a removed plant', async (t) => {
  const app = await start(t);
  await app.delete('/api/plants/7');
  same((await app.post('/api/plants', { name: 'Agave', room: 'Office', everyDays: 12 })).body.id, 8, 'id of a plant that is added after Tulip (id 7) was removed');
});

it('a refused request says why and changes nothing', async (t) => {
  const app = await start(t);
  const before = [(await app.get('/api/plants')).body, (await app.get('/api/reminders')).body];
  const refused = [
    ['a snooze of 0 days', 400, await app.post('/api/plants/1/snooze', { days: 0 })],
    ['a snooze of 15 days', 400, await app.post('/api/plants/1/snooze', { days: 15 })],
    ['a snooze without days', 400, await app.post('/api/plants/1/snooze')],
    ['a snooze of an unknown plant', 404, await app.post('/api/plants/99/snooze', { days: 1 })],
    ['a new plant without a name', 400, await app.post('/api/plants', { room: 'Attic', everyDays: 3 })],
    ['a new plant with everyDays 2.5', 400, await app.post('/api/plants', { name: 'Agave', room: 'Attic', everyDays: 2.5 })],
    ['page 0', 400, await app.get('/api/plants?page=0')],
    ['page "two"', 400, await app.get('/api/plants?page=two')],
    ['removing an unknown plant', 404, await app.delete('/api/plants/99')],
  ];
  for (const [what, status, res] of refused) {
    same([res.status, typeof res.body.error], [status, 'string'], `status and type of "error" for ${what}`);
  }
  same([(await app.get('/api/plants')).body, (await app.get('/api/reminders')).body], before, 'both lists after the refused requests');
});

it('the page loads', async (t) => {
  const app = await start(t);
  const page = await app.get('/');
  same([page.status, page.body.includes('<h1>Plant reminders</h1>')], [200, true], 'GET / and its heading');
  same((await app.get('/page.js')).status, 200, 'status of GET /page.js');
});
