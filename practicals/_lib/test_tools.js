// Helpers for the JavaScript tests of the exercises.
const { inspect, isDeepStrictEqual } = require('node:util');
const path = require('node:path');

// not JSON: it would hide the difference between -0 and 0, or between two Maps
const show = (value) => inspect(value, { depth: null, breakLength: Infinity, compact: true, maxArrayLength: null, maxStringLength: null });
const isPlain = (value) => value !== null && typeof value === 'object' && [Object.prototype, Array.prototype].includes(Object.getPrototypeOf(value));

// The first place where two values differ, as lines to print. A long list is unreadable next to another long list.
function difference(got, expected, where = '') {
  const comparable = isPlain(got) && isPlain(expected) && Array.isArray(got) === Array.isArray(expected);
  const [gotText, expectedText] = [show(got), show(expected)];
  const short = gotText.length + expectedText.length < 200;
  const sameLength = !Array.isArray(got) || !comparable || got.length === expected.length;
  // undefined when the only difference is a key that is there with the value undefined
  const key = comparable && !short && sameLength
    ? [...new Set([...Object.keys(expected), ...Object.keys(got)])].find((k) => !isDeepStrictEqual(got[k], expected[k]))
    : undefined;
  if (key === undefined) {
    const size = sameLength ? '' : ` (${got.length} instead of ${expected.length})`;
    const twins = gotText === expectedText ? '\n  They look the same, but they are of different types.' : '';
    return `${where && `  at ${where.replace(/^\./, '')}\n`}  expected: ${expectedText}\n  got${size}: ${gotText}${twins}`;
  }
  return difference(got[key], expected[key], where + (Array.isArray(got) ? `[${key}]` : `.${key}`));
}

// Fails with what was checked, what was expected, what came back, and the line of the test.
function same(got, expected, what) {
  if (isDeepStrictEqual(got, expected)) return;
  const error = new Error(`${what}\n${difference(got, expected)}`);
  const line = error.stack.split('\n').find((frame) => /^ +at .*\.test\.js/.test(frame));
  error.stack = [error.message, line].filter(Boolean).join('\n');
  throw error;
}

// For an app that exports createApp(options) from app.js and returns an http server that is not listening yet.
//   const start = appClient(process.env.WORK_DIR);
//   it('...', async (t) => { const app = await start(t, { now }); const { status, body } = await app.get('/api/items'); });
// Every test gets its own server on a free port. It is closed when the test ends, also when the test fails.
function appClient(work) {
  return async (t, options) => {
    const { createApp } = require(path.join(work, 'app.js'));
    const server = createApp(options);
    t.after(() => new Promise((done) => {
      server.close(done);
      server.closeAllConnections();
    }));
    await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));

    const send = async (method, url, data) => {
      const res = await fetch(`http://127.0.0.1:${server.address().port}${url}`, {
        method,
        headers: data === undefined ? {} : { 'content-type': 'application/json' },
        body: data === undefined ? undefined : JSON.stringify(data),
        signal: AbortSignal.timeout(10000),   // only for an app that never answers
      });
      const text = await res.text();
      const isJson = (res.headers.get('content-type') || '').includes('json');
      return { status: res.status, body: isJson ? JSON.parse(text) : text };
    };
    return {
      get: (url) => send('GET', url),
      post: (url, data = {}) => send('POST', url, data),
      patch: (url, data) => send('PATCH', url, data),
      delete: (url) => send('DELETE', url),
    };
  };
}

module.exports = { same, appClient };
