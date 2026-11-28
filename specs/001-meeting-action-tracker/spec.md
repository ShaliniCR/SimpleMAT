# Feature Specification: Meeting Action Tracker (MAT)

**Feature Branch**: `001-meeting-action-tracker`
**Created**: 2026-11-28
**Status**: Draft
**Input**: `docs/Meeting-Action-Tracker-BRD.docx` and `docs/meeting-action-tracker-mockup.html`

## Why

Small groups need a frictionless way to schedule meetings, agree on attendees and track who is
doing what, without accounts, passwords or admin overhead. MAT is one shared workspace: people
type their name, and everything they create is visible to everyone else on any device.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Enter my name (Priority: P1)

As a person, I type my name and continue, so the app knows whose tasks to show me.
I can switch to a different name at any time.

**Why this priority**: Every other screen depends on knowing the current person.

**Independent Test**: Open the app, type "Sheba", press Continue, and see the calendar with "Sheba" in the top bar.

**Acceptance Scenarios**:
1. **Given** the welcome screen, **When** I type "Sheba" and press Continue (or Enter), **Then** I see the Shared Calendar and my name and initial in the top bar.
2. **Given** the welcome screen, **When** I press Continue with an empty name, **Then** nothing happens and the name field stays focused.
3. **Given** I am in the app, **When** I click "Not you? Switch", **Then** I return to the welcome screen with an empty name field.
4. **Given** the welcome screen, **When** I click a quick-name chip (Sheba, Rahul, John), **Then** I enter the app as that name.
5. **Given** I entered a name and reload the page, **Then** I stay signed in as that name.

---

### User Story 2 - See the shared calendar (Priority: P1)

As a person, I see a monthly calendar shared by everyone, with meetings shown on their dates,
so I know what is happening.

**Independent Test**: Create a meeting as one name, switch to another name, and see the same meeting on the calendar.

**Acceptance Scenarios**:
1. **Given** I entered my name, **Then** the calendar shows the current month, with today highlighted.
2. **Given** the calendar, **When** I click previous/next, **Then** the previous/next month is shown.
3. **Given** a meeting exists on a date, **Then** its title appears on that date for every person.
4. **Given** the calendar, **When** I click a meeting title, **Then** its Meeting Details open.
5. **Given** the calendar, **When** I click an empty date in the shown month, **Then** the Create Meeting pop-up opens with that date filled in.

---

### User Story 3 - Create a meeting (Priority: P1)

As a person, I create a meeting with a title, date and attendee names, so tasks can be tracked against it.

**Independent Test**: Click "+ New Meeting", fill title, date and attendees, press Create Meeting, and see Meeting Details.

**Acceptance Scenarios**:
1. **Given** the calendar, **When** I click "+ New Meeting", **Then** a Create Meeting pop-up opens with Meeting title, Date and Attendees, and my own name already added as an attendee tag.
2. **Given** the pop-up, **When** I type a name and press Add (or Enter), **Then** it appears as a tag; a duplicate name is ignored; clicking × on a tag removes it.
3. **Given** title and date are filled, **When** I press Create Meeting, **Then** the meeting is saved to the shared workspace, I am taken to its Meeting Details, and my name is recorded as creator.
4. **Given** title or date is empty, **When** I press Create Meeting, **Then** I am told both are required and nothing is saved.
5. **Given** the pop-up, **When** I press Cancel, **Then** it closes and nothing is saved.

---

### User Story 4 - Meeting details and tasks (Priority: P1)

As a person, I open a meeting and see its title, date, attendees and tasks, and I add tasks assigned to an attendee.

**Independent Test**: Open a meeting, add "Prepare presentation" assigned to Rahul, see it listed as To Do.

**Acceptance Scenarios**:
1. **Given** I open a meeting, **Then** I see title, date, a task count, attendee avatars and names, and the task list with each task's assignee and status.
2. **Given** Meeting Details, **When** I click "+ Add Task", **Then** a form with Task title and "Assign to" (a list of the meeting's attendees) appears.
3. **Given** the form with a title, **When** I press Add Task, **Then** the task is saved with status To Do and appears in the list.
4. **Given** the form with an empty title, **When** I press Add Task, **Then** nothing is saved.
5. **Given** a task in the list, **When** I click its status chip, **Then** its status moves to the next one (To Do → In Progress → Completed → To Do) and is saved.
6. **Given** Meeting Details, **When** I click "← Back to calendar", **Then** I return to the calendar.
7. **Given** a meeting has no tasks, **Then** I see "No tasks yet. Use "+ Add Task" to create one."

---

### User Story 5 - My Tasks board (Priority: P1)

As a person, I see only the tasks assigned to my name, in To Do / In Progress / Completed columns, and drag cards to change status.

**Independent Test**: As Rahul, open My Tasks, see only Rahul's tasks, drag one to Completed, and as Sheba see it Completed in the meeting.

**Acceptance Scenarios**:
1. **Given** I am "Rahul", **When** I open My Tasks, **Then** I see only tasks whose assignee is exactly "Rahul", across all meetings, each card showing task title and meeting title.
2. **Given** a card in To Do, **When** I drag it to In Progress, **Then** it moves there and the new status is saved to the shared workspace.
3. **Given** another person opens the related meeting afterwards, **Then** they see the updated status.
4. **Given** a column is empty, **Then** it shows "No tasks".
5. **Given** a card, **When** I click it, **Then** its meeting's details open.

---

### User Story 6 - Previous Meetings (Priority: P2)

As a person, I see a list of meetings I created or attend, with title, date and task count, and open any of them.

**Independent Test**: As Sheba, open Previous Meetings, see "Project Discussion — 10 September 2026 — 3 tasks", click it, see details.

**Acceptance Scenarios**:
1. **Given** meetings exist where I am an attendee or the creator, **Then** Previous Meetings lists each with title, date and task count, newest date first.
2. **Given** the list, **When** I click a meeting, **Then** its Meeting Details open.
3. **Given** no such meetings, **Then** I see "No meetings yet."

### Edge Cases
- Names are matched exactly as typed ("rahul" ≠ "Rahul"); leading/trailing spaces are trimmed.
- If the creator removes their own tag, the meeting still saves; if there are no attendees at all, the creator is used as the only attendee.
- If the shared service is unreachable or waking up, the screen shows a short error/loading message instead of breaking.
- Data is not kept when the shared service restarts (accepted for this demo).

## Requirements *(mandatory)*

### Functional Requirements
- **FR-001**: The app MUST identify a person only by a typed name (required). No password or role.
- **FR-002**: Top navigation MUST contain only Calendar, My Tasks and Previous Meetings, plus the current name and "Not you? Switch".
- **FR-003**: The calendar MUST show one month, support previous/next month, and show all meetings on their dates to everyone.
- **FR-004**: Creating a meeting MUST require a title and a date; attendees are free-text names shown as tags.
- **FR-005**: A meeting MUST store ID, title, date, created-by name, and attendee names.
- **FR-006**: A task MUST store ID, title, meeting ID, assignee name (one of the meeting's attendees), and status; new tasks start as To Do.
- **FR-007**: Status MUST be one of To Do, In Progress, Completed.
- **FR-008**: My Tasks MUST show only the current person's tasks in three columns and support drag-and-drop between columns to change status.
- **FR-009**: Previous Meetings MUST list the current person's meetings (attendee or creator) with title, date and task count.
- **FR-010**: All meetings and tasks MUST be stored centrally (not in the browser) so they are visible from other devices immediately (on the next screen load).
- **FR-011**: Anyone MAY add tasks to any meeting; tasks cannot be edited or deleted (status changes only).
- **FR-012**: The layout MUST work on desktop and mobile widths.

### Key Entities
- **Person**: just a name typed at entry; not stored separately.
- **Meeting**: ID, title, date, createdBy, attendees (list of names).
- **Task**: ID, title, meetingId, assignedTo, status.

## Success Criteria *(mandatory)*
- **SC-001**: The demo scenario (Sheba creates "Project Discussion" on 10 Sep 2026 with Sheba, Rahul, John; adds three tasks; Rahul in a second browser sees the meeting and only his task, drags it To Do → In Progress → Completed; Sheba then sees it Completed and the meeting is in Previous Meetings) works end to end.
- **SC-002**: A first-time person can create a meeting in under a minute without instructions.
- **SC-003**: No screen shows Admin, roles, login or password.
