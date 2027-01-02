const path = require('node:path');
const { same } = require('../../../_lib/test_tools');

const load = (file) => require(path.join(process.env.WORK_DIR, file));
const HOUR = 3600;
const DAY = 24 * HOUR;
const ride = (start, seconds, bike = 'classic', rider = 'Lena', from = 'Canal', to = 'Park') => ({ id: start, rider, bike, from, to, start, end: start + seconds });

module.exports = { load, same, ride, HOUR, DAY };
