// REFERENCE SOLUTION. Do not read it before you have finished the tickets. NOTES.md explains every change.
// "GET /api/plants" -> what to do. `:id` stands for a number.
function createRoutes(service) {
  return {
    'GET /api/reminders': ({ query }) => service.listReminders({ date: query.get('date') }),
    'GET /api/plants': ({ query }) => service.listPlants({ page: query.get('page') || undefined }),
    'POST /api/plants': ({ body }) => service.addPlant(body),
    'DELETE /api/plants/:id': ({ id }) => service.removePlant(id),
    'POST /api/plants/:id/water': ({ id }) => service.waterPlant(id),
    'POST /api/plants/:id/snooze': ({ id, body }) => service.snoozePlant(id, body),
  };
}

module.exports = { createRoutes };
