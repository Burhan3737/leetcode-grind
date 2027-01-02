const { it } = require('node:test');
const { start, same, due, shown } = require('./setup');

it('after a plant is removed, snoozing moves the chosen plant', async (t) => {
  const app = await start(t);
  await app.delete('/api/plants/2');
  const answer = await app.post('/api/plants/6/snooze', { days: 2 });
  same(answer.body, shown(6, '2026-05-10', { snoozedUntil: '2026-05-10' }), 'answer to snoozing Croton (id 6) after Begonia (id 2) was removed');
  same(due(await app.get('/api/reminders')), ['2026-05-08 Dill', '2026-05-08 Palm', '2026-05-08 Tulip'], 'due by today after Croton was snoozed');
});

it('after a plant is removed, the other plants can still be watered', async (t) => {
  const app = await start(t);
  await app.delete('/api/plants/1');
  for (const [id, name] of [[7, 'Tulip'], [4, 'Dill'], [2, 'Begonia']]) {
    const { status, body } = await app.post(`/api/plants/${id}/water`);
    same([status, body.name], [200, name], `status and name in the answer to watering ${name} (id ${id}) after Palm (id 1) was removed`);
  }
  same(due(await app.get('/api/reminders')), ['2026-05-05 Croton'], 'due by today after Tulip, Dill and Begonia were watered');
});

it('plants can be removed one after the other', async (t) => {
  const app = await start(t);
  for (const id of [1, 2, 4]) await app.delete(`/api/plants/${id}`);
  const added = await app.post('/api/plants', { name: 'Agave', room: 'Attic', everyDays: 3 });
  same(added.body.id, 8, 'id of a plant that is added after Palm, Begonia and Dill were removed');
  same(due(await app.get('/api/reminders')), ['2026-05-05 Croton', '2026-05-08 Tulip'], 'due by today after Palm, Begonia and Dill were removed');
  await app.post('/api/plants/7/snooze', { days: 1 });
  same(due(await app.get('/api/reminders')), ['2026-05-05 Croton'], 'due by today after Tulip was snoozed');
});
