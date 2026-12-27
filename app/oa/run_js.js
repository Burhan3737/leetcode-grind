// Runs JavaScript for the OA simulator, in a child process started by app/oa/runner.js with Node's permission model
// (no file writes, no child processes, no workers) and inside a fresh vm context (no real require, process or fetch,
// no eval or new Function).
//
// stdin: one JSON object
//   { mode: "run", io, code, fn, tests: [json, ...], limitMs }  -> one JSON line per test: { i, out?, error?, tle?, ms, logs }
//        io "function": each test is the argument list; out is the return value
//        io "class":    each test is a list of calls [[method, ...args], ...] on one new object; out is the list of returns
//        io "stdin":    each test is [text]; the whole program runs with that text as stdin; out is what it printed
//   { mode: "gen", code, seed }                                  -> one JSON line: { inputs: [...] } or { error }
//   { mode: "check", code }                                      -> one JSON line: { errors: [{ line, col, message }] }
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

// Nothing from this (host) realm is put in the context: console, module and the stdin stand-ins are made inside it, and
// only strings cross back, so code under test cannot reach a host object (and through it, process).
const PRELUDE = `
globalThis.__logs = [];
globalThis.__show = (x, top) => {
  if (typeof x === 'string') return top ? x : "'" + x + "'";
  if (x === null || typeof x !== 'object') return typeof x === 'bigint' ? x + 'n' : typeof x === 'function' ? '[Function' + (x.name ? ': ' + x.name : '') + ']' : String(x);
  try {
    if (x instanceof Error) return x.stack ? String(x.stack).split('\\n')[0] : String(x);
    if (Array.isArray(x)) return x.length ? '[ ' + x.map((v) => __show(v)).join(', ') + ' ]' : '[]';
    if (x instanceof Map) return 'Map(' + x.size + ') {' + (x.size ? ' ' + [...x].map(([k, v]) => __show(k) + ' => ' + __show(v)).join(', ') + ' ' : '') + '}';
    if (x instanceof Set) return 'Set(' + x.size + ') {' + (x.size ? ' ' + [...x].map((v) => __show(v)).join(', ') + ' ' : '') + '}';
    const e = Object.entries(x);
    return e.length ? '{ ' + e.map(([k, v]) => k + ': ' + __show(v)).join(', ') + ' }' : '{}';
  } catch { return '[object]'; }
};
globalThis.console = (() => {
  const say = (...a) => { if (__logs.length < 50) __logs.push(a.map((x) => __show(x, true)).join(' ').slice(0, 500)); };
  return { log: say, error: say, warn: say, info: say, debug: say };
})();
var module = { exports: {} };
var exports = module.exports;`;

// stdin programs: stand-ins for the usual ways to read input (fs.readFileSync(0), process.stdin events, readline)
const STDIN_PRELUDE = `
globalThis.__out = [];
globalThis.__outLen = 0;
globalThis.__late = [];
globalThis.__put = (s) => { s = String(s); __outLen += s.length; if (__outLen > 8e6) throw new Error('Output too large'); __out.push(s); };
{
  const err = console.error;
  const print = (...a) => __put(a.map((x) => __show(x, true)).join(' ') + '\\n');
  console.log = print; console.info = print;
  let used = false;
  const read = () => { if (used) return ''; used = true; return __in; };
  const lines = () => { const t = read(); if (!t) return []; const l = t.split(/\\r?\\n/); if (l[l.length - 1] === '') l.pop(); return l; };
  const on = {};
  const fire = (e, ...a) => (on[e] || []).forEach((f) => f(...a));
  const stdin = {
    on(e, f) { (on[e] = on[e] || []).push(f); return stdin; }, once(e, f) { return stdin.on(e, f); }, addListener(e, f) { return stdin.on(e, f); },
    setEncoding() { return stdin; }, resume() { return stdin; }, pause() { return stdin; }, read, fd: 0,
    async *[Symbol.asyncIterator]() { const t = read(); if (t) yield t; },
  };
  __late.push(() => { if (on.data || on.end || on.readable || on.close) { const t = on.data ? read() : ''; if (t) fire('data', t); fire('readable'); fire('end'); fire('close'); } });
  const fs = { readFileSync(p, enc) { if (p !== 0 && p !== '/dev/stdin' && p !== stdin.fd) throw new Error('File access is not allowed in an assessment.'); return read(); }, writeSync(fd, s) { if (fd === 1) __put(s); }, writeFileSync(p, s) { if (p === 1 || p === '/dev/stdout') __put(s); else throw new Error('File access is not allowed in an assessment.'); } };
  const readline = { createInterface() {
    const h = {}; let queue = null; const take = () => (queue = queue || lines());
    const rl = {
      on(e, f) { (h[e] = h[e] || []).push(f); return rl; }, once(e, f) { return rl.on(e, f); }, setPrompt() {}, prompt() {}, pause() { return rl; }, resume() { return rl; },
      question(q, o, f) { const cb = f || o; __late.push(() => { const l = take(); cb(l.length ? l.shift() : ''); }); },
      close() { if (!rl.closed) { rl.closed = true; (h.close || []).forEach((f) => f()); } },
      async *[Symbol.asyncIterator]() { const l = take(); while (l.length) yield l.shift(); },
    };
    __late.push(() => { if (h.line) { const l = take(); while (l.length && !rl.closed) { const s = l.shift(); h.line.forEach((f) => f(s)); } } if (h.line || h.close) rl.close(); });
    return rl;
  } };
  const mods = { fs, readline, os: { EOL: '\\n' } };
  globalThis.require = (n) => { const m = mods[String(n).replace(/^node:/, '')]; if (!m) throw new Error("Cannot find module '" + n + "' (only fs, readline and os are available here)"); return m; };
  globalThis.process = { stdin, stdout: { write(s) { __put(s); return true; } }, stderr: { write(s) { err(String(s)); return true; } }, argv: ['node', 'solution.js'], env: {}, exit() { throw { __exit: true }; }, on() {}, nextTick(f, ...a) { __late.push(() => f(...a)); } };
  globalThis.setTimeout = (f, ms, ...a) => { __late.push(() => f(...a)); return 0; };
  globalThis.setImmediate = (f, ...a) => { __late.push(() => f(...a)); return 0; };
  globalThis.clearTimeout = () => {};
}`;

function makeContext(prelude) {
  // microtasks (promises, async functions) run inside each evaluation, so its time limit covers them too
  const ctx = vm.createContext({}, { codeGeneration: { strings: false, wasm: false }, microtaskMode: 'afterEvaluate' });
  vm.runInContext(PRELUDE, ctx);
  if (prelude) vm.runInContext(prelude, ctx);
  return ctx;
}
function takeLogs(ctx) {
  try {
    const s = vm.runInContext('JSON.stringify(__logs.splice(0).map(String))', ctx, { timeout: 1000 });
    const v = typeof s === 'string' ? JSON.parse(s) : [];
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string').slice(0, 50) : [];
  } catch { return []; }
}
// where in the candidate's own file an error came from -> { line, col } or null
function whereOf(e) {
  try {
    const m = String(e && e.stack).match(/solution\.js:(\d+)(?::(\d+))?/);
    return m ? { line: Number(m[1]), col: Number(m[2]) || 1 } : null;
  } catch { return null; }
}
function messageOf(e) {
  let msg = 'error';
  let name = '';
  try { msg = String(e && e.message !== undefined ? e.message : e); } catch { /* a hostile error object */ }
  try { name = e && typeof e.name === 'string' ? e.name : ''; } catch { /* ignore */ }
  const at = whereOf(e);
  return `${name && !msg.startsWith(name) ? name + ': ' : ''}${msg}${at ? ` (line ${at.line})` : ''}`;
}
const timedOut = (e) => { try { return e && e.code === 'ERR_SCRIPT_EXECUTION_TIMEOUT'; } catch { return false; } };

// one test: evaluate `source` with the time limit and report the result
function runOne(ctx, i, source, limit) {
  const t0 = process.hrtime.bigint();
  const took = () => Math.round(Number(process.hrtime.bigint() - t0) / 1e6);
  try {
    const out = vm.runInContext(source, ctx, { timeout: limit });
    const ms = took();
    if (typeof out !== 'string') emit({ i, error: 'The return value is not plain data (numbers, strings, booleans, arrays).', ms, logs: takeLogs(ctx) });
    else emit({ i, out, ms, logs: takeLogs(ctx) });
  } catch (e) {
    const ms = took();
    if (timedOut(e)) emit({ i, tle: true, ms, logs: takeLogs(ctx) });
    else emit({ i, error: messageOf(e).slice(0, 500), ms, logs: takeLogs(ctx) });
  }
}

async function runStdin(job, limit) {
  let script;
  try { script = new vm.Script(String(job.code || ''), { filename: 'solution.js' }); } catch (e) {
    const msg = messageOf(e);
    job.tests.forEach((_, i) => emit({ i, error: 'Your code does not run: ' + msg, ms: 0, logs: [] }));
    return;
  }
  // a rejected promise in the candidate's code (async main) is a runtime error of the test that is running
  let rejected = null;
  process.on('unhandledRejection', (e) => { rejected = rejected || { e }; });
  for (let i = 0; i < job.tests.length; i++) {
    const ctx = makeContext();
    rejected = null;
    ctx.__in = String(JSON.parse(job.tests[i])[0]);
    vm.runInContext(STDIN_PRELUDE, ctx);
    const t0 = process.hrtime.bigint();
    const took = () => Math.round(Number(process.hrtime.bigint() - t0) / 1e6);
    const left = () => Math.max(1, limit - took());
    let failure = null;
    try {
      script.runInContext(ctx, { timeout: left() });
      for (let n = 0; n < 200000; n++) {
        if (!vm.runInContext('__late.length ? (__late.shift()(), true) : false', ctx, { timeout: left() })) break;
      }
    } catch (e) { failure = { e }; }
    const ms = took();
    await new Promise((r) => { setImmediate(r); });   // unhandledRejection is reported between turns of the event loop
    failure = failure || rejected;
    if (failure) {
      let exit = false;
      try { exit = !!(failure.e && failure.e.__exit); } catch { /* ignore */ }
      if (!exit) {
        if (timedOut(failure.e)) emit({ i, tle: true, ms, logs: takeLogs(ctx) });
        else emit({ i, error: messageOf(failure.e).slice(0, 500), ms, logs: takeLogs(ctx) });
        continue;
      }
    }
    let out = '';
    try { out = vm.runInContext("__out.join('')", ctx, { timeout: 1000 }); } catch { /* none */ }
    emit({ i, out: JSON.stringify(String(out)), ms, logs: takeLogs(ctx) });
  }
}

(async () => {
  let job;
  try { job = JSON.parse(await readStdin()); } catch (e) { emit({ error: 'bad job: ' + e.message }); return; }

  if (job.mode === 'check') {
    try { new vm.Script(String(job.code || ''), { filename: 'solution.js' }); emit({ errors: [] }); } catch (e) {
      const at = whereOf(e) || { line: 1, col: 1 };
      emit({ errors: [{ line: at.line, col: at.col, message: `${e.name}: ${e.message}` }] });
    }
    return;
  }

  job.tests = job.tests || [];
  const limit = Math.max(100, Number(job.limitMs) || 4000);
  if (job.mode === 'run' && job.io === 'stdin') { await runStdin(job, limit); return; }

  const ctx = makeContext();
  try {
    vm.runInContext(String(job.code || ''), ctx, { timeout: job.mode === 'gen' ? 10000 : limit, filename: 'solution.js' });
  } catch (e) {
    const msg = messageOf(e);
    if (job.mode === 'gen') emit({ error: 'generator does not load: ' + msg });
    else for (let i = 0; i < job.tests.length; i++) emit({ i, error: 'Your code does not run: ' + msg, ms: 0, logs: [] });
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
  // the function or class may be a declaration, a const, or module.exports (= it, or { it })
  // (looked up outside the wrapper below, so that it may have any name, also one the wrapper uses itself)
  const find = `typeof ${fn} === 'function' ? ${fn}
      : (module.exports && typeof module.exports.${fn} === 'function') ? module.exports.${fn}
      : (typeof module.exports === 'function' ? module.exports : null)`;
  const call = job.io === 'class' ? `((f) => {
    if (!f) throw new Error('No class named ${fn} was found.');
    const o = new f();
    const res = [];
    for (const [m, ...args] of JSON.parse(__in)) {
      if (typeof o[m] !== 'function') throw new Error('${fn} has no method named ' + m + '.');
      const r = o[m](...args);
      res.push(r === undefined ? null : r);
    }
    return JSON.stringify(res);
  })(${find})` : `((f) => {
    if (!f) throw new Error('No function named ${fn} was found.');
    const r = f(...JSON.parse(__in));
    return r === undefined ? 'null' : JSON.stringify(r);
  })(${find})`;
  for (let i = 0; i < job.tests.length; i++) {
    takeLogs(ctx);
    ctx.__in = job.tests[i];
    runOne(ctx, i, call, limit);
  }
})();
