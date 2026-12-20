// Runs JavaScript for the OA simulator, in a child process started by app/oa_tests.js with Node's permission model
// (no file writes, no child processes, no workers) and inside a fresh vm context (no require, no process, no fetch,
// no eval or new Function).
//
// stdin: one JSON object
//   { mode: "run", code, fn, tests: [argsJson, ...], limitMs }  -> one JSON line per test: { i, out?, error?, tle?, ms, logs }
//   { mode: "gen", code, seed }                                  -> one JSON line: { inputs: [argsArray, ...] } or { error }
// Values cross the vm boundary as JSON strings, so arrays and objects behave normally on both sides.
const vm = require('vm');

function readStdin() {
  return new Promise((resolve) => {
    let data = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (c) => { data += c; });
    process.stdin.on('end', () => resolve(data));
  });
}
function emit(obj) { process.stdout.write(JSON.stringify(obj) + '\n'); }

// mulberry32: a small seeded random generator, so the same seed always gives the same big inputs.
// Its source is evaluated inside the generator's own context (see "gen" below).
function seeded(seed) {
  let a = seed >>> 0;
  return function rand() {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Nothing from this (host) realm is put in the context: console, module and exports are made inside it, and only
// strings cross back, so code under test cannot reach a host object (and through it, process).
const PRELUDE = `
globalThis.__logs = [];
globalThis.console = (() => {
  const show = (x) => { if (typeof x === 'string') return x; try { return JSON.stringify(x); } catch { return String(x); } };
  const say = (...a) => { if (__logs.length < 50) __logs.push(a.map(show).join(' ').slice(0, 500)); };
  return { log: say, error: say, warn: say, info: say, debug: say };
})();
var module = { exports: {} };
var exports = module.exports;`;

function makeContext() {
  const ctx = vm.createContext({}, { codeGeneration: { strings: false, wasm: false } });
  vm.runInContext(PRELUDE, ctx);
  return ctx;
}
function takeLogs(ctx) {
  try {
    const s = vm.runInContext('JSON.stringify(__logs.splice(0).map(String))', ctx, { timeout: 1000 });
    const v = typeof s === 'string' ? JSON.parse(s) : [];
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string').slice(0, 50) : [];
  } catch { return []; }
}
function messageOf(e) {
  let msg = 'error';
  let name = '';
  try { msg = String(e && e.message !== undefined ? e.message : e); } catch { /* a hostile error object */ }
  try { name = e && typeof e.name === 'string' ? e.name : ''; } catch { /* ignore */ }
  return `${name && !msg.startsWith(name) ? name + ': ' : ''}${msg}`;
}

(async () => {
  let job;
  try { job = JSON.parse(await readStdin()); } catch (e) { emit({ error: 'bad job: ' + e.message }); return; }
  const ctx = makeContext();
  const limit = Math.max(100, Number(job.limitMs) || 4000);
  try {
    vm.runInContext(String(job.code || ''), ctx, { timeout: job.mode === 'gen' ? 10000 : limit, filename: 'solution.js' });
  } catch (e) {
    const msg = messageOf(e);
    if (job.mode === 'gen') emit({ error: 'generator does not load: ' + msg });
    else for (let i = 0; i < (job.tests || []).length; i++) emit({ i, error: 'Your code does not run: ' + msg, ms: 0, logs: [] });
    return;
  }

  if (job.mode === 'gen') {
    try {
      ctx.__seed = Number(job.seed) || 1;
      vm.runInContext(`globalThis.__rand = (${seeded.toString()})(__seed);`, ctx);
      const out = vm.runInContext('JSON.stringify(generate(__rand))', ctx, { timeout: 10000 });
      if (typeof out !== 'string') throw new Error('generate() did not return plain data');
      emit({ inputs: JSON.parse(out) });
    } catch (e) {
      emit({ error: 'generator failed: ' + messageOf(e) });
    }
    return;
  }

  const fn = /^[A-Za-z_$][\w$]*$/.test(String(job.fn || '')) ? job.fn : 'solution';
  // solution may be a declaration, a const, or module.exports (= the function, or { solution })
  const call = `(() => {
    const f = typeof ${fn} === 'function' ? ${fn}
      : (module.exports && typeof module.exports.${fn} === 'function') ? module.exports.${fn}
      : (typeof module.exports === 'function' ? module.exports : null);
    if (!f) throw new Error('No function named ${fn} was found.');
    const r = f(...JSON.parse(__in));
    return r === undefined ? 'null' : JSON.stringify(r);
  })()`;
  for (let i = 0; i < (job.tests || []).length; i++) {
    takeLogs(ctx);
    ctx.__in = job.tests[i];
    const t0 = process.hrtime.bigint();
    try {
      const out = vm.runInContext(call, ctx, { timeout: limit });
      const ms = Math.round(Number(process.hrtime.bigint() - t0) / 1e6);
      if (typeof out !== 'string') emit({ i, error: 'The return value is not plain data (numbers, strings, booleans, arrays).', ms, logs: takeLogs(ctx) });
      else emit({ i, out, ms, logs: takeLogs(ctx) });
    } catch (e) {
      const ms = Math.round(Number(process.hrtime.bigint() - t0) / 1e6);
      const msg = messageOf(e);
      if (/Script execution timed out/i.test(msg)) emit({ i, tle: true, ms, logs: takeLogs(ctx) });
      else emit({ i, error: msg.slice(0, 500), ms, logs: takeLogs(ctx) });
    }
  }
})();
