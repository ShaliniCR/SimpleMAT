# Tasks: Meeting Action Tracker (MAT)

**Input**: [spec.md](./spec.md), [plan.md](./plan.md)
Format: `- [ ] T### [P?] [Story] Description (file)` — `[P]` = can run in parallel.

## Phase 1: Setup
- [ ] T001 Create `backend/` with `requirements.txt` (fastapi, uvicorn) (backend/requirements.txt)
- [ ] T002 [P] Scaffold Vite + React app in `frontend/` (frontend/package.json, vite.config.js, index.html, src/main.jsx)
- [ ] T003 [P] Copy mockup CSS into `frontend/src/styles.css` and add small additions (error banner, month nav buttons)

## Phase 2: Foundational (blocks all stories)
- [ ] T004 FastAPI app with CORS from `ALLOWED_ORIGINS`, in-memory store, ID counters, `/api/health` (backend/main.py)
- [ ] T005 Pydantic models: MeetingIn, TaskIn, StatusIn with required-field validation (backend/main.py)
- [ ] T006 [P] `api.js` fetch wrapper using `VITE_API_BASE_URL`, JSON errors surfaced as messages (frontend/src/api.js)
- [ ] T007 App shell: top bar with brand, 3 nav buttons, person avatar + "Not you? Switch"; `view` state (frontend/src/App.jsx)

## Phase 3: US1 Enter my name (P1)
- [ ] T008 [US1] Name entry screen with Continue, Enter key, quick-name chips, required check (App.jsx)
- [ ] T009 [US1] Persist current name in `localStorage`; Switch clears it (App.jsx)

## Phase 4: US2 Shared calendar (P1)
- [ ] T010 [US2] `GET /api/meetings` endpoint (backend/main.py)
- [ ] T011 [US2] Month grid for current month with leading/trailing days, today highlight, prev/next (App.jsx)
- [ ] T012 [US2] Meeting pills on dates; click pill → details; click empty day → create modal with date (App.jsx)

## Phase 5: US3 Create meeting (P1)
- [ ] T013 [US3] `POST /api/meetings` with creator + attendee fallback (backend/main.py)
- [ ] T014 [US3] Create Meeting modal: title, date, tags add/remove/dedupe, Cancel, validation message (App.jsx)

## Phase 6: US4 Meeting details & tasks (P1)
- [ ] T015 [US4] `GET /api/meetings/{id}`, `POST /api/meetings/{id}/tasks`, `PATCH /api/tasks/{id}` (backend/main.py)
- [ ] T016 [US4] Details screen: header, count chip, attendee avatars, task rows, back link, empty state (App.jsx)
- [ ] T017 [US4] "+ Add Task" form with attendee select; status chip click cycles status (App.jsx)

## Phase 7: US5 My Tasks (P1)
- [ ] T018 [US5] `GET /api/tasks?assignee=` exact match with meetingTitle (backend/main.py)
- [ ] T019 [US5] Three-column board, drag-and-drop → PATCH status → reload; card click opens meeting (App.jsx)

## Phase 8: US6 Previous Meetings (P2)
- [ ] T020 [US6] List meetings where person is attendee/creator, newest first, with task count (App.jsx)

## Phase 9: Polish & Deploy
- [ ] T021 [P] Mobile layout rules (stacked board, wrapping nav) (styles.css)
- [ ] T022 [P] `render.yaml` blueprint for backend (render.yaml)
- [ ] T023 [P] `frontend/.env.example` with `VITE_API_BASE_URL`
- [ ] T024 README: run locally, deploy steps, Render sleep note, AI agent used (README.md)
- [ ] T025 Run the demo scenario (spec SC-001) against local servers

## Dependencies
Setup → Foundational → US1 → US2 → US3 → US4 → US5 → US6 → Polish. Backend endpoint tasks within a
story can be done before the matching UI task.
