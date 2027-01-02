# Plant reminders

A shared house has a lot of plants and nobody remembers who watered what. This app lists the plants that need water. It runs on a small computer in the hallway. Data is kept in memory, so a restart brings back the sample plants.

```
node server.js          # http://localhost:4500, or set PORT
node --test             # the tests of this project, in app.test.js
```

Node 22, no packages.

## Files

| File | What it does |
|---|---|
| `server.js` | Starts the app |
| `app.js` | Builds the server and finds the handler for a request |
| `routes.js` | The API addresses |
| `service.js` | The rules below |
| `store.js` | Keeps the plants |
| `dates.js` | Work with `YYYY-MM-DD` dates |
| `http.js` | JSON in and out, errors with an HTTP status |
| `data.js` | Sample plants |
| `public/` | The page |

`createApp({ now, plants })` in `app.js` builds a server without starting it. `now` is a function that returns the current `Date`, and `plants` are the plants to start with. Tests use both.

## Words

- **Today** is the current day in UTC. All dates are `YYYY-MM-DD`.
- A plant is **due** `everyDays` days after it was last watered. If it is snoozed until a later day than that, it is due on that later day.
- A plant is **late** when it was due before today. This is always about today, whichever date somebody is looking at: a plant that is due tomorrow is on the list for next week, but it is not late.

## API

| Request | Answer |
|---|---|
| `GET /api/reminders?date=` | `{ date, reminders }`: every plant that is due on that date or before it. Without a date, today |
| `GET /api/plants?page=` | `{ page, pages, total, plants }`: all plants by name, five on a page. Without a page, page 1. A page after the last one is empty |
| `POST /api/plants` with `name`, `room`, `everyDays` | `201` and the new plant, with the next `id`. It counts as watered today |
| `DELETE /api/plants/:id` | The plant that was removed |
| `POST /api/plants/:id/water` | The plant: watered today, not snoozed any more |
| `POST /api/plants/:id/snooze` with `days` | The plant: snoozed until `days` days after today |

A plant:

```json
{
  "id": 3, "name": "Fern", "room": "Bathroom", "everyDays": 4,
  "lastWatered": "2026-03-01", "snoozedUntil": null, "dueOn": "2026-03-05"
}
```

A reminder:

```json
{ "plantId": 3, "name": "Fern", "room": "Bathroom", "dueOn": "2026-03-05", "late": false }
```

Rules:

- Reminders are in order of `dueOn`, and by name on the same day.
- An `id` belongs to one plant for ever. It is not used again after the plant is removed.
- A request changes only the plant it names.
- `everyDays` is a whole number from 1 to 60, `days` is a whole number from 1 to 14.
- Missing or impossible values (also a date such as `2026-02-30` or a page below 1) give `400`, an unknown `id` gives `404`. A refused request changes nothing. The answer is `{ "error": "..." }`.
