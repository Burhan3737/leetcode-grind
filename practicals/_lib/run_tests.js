// Runs node:test files in this one process. runner.js passes the files as arguments.
// variants.js sends a list of { id, work, files } on stdin instead, to try the same tests on several versions of the code.
const { after, beforeEach, describe, it } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const PASSED = 70;   // the same codes as in runner.js
const FAILED = 71;
let started = 0;
let finished = false;
beforeEach((t) => {
  started += 1;
  fs.writeSync(3, `${t.name}\n`);   // runner.js reads it there, to name a test that never ends
});
after(() => {
  finished = true;
  if (started) return;
  console.error('No tests ran.');
  process.exit(FAILED);
});
// when the code under test calls process.exit(), `finished` is still false and its own exit code stays
process.on('exit', () => {
  if (finished) process.exitCode = process.exitCode ? FAILED : PASSED;
});

// A file that cannot be loaded is one failed test, so the results of the other files stay visible.
function load(file) {
  try {
    require(file);
  } catch (error) {
    it(`${path.basename(file, '.test.js')} can be loaded`, () => { throw error; });
  }
}

const files = process.argv.slice(2);
if (files.length) {
  files.forEach(load);
} else {
  for (const { id, work, files } of JSON.parse(fs.readFileSync(0, 'utf8'))) {
    describe(id, () => {
      process.env.WORK_DIR = work;
      // forget the last version, also in files that the tests share
      for (const file of Object.keys(require.cache)) delete require.cache[file];
      files.forEach(load);
    });
  }
  // runs last, so every server that a test started should be closed by now
  it('open ports', async () => {
    // a closed port is only gone after the next turn of the event loop
    for (let turn = 0; turn < 3; turn++) await new Promise(setImmediate);
    const open = process.getActiveResourcesInfo().filter((name) => name === 'TCPServerWrap').length;
    if (open) throw new Error(String(open));
  });
}
