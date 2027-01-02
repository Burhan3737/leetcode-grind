# Lost and found

The front desk of a student building uses this small app to keep track of things that people hand in. It runs on the desk computer. Data is kept in memory, so a restart brings back the sample items.

```
node server.js          # http://localhost:4400, or set PORT
node --test             # the tests of this project, in app.test.js
```

Node 22, no packages.

## Files

| File | What it does |
|---|---|
| `server.js` | Starts the app |
| `app.js` | Builds the server: pages, JSON in and out, errors |
| `routes.js` | The list of API addresses |
| `service.js` | The rules below |
| `store.js` | Keeps the items |
| `errors.js` | An error with an HTTP status |
| `data.js` | Sample items |
| `public/` | The page |

`createApp({ now, items })` in `app.js` builds a server without starting it. `now` is a function that returns the current `Date`, and `items` are the items to start with. Tests use both.

## Items

```json
{
  "id": 3,
  "title": "Black umbrella",
  "category": "Umbrellas",
  "place": "Shelf B",
  "foundOn": "2026-03-04",
  "finderPhone": "*** 17",
  "status": "open",
  "claimedBy": null,
  "claimedOn": null
}
```

- `status` is `open` or `claimed`. `claimedBy` and `claimedOn` are `null` while an item is open.
- Dates are `YYYY-MM-DD`, in UTC.
- `finderPhone` is private. Every answer that contains an item shows only the last two digits. The full number stays on file, and the desk can look it up on the contact page to thank the finder, also after the item was claimed.

## API

| Request | Answer |
|---|---|
| `GET /api/items?category=&status=` | `{ total, items }`, newest `foundOn` first, then highest `id` first. Both filters are optional and can be combined |
| `GET /api/items/:id` | The item |
| `GET /api/items/:id/contact` | `{ id, finderPhone }` with the full number |
| `POST /api/items` with `title`, `category`, `place`, `finderPhone` | `201` and the new item, with the next `id`: open, found today |
| `PATCH /api/items/:id` with `place` | The item, in its new place |
| `POST /api/items/:id/claim` with `name` | The item: claimed by that person, today |
| `POST /api/items/:id/reopen` | The item: open again, without `claimedBy` and `claimedOn` |

Rules:

- People type categories by hand. The category filter ignores upper and lower case and spaces around the word, but the whole category has to match: `bag` does not find `Bags`. Answers show a category the way it was typed.
- An item can be claimed once. Claiming a claimed item gives `409`, and the first claim stays.
- Only a claimed item can be reopened. Reopening an open item gives `409`.
- A request changes only the item it names.
- A missing or empty text gives `400`, an unknown `id` gives `404`. A refused request changes nothing. The answer is `{ "error": "..." }`.
