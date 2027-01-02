// What the tests share: a fixed day, a fixed list of plants, and a way to start the app.
const path = require('node:path');
const { same, appClient } = require('../../../_lib/test_tools');

const plant = (id, name, room, everyDays, lastWatered, snoozedUntil = null) => ({ id, name, room, everyDays, lastWatered, snoozedUntil });
// today is 2026-05-08
const PLANTS = [
  plant(1, 'Palm', 'Attic', 7, '2026-05-01'),                       // due 2026-05-08, today
  plant(2, 'Begonia', 'Kitchen', 3, '2026-05-04'),                  // due 2026-05-07, yesterday
  plant(3, 'Yucca', 'Office', 10, '2026-05-01'),                    // due 2026-05-11
  plant(4, 'Dill', 'Kitchen', 2, '2026-05-06'),                     // due 2026-05-08, today
  plant(5, 'Jasmine', 'Office', 5, '2026-05-02', '2026-05-10'),     // due 2026-05-07, snoozed until 2026-05-10
  plant(6, 'Croton', 'Attic', 4, '2026-05-01'),                     // due 2026-05-05
  plant(7, 'Tulip', 'Balcony', 1, '2026-05-07'),                    // due 2026-05-08, today
];

const startApp = appClient(process.env.WORK_DIR || path.join(__dirname, '../work'));
const start = (t, plants = PLANTS) => startApp(t, { now: () => new Date('2026-05-08T10:00:00Z'), plants });
// reminders as short text: '2026-05-05 Croton'
const due = ({ body }) => (body.reminders ? body.reminders.map(({ dueOn, name }) => `${dueOn} ${name}`) : body);
// a plant the way the app shows it
const shown = (id, dueOn, changes = {}) => ({ ...PLANTS.find((candidate) => candidate.id === id), dueOn, ...changes });

module.exports = { start, same, due, shown, plant };
