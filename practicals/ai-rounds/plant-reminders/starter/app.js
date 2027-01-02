const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { samplePlants } = require('./data');
const { toDay } = require('./dates');
const { HttpError, readJson, sendJson } = require('./http');
const { createRoutes } = require('./routes');
const { createService } = require('./service');
const { createStore } = require('./store');

const PAGES = { '/': ['index.html', 'text/html'], '/page.js': ['page.js', 'text/javascript'] };

// Builds the server without starting it.
function createApp({ now = () => new Date(), plants = samplePlants(toDay(now())) } = {}) {
  const routes = new Map(Object.entries(createRoutes(createService(createStore(plants), now))));

  async function handle(req, res) {
    const { pathname, searchParams } = new URL(req.url, 'http://localhost');
    if (req.method === 'GET' && PAGES[pathname]) {
      const [file, type] = PAGES[pathname];
      res.writeHead(200, { 'content-type': `${type}; charset=utf-8` });
      res.end(fs.readFileSync(path.join(__dirname, 'public', file)));
      return;
    }
    const [, id] = pathname.match(/\/(\d+)(?:\/|$)/) || [];
    const run = routes.get(`${req.method} ${id ? pathname.replace(id, ':id') : pathname}`);
    if (!run) throw new HttpError(404, 'This address does not exist');
    const body = req.method === 'POST' ? await readJson(req) : {};
    sendJson(res, req.method === 'POST' && !id ? 201 : 200, run({ id: Number(id), query: searchParams, body }));
  }

  return http.createServer(async (req, res) => {
    try {
      await handle(req, res);
    } catch (error) {
      if (!(error instanceof HttpError)) console.error(error);
      sendJson(res, error.status || 500, { error: error.status ? error.message : 'Unexpected error' });
    }
  });
}

module.exports = { createApp };
