// Every API address. `id` is the number in the address, if there is one.
function createRoutes(service) {
  return [
    { method: 'GET', pattern: /^\/api\/items$/, run: ({ query }) => service.listItems(query) },
    { method: 'POST', pattern: /^\/api\/items$/, status: 201, run: ({ body }) => service.addItem(body) },
    { method: 'GET', pattern: /^\/api\/items\/(\d+)$/, run: ({ id }) => service.getItem(id) },
    { method: 'PATCH', pattern: /^\/api\/items\/(\d+)$/, run: ({ id, body }) => service.moveItem(id, body) },
    { method: 'GET', pattern: /^\/api\/items\/(\d+)\/contact$/, run: ({ id }) => service.getContact(id) },
    { method: 'POST', pattern: /^\/api\/items\/(\d+)\/claim$/, run: ({ id, body }) => service.claimItem(id, body) },
    { method: 'POST', pattern: /^\/api\/items\/(\d+)\/reopen$/, run: ({ id }) => service.reopenItem(id) },
  ];
}

module.exports = { createRoutes };
