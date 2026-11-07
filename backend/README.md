# Dhikr API

A mock backend for a dhikr counter web app, built on `json-server@0.17` (nested routes like `/users/1/dhikrs`) with a small `server.js` that adds timestamps, validation and counting actions.

Runs from this folder with no database install and no admin rights. Data lives in `db.json`.

## Run

```bash
npm install
npm start                 # http://localhost:3000
DELAY=800 npm start       # simulate slow network (ms) to test loading states
PORT=4000 npm start       # different port
npm run reset-db          # restore db.json from db.seed.json
```

On Windows (cmd): `set DELAY=800 && npm start`. PowerShell: `$env:DELAY=800; npm start`.

## Data model

**user**: `id, name, username, email, avatar, settings { theme, haptics, sound, dailyGoal }, createdAt, editedAt`

**dhikr**: `id, userId, title, target, value, priority, pinned, createdAt, editedAt, lastCountedAt`

- `pinned`: manual pin, set by the user.
- `priority`: usage ranking, raised automatically by `increment`.
- `editedAt`: changes only when the dhikr itself is edited (title, target, pinned, ...). Counting does **not** touch it.
- `lastCountedAt`: updated on every count. `null` if never counted.

## Routes

| Method | URL | Notes |
| --- | --- | --- |
| GET | `/users`, `/users/1` | |
| POST | `/users` | `name` required; default settings are filled in |
| PATCH / PUT | `/users/1` | `settings` is merged, not replaced |
| DELETE | `/users/1` | also deletes that user's dhikrs |
| GET | `/users/1/dhikrs` | nested list |
| POST | `/users/1/dhikrs` | `title` and `target` required; `userId` comes from the URL |
| GET | `/dhikrs/5` | |
| PATCH / PUT | `/dhikrs/5` | edit any field; `id`, `userId`, `createdAt`, `lastCountedAt` are ignored if sent |
| DELETE | `/dhikrs/5` | |
| POST | `/dhikrs/5/increment` | body optional: `{ "by": 3 }`. Raises `value` and `priority` by `by`, sets `lastCountedAt` |
| POST | `/dhikrs/5/reset` | sets `value` to 0 (priority is kept) |

Validation errors return `400 { "error": "..." }`, unknown ids return `404`.

### Sorting, filtering, paging (built into json-server)

```
/users/1/dhikrs?_sort=pinned,priority&_order=desc,desc   pinned first, then most used
/users/1/dhikrs?_sort=lastCountedAt&_order=desc          recently used first
/users/1/dhikrs?pinned=true                              only pinned
/users/1/dhikrs?title_like=subhan                        search by title
/users/1/dhikrs?_page=1&_limit=10                        paging
```

## Frontend examples

```js
const API = "http://localhost:3000";
const json = { "Content-Type": "application/json" };

// list (pinned first, then most used)
const dhikrs = await fetch(`${API}/users/1/dhikrs?_sort=pinned,priority&_order=desc,desc`).then(r => r.json());

// create
await fetch(`${API}/users/1/dhikrs`, {
  method: "POST", headers: json,
  body: JSON.stringify({ title: "Salawat", target: 100 }),
});

// count (+1, or +n)
await fetch(`${API}/dhikrs/5/increment`, { method: "POST", headers: json, body: JSON.stringify({ by: 1 }) });

// edit name / target
await fetch(`${API}/dhikrs/5`, {
  method: "PATCH", headers: json,
  body: JSON.stringify({ title: "Subhanallah", target: 100 }),
});

// pin / unpin
await fetch(`${API}/dhikrs/5`, { method: "PATCH", headers: json, body: JSON.stringify({ pinned: true }) });

// reset the counter
await fetch(`${API}/dhikrs/5/reset`, { method: "POST" });

// delete
await fetch(`${API}/dhikrs/5`, { method: "DELETE" });

// change a user setting (merged, other settings stay)
await fetch(`${API}/users/1`, { method: "PATCH", headers: json, body: JSON.stringify({ settings: { theme: "light" } }) });
```

## Moving to a real backend later

Keep the same URLs, field names and response shapes (including the `increment` and `reset` actions), and the frontend code carries over unchanged.
