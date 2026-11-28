# Meeting Action Tracker (MAT)

A small demo of a shared meeting and task tracker, built with **Spec-Driven Development** using
GitHub Spec Kit. You type a name (no login), create meetings on a shared calendar, add tasks for
attendees, and move your own tasks across a To Do / In Progress / Completed board.

- **Frontend:** React + Vite (`frontend/`) → Vercel
- **Backend:** Python FastAPI, in-memory store (`backend/`) → Render
- **AI agent used:** Claude Code (Claude Opus 5.5)

## Spec Kit artifacts
| Step | File |
|---|---|
| Constitution | [.specify/memory/constitution.md](.specify/memory/constitution.md) |
| Specification | [specs/001-meeting-action-tracker/spec.md](specs/001-meeting-action-tracker/spec.md) |
| Plan (tech, API, deploy) | [specs/001-meeting-action-tracker/plan.md](specs/001-meeting-action-tracker/plan.md) |
| Tasks | [specs/001-meeting-action-tracker/tasks.md](specs/001-meeting-action-tracker/tasks.md) |
| Inputs | [docs/](docs/) (BRD and HTML mockup) |

The git history has one commit per step.

## Run locally

Requirements: Python 3.11+ and Node.js 18+.

**Backend** (http://localhost:8000, API docs at `/docs`):
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate    macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

**Frontend** (http://localhost:5173):
```bash
cd frontend
npm install
npm run dev
```
The frontend calls `http://localhost:8000` by default. To point it elsewhere, copy
`frontend/.env.example` to `frontend/.env.local` and set `VITE_API_BASE_URL`.

To try the multi-person flow locally, open the app in two different browsers (or one normal and
one private window) and enter different names.

## API
| Method | Path | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/meetings` | All meetings (with tasks) |
| POST | `/api/meetings` | Create meeting `{title, date: "YYYY-MM-DD", createdBy, attendees[]}` |
| GET | `/api/meetings/{id}` | One meeting |
| POST | `/api/meetings/{id}/tasks` | Add task `{title, assignedTo}` (starts as "To Do") |
| PATCH | `/api/tasks/{id}` | Change status `{status: "To Do" \| "In Progress" \| "Completed"}` |
| GET | `/api/tasks?assignee=Name` | Tasks for one person (exact name match) |

## Deploy

**Backend on Render:** New → Web Service from this repo (or New → Blueprint using `render.yaml`).
- Root directory: `backend`
- Build command: `pip install -r requirements.txt`
- Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
- Environment: `ALLOWED_ORIGINS=https://<your-app>.vercel.app` (comma-separate several; `*` allows any)

**Frontend on Vercel:** Import the repo.
- Root directory: `frontend` (framework preset: Vite)
- Environment: `VITE_API_BASE_URL=https://<your-api>.onrender.com`
- Redeploy after changing the env var (Vite bakes it in at build time).

> **Note on Render's free tier:** the backend sleeps after ~15 minutes idle. The first request
> after that can take up to a minute, and because data is held in memory, **all meetings and tasks
> are reset** whenever the service sleeps or restarts. This is expected for this demo.

## Note on Windows Application Control
`frontend/package.json` overrides `rollup` with `@rollup/wasm-node`, because some Windows machines
block Rollup's unsigned native binary. The WASM build works the same everywhere, including Vercel.

## Demo check
1. Browser 1: enter **Sheba**, click **+ New Meeting**, create "Project Discussion" on 10 Sep 2026 with Sheba, Rahul, John.
2. Add tasks: Prepare presentation (Rahul), Design document (Sheba), Review presentation (John).
3. Browser 2: enter **Rahul**. Go to September 2026 on the calendar to see the meeting. My Tasks shows only his task.
4. Drag it To Do → In Progress → Completed.
5. Browser 1: open the meeting and see the task Completed. It also appears in Previous Meetings.
