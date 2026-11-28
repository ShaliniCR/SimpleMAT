# Meeting Action Tracker (MAT) Constitution

## Core Principles

### I. Keep It Simple
Build the smallest thing that satisfies the BRD and matches the mockup flow. Prefer plain
code over abstractions, few files over many, and no libraries unless they remove real work.
If a feature is not in the spec, it is not built.

### II. Demo Only
MAT is a learning/demo project, not a production system. No scaling, monitoring, migrations
or hardening work. Data loss on server restart is acceptable.

### III. Data Lives in the Backend
All meetings and tasks are held by the backend service, never in the browser. The browser may
remember only the name the person typed. A meeting created on one device must be visible on
any other device that talks to the same backend.

### IV. No Authentication, No Roles
A person is identified only by the name they type. There are no passwords, logins, roles,
or permission checks. Names are matched exactly as typed. Anyone may add tasks to any meeting.

### V. Mockup Is the UI Contract
Screens, labels and navigation follow `docs/meeting-action-tracker-mockup.html`. Top navigation
has exactly three entries: Calendar, My Tasks, Previous Meetings. Pixel perfection is not required;
a basic responsive layout is.

### VI. Spec First
Behaviour changes are made to `spec.md` first, then flow to plan, tasks and code.

## Constraints
- Only required-field validation: person name, meeting title, meeting date, task title.
- Out of scope: authentication, roles, notifications, comments, email/calendar integration,
  any database, task edit/delete.

## Governance
This constitution overrides other guidance. Amendments are made by editing this file and
noting the change in the commit message.

**Version**: 1.0.0 | **Ratified**: 2026-11-28 | **Last Amended**: 2026-11-28
