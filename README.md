# IncidentDesk

A small incident tracker for engineering teams, built with the MERN stack.

**[Try the live demo](https://incident-desk-5qf0.onrender.com)** with made-up incidents. You get your own copy, so change anything. It runs on a free host that sleeps when nobody is using it, so the first visit can take about a minute.

When a service breaks, the facts usually end up scattered across chat messages. IncidentDesk keeps them in one place: what broke, how severe it is, who owns it, what was tried and when, what the root cause was, and how long the fix took.

## Features

- **Report an incident** with a title, description, service, severity (SEV1 to SEV4), owner and start time.
- **Follow a defined workflow:** open, investigating, monitoring, resolved. A resolved incident can be reopened.
- **Require a root cause** before an incident can be resolved.
- **Keep a timeline:** status changes are recorded automatically and responders add notes.
- **Find incidents** by searching title, service or owner, filtering by status and severity, sorting by start time (newest or oldest first), and paging through results. Filters are kept in the URL, so a filtered view can be shared.
- **Copy a summary** of an incident as plain text, ready to paste into a chat or a ticket. It includes the root cause once the incident is resolved.
- **See a dashboard** that takes the colour of the worst active incident, with a board of active incidents by status, the average time to resolve, and the most affected services in the last 30 days.
- **Edit or delete** an incident, with a confirmation step before deleting.
- **Use it anywhere:** the layout adapts to phones, follows the system's light or dark theme, and works with a keyboard alone.

## Screenshots

![Dashboard](docs/screenshots/dashboard.png)

![Incident detail with timeline](docs/screenshots/incident-detail.png)

![Incident list in the dark theme](docs/screenshots/incident-list.png)

| Report form | Incident list on a phone |
| --- | --- |
| ![Report form](docs/screenshots/report-form.png) | ![Incident list on a phone](docs/screenshots/incident-list-phone.png) |

## Technologies

| Layer | Tools |
| --- | --- |
| Frontend | React 19, React Router 7, Vite, plain CSS, Archivo font (self-hosted) |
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

The interface follows a small design system, described in [docs/design-system.md](docs/design-system.md).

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

## Public demo

`DEMO_MODE=true` makes the app safe to put online without a login:

- Each visitor gets a private copy of the sample incidents, found by a random cookie. Every query is limited to that copy, and a query outside one is refused.
- A copy is replaced after two hours, and allows 200 changes. The app keeps at most 200 copies and removes the oldest first.

The `Dockerfile` builds this demo: the app and a throwaway MongoDB in one container, which starts empty each time. It is not meant for real data.

```bash
docker build -t incident-desk-demo .
docker run --rm -p 10000:10000 incident-desk-demo
```

## Testing

```bash
npm test
npm run lint
```

MongoDB must be running (`docker compose up -d`). The API tests use a real MongoDB, but each test file creates its own database with a random name and drops it afterwards, so your data is not touched. Set `TEST_MONGODB_URI` to use a server other than `localhost:27017`.

The tests cover each workflow, validation failures, search and filters, status rules (including two simultaneous updates), dashboard numbers, database outages, and that demo visitors cannot see or change each other's data. GitHub Actions also builds the demo container and uses it with 512 MB of memory, the size of a free host.

The React screens were checked in a real browser during development: reporting, updating, resolving, reopening, deleting, search and filters, error states, and page widths from 320px to 1280px. The pages were also scanned with axe-core in the light and dark themes, which found no accessibility violations. Those browser checks are not part of the repository.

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

- There is no login. Outside demo mode, names are typed by the user, so this is only suitable for a trusted, private network.
- There is no rate limiting.
- Screens do not update live; reload to see another person's changes.
- A status change made from an out-of-date screen still goes through if that step is still allowed. The server compares the status with the one it has just read, not with the one the user was looking at.
- Edits to the title, severity and other details are not recorded in the timeline, and if two people edit at once the last save wins.
- The start time cannot be changed after reporting.
- The timeline has no size limit and is loaded in full.
- The React components have no automated tests.

## AI development experience

The first version of this application was generated with Claude Code (Anthropic). After that, I used Code0 for the four tasks below. The final redesign of the interface (layout, colours, dark theme and phone view) was also done with Claude Code, not Code0. For the code changes, Code0 proposed a plan or listed the gaps first, then made the change on a separate branch. Claude Code suggested the tasks and prompts, reviewed each result, and ran the checks listed under "What was verified", except where it says that I checked something myself.

| # | Task | How Code0 helped | What was verified | Outcome |
| --- | --- | --- | --- | --- |
| 1 | **Understand the application:** trace what happens when a user resolves an incident | Explained the flow file by file, from the React button to the MongoDB update and back, and what happens when two people change the status at once. It pointed out that a change made from an out-of-date screen is not always caught. | Compared the explanation with the code. It was correct, but left out some error responses (such as 413 for a request that is too large). In a browser, resolving sent one `PATCH` request that returned 200, and a step that was no longer allowed was refused in a second, out-of-date tab. The final update only checks that the status has not changed, not every field. I also explained this flow in my own words, including why the server must check status changes itself. | No code change. The out-of-date screen problem is now listed under Known limitations. |
| 2 | **Extend the API and list page:** sort incidents by newest or oldest first | Planned the change, then added the validation, the database sort, the dropdown and three API tests. | Claude Code reviewed the diff. I checked the page myself in Chrome: with "Oldest first" the six sample incidents ran from 6 to 22 December, and the order was the same after a refresh. `?sort=abc` returned a 400 error that names the allowed values. The sort also uses `_id` as a tie-breaker: without it, two incidents with the same start time could swap places between pages, so one could appear twice or be skipped. | Merged. Code0 had not updated this README, so that was done in a separate commit. |
| 3 | **Build a component:** the "Copy summary" button | Planned and built a text function and a separate button component, including the "Copied" message and an error when the clipboard is not available. | Reviewed the code. In a browser, copied an open and a resolved incident: only the resolved one included a root cause. The error appeared when the clipboard was missing or blocked. | Merged. It has no automated test, because the client has no test setup. |
| 4 | **Write tests:** editing an incident | Listed which behaviours of the edit route were not tested, then added five tests: status and start time cannot be edited, the 120-character title limit (two tests), and an unknown id. | Loosened the validation rule on purpose: the status and start-time tests failed, as they should. After undoing that, all 38 tests passed. | Merged. The API now has 38 tests. Code0 also listed cases that are still untested, such as an invalid severity in an edit. |
