// Real tests for the OA simulator: run code against test inputs in a sandboxed child process and compare the outputs.
//
//   JavaScript runs in app/oa/run_js.js under Node's permission model (it may read only that one file: no writes, no child
//   processes, no workers) and inside a vm context with no require, process or fetch. This is used both for the
//   reference solutions and generators that Claude writes, and for your JavaScript.
//   Python (your code only) runs in app/oa/run_py.py.
// Every test has a time limit (set by the platform being simulated). A test that hangs is killed, and the remaining tests are run again
// in a fresh process, so one infinite loop costs one test, not the whole submission.
const { spawn, spawnSync } = require('child_process');
const path = require('path');

const LIMIT_MS = 4000;
const MAX_LINE = 8 * 1024 * 1024;   // one result line (a return value) over 8 MB stops the run: "output too large"
const MAX_GEN = 96 * 1024 * 1024;   // a generator prints all its large inputs as one line
const JS_HARNESS = path.join(__dirname, 'run_js.js');
const PY_HARNESS = path.join(__dirname, 'run_py.py');
const PERMISSION_FLAG = Number(process.versions.node.split('.')[0]) >= 23 ? '--permission' : '--experimental-permission';

function jsCommand() {
  // --disallow-code-generation-from-strings: no eval / new Function, which closes the usual way out of a vm context
  return [process.execPath, ['--no-warnings', PERMISSION_FLAG, `--allow-fs-read=${JS_HARNESS}`, '--disallow-code-generation-from-strings',
    '--max-old-space-size=512', JS_HARNESS]];
}
let pythonExe;
function pyCommand() {
  if (pythonExe === undefined) {
    pythonExe = null;
    for (const exe of process.platform === 'win32' ? ['python', 'py'] : ['python3', 'python']) {
      try {
        const r = spawnSync(exe, ['--version'], { windowsHide: true, timeout: 5000 });
        if (r.status === 0) { pythonExe = exe; break; }
      } catch { /* try the next */ }
    }
  }
  return pythonExe ? [pythonExe, ['-I', '-X', 'utf8', PY_HARNESS]] : null;
}

// the child gets almost no environment: none of your variables (API keys, tokens) are visible to the code it runs
function bareEnv() {
  const env = {};
  for (const k of ['PATH', 'Path', 'SYSTEMROOT', 'SystemRoot', 'WINDIR', 'TEMP', 'TMP', 'PATHEXT', 'COMSPEC', 'LANG']) if (process.env[k]) env[k] = process.env[k];
  env.PYTHONIOENCODING = 'utf-8';
  return env;
}

// one child process; resolves with the JSON lines it printed, stopping it if it goes quiet for longer than quietMs
function runChild(command, job, quietMs, maxLine = MAX_LINE) {
  return new Promise((resolve) => {
    const [exe, args] = command;
    const child = spawn(exe, args, { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, env: bareEnv() });
    const lines = [];
    let parts = [];                                // the unfinished line, in pieces: joining it for every chunk is slow when it is long
    let size = 0;
    let stderr = '';
    let killed = false;
    let tooBig = false;
    let timer = null;
    const arm = () => {
      clearTimeout(timer);
      timer = setTimeout(() => { killed = true; try { child.kill(); } catch { /* gone */ } }, quietMs);
    };
    arm();
    child.stdout.setEncoding('utf8');
    child.stdout.on('data', (c) => {
      if (tooBig) return;
      let start = 0;
      let nl;
      while ((nl = c.indexOf('\n', start)) !== -1) {
        const line = (parts.join('') + c.slice(start, nl)).trim();
        parts = [];
        size = 0;
        start = nl + 1;
        if (!line) continue;
        try { lines.push(JSON.parse(line)); } catch { /* not ours */ }
        arm();
      }
      if (start < c.length) { parts.push(c.slice(start)); size += c.length - start; }
      if (size > maxLine) { tooBig = true; killed = true; parts = []; try { child.kill(); } catch { /* gone */ } }
    });
    child.stderr.on('data', (c) => { if (stderr.length < 4000) stderr += c.toString('utf8'); });
    child.on('error', (e) => { clearTimeout(timer); resolve({ lines, killed, tooBig, stderr: stderr || e.message, failed: true }); });
    child.on('close', () => { clearTimeout(timer); resolve({ lines, killed, tooBig, stderr }); });
    child.stdin.on('error', () => { /* the child exited early */ });
    child.stdin.end(JSON.stringify(job));
  });
}

// spec: { io: 'function' | 'class' | 'stdin', fn }. Run the code on every input -> [{ out?, error?, tle?, ms, logs }].
// The inputs are split over up to WORKERS child processes running at once, so code that hangs on every test costs a
// few rounds of the time limit, not one round per test.
const WORKERS = 4;
async function runAll(lang, code, spec, inputs, limitMs = LIMIT_MS) {
  const command = lang === 'py' ? pyCommand() : jsCommand();
  if (!command) return inputs.map(() => ({ error: 'Python was not found on this computer (install it, or switch to JavaScript).', ms: 0, logs: [] }));
  const results = new Array(inputs.length).fill(null);
  const n = Math.min(WORKERS, inputs.length);
  const groups = Array.from({ length: n }, () => []);
  inputs.forEach((_, i) => groups[i % n].push(i));            // round-robin: the big inputs at the end get spread out
  await Promise.all(groups.map((idx) => runGroup(command, code, spec, inputs, idx, limitMs, results)));
  return results;
}
// one group of tests in one process; a hang kills the process and the rest of the group runs again in a fresh one
async function runGroup(command, code, spec, inputs, idx, limitMs, results) {
  let from = 0;
  while (from < idx.length) {
    const mine = idx.slice(from);
    const tests = mine.map((i) => JSON.stringify(inputs[i]));
    const r = await runChild(command, { mode: 'run', io: spec.io, fn: spec.fn, code, tests, limitMs }, limitMs + 2000);
    for (const line of r.lines) if (Number.isInteger(line.i) && line.i < mine.length) results[mine[line.i]] = line;
    let next = from;
    while (next < idx.length && results[idx[next]]) next++;
    if (next >= idx.length) return;
    // the test at `next` hung, printed too much, or crashed the process: count it against that test only, and run
    // the rest of the group again in a fresh process
    if (r.tooBig) results[idx[next]] = { error: 'Output too large (over 8 MB).', ms: 0, logs: [] };
    else if (r.killed) results[idx[next]] = { tle: true, ms: limitMs, logs: [] };
    else if (r.failed) {                  // the runner itself could not start: no point retrying
      for (let k = next; k < idx.length; k++) results[idx[k]] = { error: `Could not run: ${r.stderr}`.slice(0, 300), ms: 0, logs: [] };
      return;
    } else results[idx[next]] = { error: crashReason(r.stderr), ms: 0, logs: [] };
    from = next + 1;
  }
}
function crashReason(stderr) {
  const s = String(stderr || '');
  if (/heap out of memory|allocation failed|MemoryError|Array buffer allocation/i.test(s)) return 'Memory limit exceeded.';
  if (/Maximum call stack|RecursionError/i.test(s)) return 'Stack overflow (recursion too deep).';
  return 'The program crashed (it exited without finishing this test).';
}

// seeded big inputs from a generator's source -> { inputs } | { error }. text: it returns stdin texts, not argument lists
async function generateInputs(generatorCode, seed, text = false) {
  const r = await runChild(jsCommand(), { mode: 'gen', code: generatorCode, seed }, 15000, MAX_GEN);
  const line = r.lines[0];
  if (!line) return { error: r.tooBig ? 'the generated inputs are too large (keep all of them together under 90 MB)' : r.killed ? 'generator took too long' : `generator crashed: ${(r.stderr || '').slice(0, 300)}` };
  if (line.error) return { error: line.error };
  if (text && Array.isArray(line.inputs) && line.inputs.every((t) => typeof t === 'string')) return { inputs: line.inputs.map((t) => [t]) };
  if (!Array.isArray(line.inputs) || !line.inputs.every(Array.isArray)) return { error: 'generate() must return an array of argument arrays' };
  return { inputs: line.inputs };
}

// deep equality of your output (got) with the expected one (want), on JSON values. An integer answer must match
// exactly; only a non-integer expected value compares with a small tolerance.
function same(a, b) {
  if (typeof a === 'number' && typeof b === 'number') {
    if (Number.isInteger(b)) return a === b;
    return Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));
  }
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) if (!same(a[i], b[i])) return false;
    return true;
  }
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const ka = Object.keys(a), kb = Object.keys(b);
    if (ka.length !== kb.length) return false;
    for (const k of ka) if (!Object.prototype.hasOwnProperty.call(b, k) || !same(a[k], b[k])) return false;
    return true;
  }
  return a === b;
}

// printed output: trailing spaces on a line and trailing blank lines do not matter, as on the real judges
function sameText(a, b) {
  const norm = (s) => String(s).replace(/\r/g, '').split('\n').map((l) => l.trimEnd()).join('\n').trimEnd();
  return norm(a) === norm(b);
}

// syntax only, nothing runs -> [{ line, col, message }]
async function check(lang, code) {
  const command = lang === 'py' ? pyCommand() : jsCommand();
  if (!command) return [];
  const r = await runChild(command, { mode: 'check', code }, 5000);
  return r.lines[0] && Array.isArray(r.lines[0].errors) ? r.lines[0].errors : [];
}

function parseOut(s) {
  try { return { ok: true, v: JSON.parse(s) }; } catch { return { ok: false }; }
}

// grade code against tests [{ args, out }] -> [{ status: pass | wrong | error | tle, ms, got?, error?, logs }]
async function grade(lang, code, spec, tests, limitMs = LIMIT_MS) {
  const raw = await runAll(lang, code, spec, tests.map((t) => t.args), limitMs);
  return raw.map((r, i) => {
    if (r.tle || r.ms > limitMs) return { status: 'tle', ms: r.ms, logs: r.logs || [] };
    if (r.error) return { status: 'error', ms: r.ms, error: r.error, logs: r.logs || [] };
    const got = parseOut(r.out);
    if (!got.ok) return { status: 'error', ms: r.ms, error: 'The return value is not plain data (numbers, strings, booleans, arrays, objects).', logs: r.logs || [] };
    return { status: (spec.io === 'stdin' ? sameText : same)(got.v, tests[i].out) ? 'pass' : 'wrong', ms: r.ms, got: got.v, logs: r.logs || [] };
  });
}

module.exports = { LIMIT_MS, runAll, generateInputs, grade, check, same, sameText, pyCommand };
