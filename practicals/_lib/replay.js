// The tests of a drill whose one function, run(commands), returns one string for each command. tests/drill.test.js is
// one line:   require('../../../_lib/replay').replayTests(__dirname);
//   tests/cases.json   { "title": [["command", "expected output"], ...] }. replay.py reads the same file, so both
//                      languages get the same tests in the same order.
//   README.md          its first code block with lines like `hold ana A1 -> held` is a test too
// The code under test is drill.js in WORK_DIR.
const { it } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const { same } = require('./test_tools');

function readmeExample(file) {
  const blocks = fs.readFileSync(file, 'utf8').replace(/\r/g, '').split(/^```.*$/m).filter((_, i) => i % 2);
  const example = blocks.find((block) => block.includes(' -> '));
  return example.trim().split('\n').map((line) => line.split(/ +-> /));
}

function check(run, steps) {
  const commands = steps.map(([command]) => command);
  const got = run([...commands]);
  same(Array.isArray(got), true, 'run() returns a list');
  steps.forEach(([command, expected], i) => {
    const before = i ? ` (after: ${commands.slice(0, i).join(' | ')})` : '';
    same(got[i], expected, `command ${i + 1} of ${steps.length}: ${command}${before}`);
  });
  same(got.length, steps.length, 'the number of strings that run() returns');
}

function replayTests(dir) {
  const { run } = require(path.join(process.env.WORK_DIR, 'drill.js'));
  const example = readmeExample(path.join(dir, '../README.md'));
  const cases = JSON.parse(fs.readFileSync(path.join(dir, 'cases.json'), 'utf8'));
  it('the example in the README', () => check(run, example));
  for (const [title, steps] of Object.entries(cases)) it(title, () => check(run, steps));
  it('every call of run starts with nothing saved', () => {
    check(run, example);
    check(run, example);
  });
}

module.exports = { replayTests };
