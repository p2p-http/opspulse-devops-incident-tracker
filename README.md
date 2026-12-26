# OpsPulse — Smart DevOps Incident Tracker

**Live demo:** https://opspulse-devops-incident-tracker.onrender.com — click **Try Demo** for one-click access with sample data. (Free Render instance may take ~50 seconds to wake up on first load.)

OpsPulse helps a small DevOps team decide which production incident needs attention first. Every incident gets a clear **0–100 urgency score** with plain-English reasons, an SLA deadline, an owner, and suggested first checks — so triage takes seconds, not a meeting.

**Demo:** run locally (steps below) and click **Try Demo** — one click loads a demo account with 8 realistic sample incidents. Demo credentials after seeding: `demo@opspulse.dev` / `Demo@123`.

## Screenshots

### Dashboard — stats, charts and top urgent incidents
![OpsPulse dashboard](docs/screenshots/dashboard.png)

### Incidents — search, filters and urgency-sorted list
![OpsPulse incidents list](docs/screenshots/incidents.png)

### Incident details — explainable urgency score and suggested first checks
![OpsPulse incident details](docs/screenshots/incident-details.png)

## Features

- Register / login with JWT authentication, plus one-click demo login
- Create, view, edit and delete incidents: title, description, service, category, severity, status, assigned owner and SLA deadline
- Dashboard with total / open / in-progress / critical / resolved / SLA-at-risk counts, severity and status charts (Recharts), and top urgent incidents
- Search and filter incidents by status, severity and category
- Comments on each incident and an automatic activity timeline (created, status changed, comment added)
- Validation and error handling on both frontend and backend; users can only access their own incidents

## Explainable urgency score

The score is rule-based and transparent — no black box:

| Factor | Points |
|---|---|
| Severity | Critical 40 · High 30 · Medium 15 · Low 5 |
| Status | Open 20 · In Progress 12 · Resolved/Closed 0 |
| SLA pressure | Overdue 25 · due < 4h 20 · < 24h 12 · < 72h 5 |
| Age | +1 per full day open, max 15 |

Total is capped at 100; resolved/closed incidents score at most 10. Levels: 75–100 Critical, 50–74 High, 25–49 Medium, 0–24 Low. Every incident response includes `urgencyScore`, `urgencyLevel`, `urgencyReasons` (e.g. “Critical severity (+40)”, “SLA overdue (+25)”) and category-based `suggestedChecks` (e.g. for a database incident: check connection pool, slow queries, storage/replica health).

## Tech stack and architecture

- **Frontend:** React (Vite), React Router, Axios, Tailwind CSS v4, Recharts
- **Backend:** Node.js, Express, JWT (`jsonwebtoken`), `bcryptjs`, CORS, dotenv
- **Database:** MongoDB Atlas with Mongoose

```text
client/                  React frontend
  src/pages/             Login, Register, Dashboard, Incidents, IncidentForm, IncidentDetails
  src/components/        Layout, Badges
  src/context/           AuthContext (JWT in localStorage, demo login)
  src/api.js             Axios instance with auth interceptor
server/                  Express API
  config/db.js           MongoDB connection
  models/                User, Incident (comments + activity embedded)
  controllers/           authController, incidentController
  routes/                authRoutes, incidentRoutes
  middleware/            JWT auth, central error handler
  utils/                 urgency scoring, suggested checks
  seed.js                demo user + 8 sample incidents
```

## Run locally

Prerequisites: Node.js 18+ and a MongoDB Atlas cluster (free tier works).

```bash
# 1) Backend
cd server
npm install
cp .env.example .env
# Edit .env: set MONGO_URI to your Atlas connection string,
# JWT_SECRET to a long random string (e.g. `openssl rand -hex 32`),
# PORT=5001 and CLIENT_URL=http://localhost:5173
npm run seed     # creates demo user + 8 sample incidents
npm run dev      # API on http://localhost:5001

# 2) Frontend (new terminal)
cd client
npm install
npm run dev      # app on http://localhost:5173
```

Open http://localhost:5173 and click **Try Demo**, or register your own account.

Note: the API defaults to port 5001 because macOS AirPlay/AirTunes often occupies port 5000. If you change `PORT`, also update the fallback API URL in `client/src/api.js` or set `VITE_API_URL`.

## API

All incident routes require `Authorization: Bearer <token>`.

| Method | Route | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register (name, email, password) |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/demo` | One-click demo login (creates demo user if missing) |
| GET | `/api/auth/me` | Current user |
| GET | `/api/incidents` | List own incidents, urgency-sorted; filters: `search`, `status`, `severity`, `category` |
| POST | `/api/incidents` | Create incident |
| GET | `/api/incidents/stats/dashboard` | Dashboard counts, severity/status breakdown, top urgent |
| GET | `/api/incidents/:id` | One incident with urgency explanation |
| PUT | `/api/incidents/:id` | Update incident / change status |
| DELETE | `/api/incidents/:id` | Delete incident |
| POST | `/api/incidents/:id/comments` | Add comment |
| GET | `/api/health` | Health check |

## Testing performed

Manually tested end-to-end in the browser against MongoDB Atlas:

- Register a new account, login, logout, and one-click demo login
- Demo dashboard shows seeded stats (8 total, 4 open, 2 in progress, 2 critical, 2 resolved, 3 SLA at risk) and both charts
- Incident details show urgency score with reasons, suggested first checks, comments and activity timeline
- Create a new incident, add a comment, change its status, then delete it — all four worked
- Search/filter UI and overdue SLA highlighting on the incidents list
- Production build passes: `cd client && npm run build`
- Backend files syntax-checked with `node --check`; seed script verified against Atlas
- Automated urgency-score tests pass: `cd server && npm test` (4 tests — critical/overdue scoring, high/in-progress scoring, resolved cap, category suggested checks)

## Known limitations

- Single-user ownership model: no team invites, roles or sharing yet
- No email/Slack notifications on SLA breach
- Urgency score is rule-based by design (transparent), not ML-based
- Automated tests currently cover the urgency utility; API/UI testing was manual end-to-end as listed above
- Frontend bundle is large because of Recharts (build shows a chunk-size warning)

## How I used Code0 (CodeZero VS Code extension)

I used Frigga's Code0 extension for 5 development activities. For each one I verified the result myself with `git status`, builds and running the app — which mattered, because Code0's summaries were not always accurate.

1. **Project planning** — Asked Code0 to explain the scaffolded MERN structure and propose a backend layout for JWT auth + incident CRUD without editing files. *Verification:* I compared its plan with the actual folders and adopted the `config / models / controllers / routes / middleware / utils` split. *Outcome:* clean structure used throughout the backend.

2. **Backend implementation attempt** — Asked Code0 to implement the full backend in `server/` (models, auth, incident APIs, urgency utility, seed). *Verification:* Code0 reported success, but `npm run seed` failed with “Missing script: seed”, and later `git status` / `ls server` proved the claimed files and scripts were never actually applied locally. I also reviewed its design and caught that the `assignedTo` owner field was missing and the urgency score was a small unclear range instead of 0–100. *Outcome:* I rebuilt the backend with the corrected 0–100 scoring table, syntax-checked every file, fixed a MongoDB Atlas DNS lookup issue, seeded 8 incidents and verified the API running.

3. **Frontend auth foundation** — Asked Code0 to build the client foundation: Tailwind v4 setup, Axios API client with JWT interceptor, AuthContext, Login/Register pages with one-click demo, and protected routes. *Verification:* `git status` confirmed the new files and `npm run build` passed, but runtime testing exposed two bugs — the Tailwind `@import` was placed inside `:root` with leftover Vite starter CSS (UI rendered unstyled), and `register()` omitted the `name` field the API requires. I fixed both and re-tested registration in the browser. *Outcome:* working auth with demo login.

4. **Dashboard and incidents list** — Asked Code0 to build the dashboard (stat cards, Recharts charts, top urgent) and the incidents list with search/filters. *Verification:* the first pass was partial — `Incidents.jsx` and its routes were missing, Dashboard had a duplicate `useAuth` import, and Code0 invented non-existent Recharts components (`ResponsiveBarChart` / `ResponsivePieChart`). A follow-up task created the list but wrote the “Overdue” label as literal JSX inside a string. I fixed the imports, used `ResponsiveContainer` correctly, repaired the label, and rebuilt after each fix. *Outcome:* dashboard charts and filterable incidents list working with real seeded data.

5. **Debugging from runtime errors** — Used Code0-assisted code as the starting point while tracing real failures: registration failing because macOS AirTunes occupies port 5000 (moved API to 5001), and a white-screen dashboard crash caused by a hidden badge-demo block using unimported components. *Verification:* confirmed each root cause from terminal output (`curl` showed `Server: AirTunes`, grep found the unimported badges), applied fixes, rebuilt, and re-tested login, dashboard, details, create/comment/status/delete flows in the browser. *Outcome:* full app working end-to-end.

**What I learned:** Code0 is fast at generating a first version and useful for planning, but its summary can claim work that is not in the files. Checking `git status`, running the scripts, building, and testing in the browser caught every problem above — and fixing them is where most of my understanding of this codebase came from.

## Future work

- Team invites with roles and shared incident boards
- Email/Slack alerts when an SLA is about to breach
- Broader automated API/UI tests and CI
- Incident timeline export and SLA breach reports

---

