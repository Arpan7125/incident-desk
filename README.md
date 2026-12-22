# IncidentDesk

A small incident tracker for engineering teams, built with the MERN stack.

When a service breaks, the facts usually end up scattered across chat messages. IncidentDesk keeps them in one place: what broke, how severe it is, who owns it, what was tried and when, what the root cause was, and how long the fix took.

## Features

- **Report an incident** with a title, description, service, severity (SEV1 to SEV4), owner and start time.
- **Follow a defined workflow:** open, investigating, monitoring, resolved. A resolved incident can be reopened.
- **Require a root cause** before an incident can be resolved.
- **Keep a timeline:** status changes are recorded automatically and responders add notes.
- **Find incidents** by searching title, service or owner, filtering by status and severity, sorting by start time (newest or oldest first), and paging through results. Filters are kept in the URL, so a filtered view can be shared.
- **See a dashboard** with active incidents, average time to resolve, and the most affected services in the last 30 days.
- **Edit or delete** an incident, with a confirmation step before deleting.

## Screenshots

![Dashboard](docs/screenshots/dashboard.png)

![Incident detail with timeline](docs/screenshots/incident-detail.png)

| Incident list | Report form |
| --- | --- |
| ![Incident list](docs/screenshots/incident-list.png) | ![Report form](docs/screenshots/report-form.png) |

## Technologies

| Layer | Tools |
| --- | --- |
| Frontend | React 19, React Router 7, Vite, plain CSS |
| Backend | Node.js, Express 5, Zod, Helmet, CORS |
| Database | MongoDB 7 with Mongoose 9 |
| Testing | Vitest, Supertest |
| Tooling | npm workspaces, ESLint, Docker Compose, GitHub Actions |

## Architecture

```
React (client)  ──HTTP/JSON──▶  Express (server)  ──Mongoose──▶  MongoDB

server request flow:
route → validate (Zod) → controller → service → model
                  any error ──▶ one error handler
```

```
server/src
  config/        environment variables and the database connection
  constants/     severities, statuses and allowed status changes
  models/        Mongoose schema
  validation/    Zod schemas for request bodies, ids and queries
  middleware/    validation, database check, error handling
  routes/        URL to controller mapping
  controllers/   HTTP requests and responses
  services/      business rules and database queries
client/src
  api/           the only place that calls fetch
  hooks/         data loading and the remembered user name
  components/    reusable UI pieces
  pages/         one component per screen
  utils/         date and duration formatting
```

Design decisions:

- **The server owns the rules.** The client only decides which buttons to show; the API rejects any status change the workflow does not allow.
- **No lost updates on status.** The update matches on the status that was just read, so when two people act at once one of them gets a `409` instead of overwriting the other.
- **The timeline is embedded** in the incident document, because it is always read together with the incident.

## Setup

You need Node.js 22.12 or newer, and MongoDB (through Docker, a local install, or a free MongoDB Atlas cluster).

```bash
git clone https://github.com/Arpan7125/incident-desk.git
cd incident-desk
npm install
```

Start MongoDB with Docker:

```bash
docker compose up -d
```

To use Atlas or another server instead, copy `server/.env.example` to `server/.env` and set `MONGODB_URI`.

## Running the application

Optionally add sample incidents:

```bash
npm run seed
```

Development, with automatic reload:

```bash
npm run dev
```

Open http://localhost:5173. The API runs on http://localhost:5000.

Production build, where Express serves both the API and the built React app from port 5000:

```bash
npm run build
npm start
```

## Testing

```bash
npm test
npm run lint
```

MongoDB must be running (`docker compose up -d`). The API tests use a real MongoDB, but each test file creates its own database with a random name and drops it afterwards, so your data is not touched. Set `TEST_MONGODB_URI` to use a server other than `localhost:27017`.

The tests cover each workflow, validation failures, search and filters, status rules (including two simultaneous updates), dashboard numbers and database outages.

The React screens were checked in a real browser during development: reporting, updating, resolving, reopening, deleting, search and filters, error states, and a 390px wide mobile view. Those browser checks are not part of the repository.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Server and database status |
| GET | `/api/stats` | Dashboard numbers |
| GET | `/api/incidents` | List. Query: `search`, `status`, `severity`, `sort`, `page`, `limit` |
| POST | `/api/incidents` | Report an incident |
| GET | `/api/incidents/:id` | One incident with its timeline |
| PATCH | `/api/incidents/:id` | Edit details |
| PATCH | `/api/incidents/:id/status` | Change status: `status`, `author`, `rootCause` |
| POST | `/api/incidents/:id/notes` | Add a note: `message`, `author` |
| DELETE | `/api/incidents/:id` | Delete |

Errors share one shape:

```json
{ "error": { "message": "Some fields are not valid", "details": [{ "field": "title", "message": "Title is required" }] } }
```

Status codes used: `400` invalid input, `404` not found, `409` status change not allowed, `413` body too large, `503` database unavailable, `500` unexpected error.

## Known limitations

- There is no login. Names are typed by the user, so this is only suitable for a trusted, private network.
- There is no rate limiting.
- Screens do not update live; reload to see another person's changes.
- Edits to the title, severity and other details are not recorded in the timeline, and if two people edit at once the last save wins.
- The start time cannot be changed after reporting.
- The timeline has no size limit and is loaded in full.
- The React components have no automated tests.

## AI development experience

<!-- ARPAN: fill this in from what you actually did with Code0, then delete this comment. -->

The first version of this application was generated with Claude Code (Anthropic). I then used Code0 for the tasks below and checked each result myself.

| # | Task | How Code0 helped | What I verified | Outcome |
| --- | --- | --- | --- | --- |
| 1 | _to fill_ | | | |
| 2 | _to fill_ | | | |
| 3 | _to fill_ | | | |
