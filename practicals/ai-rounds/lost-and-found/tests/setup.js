// What the tests share: a fixed day, a fixed list of items, and a way to start the app.
const path = require('node:path');
const { same, appClient } = require('../../../_lib/test_tools');

const open = { status: 'open', claimedBy: null, claimedOn: null };
const claimed = (claimedBy, claimedOn) => ({ status: 'claimed', claimedBy, claimedOn });
const ITEMS = [
  { id: 1, title: 'Red scarf', category: 'Clothes', place: 'Shelf A', foundOn: '2026-05-04', finderPhone: '555 0131', ...open },
  { id: 2, title: 'Gym bag', category: 'Bags', place: 'Shelf B', foundOn: '2026-05-06', finderPhone: '555 0122', ...open },
  { id: 3, title: 'Lunch bag', category: 'bags', place: 'Shelf B', foundOn: '2026-05-06', finderPhone: '555 0199', ...claimed('Ada', '2026-05-07') },
  { id: 4, title: 'Lens case', category: 'Bags and cases', place: 'Drawer 1', foundOn: '2026-05-05', finderPhone: '555 0146', ...open },
  { id: 5, title: 'Rain coat', category: 'Clothes', place: 'Shelf A', foundOn: '2026-05-01', finderPhone: '555 0155', ...claimed('Milo', '2026-05-02') },
  { id: 6, title: 'Shoe bag', category: 'BAGS', place: 'Shelf C', foundOn: '2026-05-03', finderPhone: '555 0167', ...open },
];

const startApp = appClient(process.env.WORK_DIR || path.join(__dirname, '../work'));
const start = (t) => startApp(t, { now: () => new Date('2026-05-08T10:00:00Z'), items: ITEMS });
const ids = ({ body }) => (body.items ? body.items.map((item) => item.id) : body);
// an item the way the app shows it
const shown = (id) => {
  const item = ITEMS.find((candidate) => candidate.id === id);
  return { ...item, finderPhone: `*** ${item.finderPhone.slice(-2)}` };
};

module.exports = { start, same, ids, shown };
