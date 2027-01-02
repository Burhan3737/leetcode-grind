const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const sampleItems = require('./data');
const { HttpError } = require('./errors');
const { createRoutes } = require('./routes');
const { createService } = require('./service');
const { createStore } = require('./store');

const PAGES = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/page.js': ['page.js', 'text/javascript; charset=utf-8'],
};

async function readJson(req) {
  let text = '';
  for await (const chunk of req.setEncoding('utf8')) text += chunk;
  if (!text) return {};
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    throw new HttpError(400, 'The request is not valid JSON');
  }
  if (body === null || typeof body !== 'object') throw new HttpError(400, 'The request must be a JSON object');
  return body;
}

function sendJson(res, status, body) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

// Builds the server without starting it.
function createApp({ now = () => new Date(), items = sampleItems } = {}) {
  const routes = createRoutes(createService(createStore(items), now));

  async function handle(req, res) {
    const url = new URL(req.url, 'http://localhost');
    const page = PAGES[url.pathname];
    if (req.method === 'GET' && page) {
      const [file, type] = page;
      res.writeHead(200, { 'content-type': type });
      res.end(fs.readFileSync(path.join(__dirname, 'public', file)));
      return;
    }
    for (const { method, pattern, status = 200, run } of routes) {
      const match = method === req.method && url.pathname.match(pattern);
      if (!match) continue;
      const body = method === 'GET' ? {} : await readJson(req);
      const answer = run({ id: Number(match[1]), query: Object.fromEntries(url.searchParams), body });
      sendJson(res, status, answer);
      return;
    }
    throw new HttpError(404, 'This address does not exist');
  }

  return http.createServer((req, res) => {
    handle(req, res).catch((error) => {
      if (!error.status) console.error(error);
      sendJson(res, error.status || 500, { error: error.status ? error.message : 'Unexpected error' });
    });
  });
}

module.exports = { createApp };
