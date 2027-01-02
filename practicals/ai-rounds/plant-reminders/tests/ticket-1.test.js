const { it } = require('node:test');
const { start, same, due } = require('./setup');

const BY_TODAY = ['2026-05-05 Croton', '2026-05-07 Begonia', '2026-05-08 Dill', '2026-05-08 Palm', '2026-05-08 Tulip'];

it('the list for a later date has every plant that is due by then', async (t) => {
  const app = await start(t);
  const sunday = await app.get('/api/reminders?date=2026-05-10');
  same(sunday.body.date, '2026-05-10', '"date" of GET /api/reminders?date=2026-05-10');
  same(due(sunday), [...BY_TODAY, '2026-05-10 Jasmine'], 'due by 2026-05-10');
  same(due(await app.get('/api/reminders?date=2026-05-11')), [...BY_TODAY, '2026-05-10 Jasmine', '2026-05-11 Yucca'], 'due by 2026-05-11');
  same(due(await app.get('/api/reminders')), BY_TODAY, 'due by today, when no date is given');
});

it('the list for an earlier date has only the plants that were due by then', async (t) => {
  const app = await start(t);
  same(due(await app.get('/api/reminders?date=2026-05-06')), ['2026-05-05 Croton'], 'due by 2026-05-06');
});

it('a date that does not exist gives 400', async (t) => {
  const app = await start(t);
  for (const date of ['2026-02-30', '2026-13-01', 'tomorrow']) {
    same((await app.get(`/api/reminders?date=${date}`)).status, 400, `status of GET /api/reminders?date=${date}`);
  }
});
