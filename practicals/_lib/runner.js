// Shared by the practicals that give you your own work/ folder. To use it, put a run.js next to the exercise folders:
//
//   const { main } = require('../_lib/runner');
//   const EXERCISES = {
//     'my-exercise': { languages: ['js', 'py'], parts: { 1: ['part-1'], 2: ['part-1', 'part-2'] } },
//   };
//   if (require.main === module) main(__dirname, EXERCISES);
//   module.exports = { EXERCISES };
//
// Each exercise has starter/ (copied to work/ on the first run) and tests/. A part is a list of test files: 'part-1'
// means tests/part-1.test.js and tests/part-1.test.py. Without a part, every test file runs.
// JavaScript tests use node:test and find the code in process.env.WORK_DIR. Read it when the file loads, not inside a test.
// Python tests use unittest and import the code by name. The first line of a test's docstring is its title.
// Files that tests share can sit next to them in tests/. Both languages have same(got, expected, what) in test_tools.
// A run counts as passed only when it reaches its end, so code that calls exit() or never ends is reported as such.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const FLAGS = ['--js', '--py', '--reset'];
// The exit codes of run_tests.js and run_tests.py. Code under test can end the program with 0 or 1, but not with these.
const PASSED = 70;
const FAILED = 71;
// only for code that never ends, so generous enough for a very busy computer
const LIMIT_MS = 5 * 60 * 1000;

// Names and parts come from the list in run.js. Raw input never becomes part of a path.
function parseArgs(exercises, argv) {
  const flags = argv.filter((a) => a.startsWith('--'));
  const [name, part, ...extra] = argv.filter((a) => !a.startsWith('--'));
  const unknown = [...flags.filter((f) => !FLAGS.includes(f)), ...extra];
  if (unknown.length) return { error: `Not understood: ${unknown.join(' ')}` };
  if (!name) return { error: 'Choose an exercise.' };
  if (!Object.hasOwn(exercises, name)) return { error: `There is no exercise "${name}".` };
  const { languages, parts } = exercises[name];
  if (part !== undefined && !Object.hasOwn(parts, part)) {
    return { error: `${name} has no part "${part}". Parts: ${Object.keys(parts).join(', ')}` };
  }
  const lang = flags.includes('--py') ? 'py' : flags.includes('--js') ? 'js' : languages[0];
  if (!languages.includes(lang)) return { error: `${name} has no ${lang} version.` };
  const files = part === undefined ? [...new Set(Object.values(parts).flat())] : parts[part];
  return { name, part, lang, reset: flags.includes('--reset'), files };
}

const stamp = (d) => [d.getFullYear(), d.getMonth() + 1, d.getDate(), '-', d.getHours(), d.getMinutes(), d.getSeconds()]
  .map((n) => String(n).padStart(n === '-' ? 1 : 2, '0')).join('');

// work/ is the learner's own code: it is created once and never overwritten. A reset renames it, so nothing is lost.
function prepareWork(dir, { reset = false, now = new Date() } = {}) {
  const work = path.join(dir, 'work');
  let backup = null;
  if (reset && fs.existsSync(work)) {
    const base = `${work}.bak-${stamp(now)}`;
    backup = base;
    for (let n = 2; fs.existsSync(backup); n++) backup = `${base}-${n}`;
    fs.renameSync(work, backup);
  }
  const created = !fs.existsSync(work);
  if (created) fs.cpSync(path.join(dir, 'starter'), work, { recursive: true });
  return { work, created, backup };
}

function findPython() {
  const names = process.platform === 'win32' ? ['python', 'py'] : ['python3', 'python'];
  return names.find((exe) => spawnSync(exe, ['--version'], { windowsHide: true }).status === 0);
}

// Runs test files of one language in one process, and waits for it.
// Returns { outcome: 'passed' | 'failed' | 'stopped' | 'timeout', message, stdout, stderr }.
function runTests(lang, files, { env = {}, stdio = 'inherit', input, limitMs = LIMIT_MS, reporter = 'spec' } = {}) {
  const python = lang === 'py' && findPython();
  if (lang === 'py' && !python) throw new Error('Python was not found. Install it, or use the JavaScript version.');
  // --test-force-exit: a timer or a server in the code must not keep a finished run waiting
  const [exe, args] = lang === 'py'
    ? [python, ['-B', '-X', 'utf8', path.join(__dirname, 'run_tests.py')]]
    : [process.execPath, ['--test-force-exit', `--test-reporter=${reporter}`, path.join(__dirname, 'run_tests.js')]];
  const [stdin, stdout, stderr] = Array.isArray(stdio) ? stdio : [stdio, stdio, stdio];
  const run = spawnSync(exe, [...args, ...files], {
    // the fourth one is a pipe for the name of each JavaScript test that starts
    stdio: [stdin, stdout, stderr, 'pipe'],
    // NODE_TEST_CONTEXT is set inside `node --test` and would change the output of this run
    env: { ...process.env, ...env, NODE_TEST_CONTEXT: undefined },
    input, encoding: 'utf8', windowsHide: true, maxBuffer: 1024 ** 3, timeout: limitMs, killSignal: 'SIGKILL',
  });
  const timeout = run.error && run.error.code === 'ETIMEDOUT';
  if (run.error && !timeout) throw run.error;
  const outcome = timeout ? 'timeout' : { [PASSED]: 'passed', [FAILED]: 'failed' }[run.status] || 'stopped';

  const running = (run.output[3] || '').trim().split('\n').pop();
  const during = running && `\nThe last test that started: ${running}`;
  const limit = limitMs < 60000 ? `${limitMs / 1000} seconds` : `${Math.round(limitMs / 60000)} minutes`;
  const message = {
    passed: 'All chosen tests pass.',
    failed: 'Not all chosen tests pass yet.',
    stopped: `The code stopped the program before the tests finished. Look for exit() or process.exit().${during}`,
    timeout: `Stopped after ${limit}: the code did not finish. It has an endless loop, or it is far too slow.${during}`,
  }[outcome];
  return { outcome, message, stdout: run.stdout, stderr: run.stderr };
}

function usage(dir, exercises) {
  const script = path.relative(process.cwd(), path.join(dir, 'run.js'));
  const list = Object.entries(exercises).map(([name, e]) => `  ${name}  (parts ${Object.keys(e.parts).join(', ')}; ${e.languages.join(', ')})`);
  return `Usage: node ${script} <exercise> [part] [--js | --py] [--reset]\n${list.join('\n')}`;
}

function main(dir, exercises, argv = process.argv.slice(2), { limitMs } = {}) {
  process.exitCode = 1;
  const chosen = parseArgs(exercises, argv);
  if (chosen.error) return console.error(`${chosen.error}\n\n${usage(dir, exercises)}`);

  const { name, part, lang, reset, files } = chosen;
  const show = (p) => path.relative(process.cwd(), p);
  try {
    const { work, created, backup } = prepareWork(path.join(dir, name), { reset });
    if (backup) console.log(`Kept your old code in ${show(backup)}`);
    if (created) console.log(`Created ${show(work)} from starter/. Write your code there.`);

    console.log(`${name}, ${part === undefined ? 'all parts' : `part ${part}`} (${lang})\n`);
    const tests = files.map((file) => path.join(dir, name, 'tests', `${file}.test.${lang}`));
    const { outcome, message } = runTests(lang, tests, { env: { WORK_DIR: work }, limitMs });
    const print = outcome === 'passed' || outcome === 'failed' ? console.log : console.error;
    print(`\n${message}`);
    process.exitCode = outcome === 'passed' ? 0 : 1;
  } catch (e) {
    const busy = ['EPERM', 'EBUSY', 'EACCES'].includes(e.code);
    console.error(busy ? `${e.message}\nClose the programs that use work/ (a running server, a terminal inside it), then try again.` : e.message);
  }
}

module.exports = { main, parseArgs, prepareWork, runTests };
