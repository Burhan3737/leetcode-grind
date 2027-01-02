const path = require('node:path');
const { same } = require('../../../_lib/test_tools');

const code = require(path.join(process.env.WORK_DIR, 'holds.js'));
const hold = (id, placed, until, branch = 'North', book = 'River Maps') => ({ id, member: `Member ${id}`, book, branch, placed, until });
const back = (day, branch = 'North', book = 'River Maps') => ({ day, book, branch });
const idOf = (found) => (found ? found.id : found);

module.exports = { code, same, hold, back, idOf };
