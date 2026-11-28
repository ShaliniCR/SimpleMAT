"""Meeting Action Tracker API: FastAPI with an in-memory store (data resets on restart)."""
import os
from typing import Literal

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, field_validator

app = FastAPI(title="Meeting Action Tracker API")

origins = [o.strip().rstrip("/") for o in os.getenv("ALLOWED_ORIGINS", "*").split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_methods=["*"],
    allow_headers=["*"],
)

Status = Literal["To Do", "In Progress", "Completed"]

# ---- in-memory store ----
meetings: dict[str, dict] = {}
counters = {"meeting": 0, "task": 0}


def next_id(kind: str, prefix: str) -> str:
    counters[kind] += 1
    return f"{prefix}{counters[kind]:03d}"


def find_task(task_id: str) -> dict | None:
    for m in meetings.values():
        for t in m["tasks"]:
            if t["id"] == task_id:
                return t
    return None


def require_text(v: str) -> str:
    v = (v or "").strip()
    if not v:
        raise ValueError("is required")
    return v


# ---- request models ----
class MeetingIn(BaseModel):
    title: str
    date: str  # YYYY-MM-DD
    createdBy: str
    attendees: list[str] = []

    _req = field_validator("title", "date", "createdBy")(require_text)


class TaskIn(BaseModel):
    title: str
    assignedTo: str

    _req = field_validator("title", "assignedTo")(require_text)


class StatusIn(BaseModel):
    status: Status


# ---- routes ----
@app.get("/")
def root():
    return {"app": "Meeting Action Tracker API", "health": "/api/health", "docs": "/docs"}


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/meetings")
def list_meetings():
    return list(meetings.values())


@app.post("/api/meetings", status_code=201)
def create_meeting(body: MeetingIn):
    attendees: list[str] = []
    for name in body.attendees:
        name = name.strip()
        if name and name not in attendees:
            attendees.append(name)
    if not attendees:
        attendees = [body.createdBy]
    meeting = {
        "id": next_id("meeting", "M"),
        "title": body.title,
        "date": body.date,
        "createdBy": body.createdBy,
        "attendees": attendees,
        "tasks": [],
    }
    meetings[meeting["id"]] = meeting
    return meeting


@app.get("/api/meetings/{meeting_id}")
def get_meeting(meeting_id: str):
    if meeting_id not in meetings:
        raise HTTPException(404, "Meeting not found")
    return meetings[meeting_id]


@app.post("/api/meetings/{meeting_id}/tasks", status_code=201)
def add_task(meeting_id: str, body: TaskIn):
    meeting = meetings.get(meeting_id)
    if not meeting:
        raise HTTPException(404, "Meeting not found")
    task = {
        "id": next_id("task", "T"),
        "meetingId": meeting_id,
        "title": body.title,
        "assignedTo": body.assignedTo,
        "status": "To Do",
    }
    meeting["tasks"].append(task)
    return task


@app.patch("/api/tasks/{task_id}")
def update_task_status(task_id: str, body: StatusIn):
    task = find_task(task_id)
    if not task:
        raise HTTPException(404, "Task not found")
    task["status"] = body.status
    return task


@app.get("/api/tasks")
def tasks_for(assignee: str):
    return [
        {**t, "meetingTitle": m["title"]}
        for m in meetings.values()
        for t in m["tasks"]
        if t["assignedTo"] == assignee
    ]
