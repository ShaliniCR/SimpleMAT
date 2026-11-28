# Implementation Plan: Meeting Action Tracker (MAT)

**Branch**: `001-meeting-action-tracker` | **Date**: 2026-11-28 | **Spec**: [spec.md](./spec.md)

## Summary
A React single-page app talks to a small FastAPI REST API. The API keeps meetings and tasks in a
Python dict in memory, so every browser sees the same data. The UI reuses the mockup's styles and
layout. The frontend is deployed to Vercel and the backend to Render.

## Technical Context
- **Frontend**: React 18 + Vite, plain CSS (copied from the mockup), native HTML5 drag-and-drop, `fetch`. No router (a `view` state value picks the screen), no state library.
- **Backend**: Python 3.11+, FastAPI, Uvicorn, Pydantic models. In-memory store (`dict`) with a lock-free single process.
- **Storage**: None beyond process memory. Lost on restart (accepted by constitution II).
- **Testing**: Manual run of the demo scenario + a smoke script against the API (`curl`).
- **Target**: Modern desktop and mobile browsers.
- **Config**: Frontend reads `VITE_API_BASE_URL` (default `http://localhost:8000`). Backend reads `ALLOWED_ORIGINS` (comma-separated; default `*`).

## Constitution Check
| Principle | How the plan complies |
|---|---|
| I. Keep it simple | 1 backend file, ~4 frontend files, no router/state/DnD libraries |
| II. Demo only | In-memory store, no DB, no auth hardening |
| III. Data in backend | All meetings/tasks fetched from API; only the typed name goes in `localStorage` |
| IV. No auth/roles | API has no auth; names are plain strings, compared exactly |
| V. Mockup is contract | CSS and markup structure taken from the mockup |
| VI. Spec first | Changes go to spec.md before code |

## Project Structure
```
mat-app/
├── docs/                      BRD + mockup
├── .specify/memory/constitution.md
├── specs/001-meeting-action-tracker/  spec.md, plan.md, tasks.md
├── backend/
│   ├── main.py                FastAPI app + in-memory store
│   └── requirements.txt
├── frontend/
│   ├── index.html
│   ├── package.json, vite.config.js
│   └── src/
│       ├── main.jsx
│       ├── App.jsx            all screens
│       ├── api.js             fetch wrapper using VITE_API_BASE_URL
│       └── styles.css         from mockup
├── render.yaml                Render blueprint for the backend
└── README.md
```

## Data Model
```
Meeting { id: "M001", title: str, date: "YYYY-MM-DD", createdBy: str,
          attendees: [str], tasks: [Task] }
Task    { id: "T001", meetingId: "M001", title: str, assignedTo: str,
          status: "To Do" | "In Progress" | "Completed" }
```
IDs come from counters (`M001`, `T001`, …). Dates are stored as ISO strings and shown as
"10 September 2026" by the frontend. Tasks are embedded in their meeting for simple reads.

## API Contract (base path `/api`)
| Method | Path | Body | Returns | Notes |
|---|---|---|---|---|
| GET | `/api/health` | – | `{status:"ok"}` | Used to wake Render |
| GET | `/api/meetings` | – | `[Meeting]` | All meetings, with tasks |
| POST | `/api/meetings` | `{title, date, attendees[], createdBy}` | `Meeting` (201) | 422 if title/date/createdBy blank |
| GET | `/api/meetings/{id}` | – | `Meeting` | 404 if unknown |
| POST | `/api/meetings/{id}/tasks` | `{title, assignedTo}` | `Task` (201) | status = "To Do"; 422 if title blank |
| PATCH | `/api/tasks/{id}` | `{status}` | `Task` | 422 if status invalid |
| GET | `/api/tasks?assignee=Name` | – | `[Task + meetingTitle]` | Exact name match |

Filtering for Previous Meetings (attendee or creator) is done in the frontend from `GET /api/meetings`;
the calendar shows all meetings.

## Frontend Screens (state `view`)
- `name` → Name entry (quick chips Sheba / Rahul / John)
- `calendar` → month grid built from `year`/`month` state; prev/next buttons; "+ New Meeting"
- create modal (overlay) → title, native date input, attendee tags
- `meeting` → details + add-task form + clickable status chips
- `mytasks` → 3 columns; drag sets status via PATCH, then reloads
- `previous` → list sorted by date desc

Each screen re-fetches from the API when it opens, so data from other browsers appears on navigation.

## Deployment
- **Render** (backend): Web Service, root dir `backend`, build `pip install -r requirements.txt`,
  start `uvicorn main:app --host 0.0.0.0 --port $PORT`, env `ALLOWED_ORIGINS=https://<app>.vercel.app`.
  Provided as `render.yaml`.
- **Vercel** (frontend): root dir `frontend`, framework Vite, env `VITE_API_BASE_URL=https://<api>.onrender.com`.
- Render free tier sleeps: first request can take ~1 minute and data will have reset (documented in README).

## Complexity Tracking
None. No principle violations.
