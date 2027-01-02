// Runs node:test files in this one process. runner.js passes the files as arguments.
// variants.js sends a list of { id, work, files } on stdin instead, to try the same tests on several versions of the code.
const { describe, it } = require('node:test');
const fs = require('node:fs');

const files = process.argv.slice(2);
if (files.length) {
  files.forEach((file) => require(file));
} else {
  for (const { id, work, files } of JSON.parse(fs.readFileSync(0, 'utf8'))) {
    describe(id, () => {
      process.env.WORK_DIR = work;
      // forget the last version, also in files that the tests share
      for (const file of Object.keys(require.cache)) delete require.cache[file];
      files.forEach((file) => require(file));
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
