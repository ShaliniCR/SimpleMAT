import { useCallback, useEffect, useState } from 'react'
import { api } from './api.js'

const STATUSES = ['To Do', 'In Progress', 'Completed']
const CHIP = { 'To Do': 'chip-pending', 'In Progress': 'chip-progress', Completed: 'chip-completed' }
const COL_DOT = { 'To Do': 'var(--amber)', 'In Progress': 'var(--brand)', Completed: 'var(--green)' }
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August',
  'September', 'October', 'November', 'December']
const PERSON_COLORS = ['c-indigo', 'c-rose', 'c-gold']
const NAME_KEY = 'mat-current-name'

// ---------- helpers ----------
function colorFor(name = '') {
  let hash = 0
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0
  return PERSON_COLORS[hash % PERSON_COLORS.length]
}
const initial = (name) => (name || '?').charAt(0).toUpperCase()
const pad = (n) => String(n).padStart(2, '0')
const isoDate = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`
function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return iso
  return `${d} ${MONTHS[m - 1]} ${y}`
}
const dayOf = (iso) => Number(iso.split('-')[2]) || '—'
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`
function readName() {
  try { return localStorage.getItem(NAME_KEY) || '' } catch { return '' }
}
function saveName(name) {
  try { name ? localStorage.setItem(NAME_KEY, name) : localStorage.removeItem(NAME_KEY) } catch { /* ignore */ }
}

// Runs an async loader whenever `deps` change; returns [data, error, loading, reload].
function useLoad(loader, deps) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const reload = useCallback(() => {
    setLoading(true)
    return loader()
      .then((d) => { setData(d); setError('') })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, deps)
  useEffect(() => { reload() }, [reload])
  return [data, error, loading, reload, setData]
}

// ---------- App ----------
export default function App() {
  const [person, setPerson] = useState(readName)
  const [view, setView] = useState('calendar')
  const [meetingId, setMeetingId] = useState(null)
  const [createDate, setCreateDate] = useState(null) // null = modal closed, '' = no preset date
  const [calendarKey, setCalendarKey] = useState(0)

  const enter = (name) => { saveName(name); setPerson(name); setView('calendar') }
  const switchPerson = () => { saveName(''); setPerson(''); setMeetingId(null) }
  const openMeeting = (id) => { setMeetingId(id); setView('meeting') }

  if (!person) return <NameEntry onEnter={enter} />

  return (
    <div>
      <div className="topbar">
        <div className="brand"><div className="mark">M</div>Meeting Action Tracker</div>
        <div className="nav">
          {[['calendar', 'Calendar'], ['mytasks', 'My Tasks'], ['previous', 'Previous Meetings']].map(([v, label]) => (
            <button key={v} className={view === v ? 'active' : ''} onClick={() => setView(v)}>{label}</button>
          ))}
        </div>
        <div className="person">
          <div className={`avatar ${colorFor(person)}`}>{initial(person)}</div>
          <div>
            <div className="person-name">{person}</div>
            <button className="switch-link" onClick={switchPerson}>Not you? Switch</button>
          </div>
        </div>
      </div>

      {view === 'calendar' && (
        <CalendarView key={calendarKey} onOpen={openMeeting} onCreate={(date) => setCreateDate(date || '')} />
      )}
      {view === 'meeting' && (
        <MeetingView id={meetingId} onBack={() => setView('calendar')} />
      )}
      {view === 'mytasks' && <MyTasksView person={person} onOpen={openMeeting} />}
      {view === 'previous' && <PreviousView person={person} onOpen={openMeeting} />}

      {createDate !== null && (
        <CreateMeetingModal
          person={person}
          initialDate={createDate}
          onCancel={() => setCreateDate(null)}
          onCreated={(m) => { setCreateDate(null); setCalendarKey((k) => k + 1); openMeeting(m.id) }}
        />
      )}
    </div>
  )
}

// ---------- Name entry ----------
function NameEntry({ onEnter }) {
  const [name, setName] = useState('')
  const submit = (value) => {
    const v = (value ?? name).trim()
    if (v) onEnter(v)
    else document.getElementById('name-input')?.focus()
  }
  const quick = [['Sheba', 'indigo'], ['Rahul', 'rose'], ['John', 'gold']]
  return (
    <div id="view-name-entry">
      <div className="name-panel card">
        <div className="mark-lg">M</div>
        <h1>Welcome to Meeting Action Tracker</h1>
        <p className="sub">Enter your name to see your meetings and tasks</p>
        <div className="field">
          <label htmlFor="name-input">Your name</label>
          <input id="name-input" type="text" placeholder="e.g. Sheba" autoFocus value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submit()} />
        </div>
        <button className="btn btn-primary" onClick={() => submit()}
          style={{ width: '100%', background: 'linear-gradient(135deg,var(--brand) 0%,var(--indigo) 100%)' }}>
          Continue
        </button>
        <p style={{ color: 'var(--ink-faint)', fontSize: 12, marginTop: 20, marginBottom: 0 }}>
          No password needed — Meeting Action Tracker uses your name to find your meetings and tasks.
        </p>
        <div className="people-row">
          {quick.map(([n, c]) => (
            <button key={n} className="people-chip" onClick={() => submit(n)}
              style={{ background: `var(--${c}-tint)`, color: `var(--${c}-dark)` }}>
              <span className="dot" style={{ background: `var(--${c})` }}>{n[0]}</span>{n}
            </button>
          ))}
        </div>
        <p className="hint">Try any of these names, or type your own, to see the shared workspace.</p>
      </div>
    </div>
  )
}

// ---------- Calendar ----------
function CalendarView({ onOpen, onCreate }) {
  const today = new Date()
  const [year, setYear] = useState(today.getFullYear())
  const [month, setMonth] = useState(today.getMonth())
  const [meetings, error, loading] = useLoad(api.listMeetings, [])

  const shift = (delta) => {
    const d = new Date(year, month + delta, 1)
    setYear(d.getFullYear()); setMonth(d.getMonth())
  }

  // Build 6x7-or-fewer grid of {y, m, d, other}
  const first = new Date(year, month, 1)
  const start = new Date(year, month, 1 - first.getDay())
  const cells = []
  for (let i = 0; ; i++) {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i)
    if (i % 7 === 0 && i > 0 && (d.getMonth() !== month)) break
    cells.push({ y: d.getFullYear(), m: d.getMonth(), d: d.getDate(), other: d.getMonth() !== month })
  }
  const weeks = []
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))
  const todayIso = isoDate(today.getFullYear(), today.getMonth(), today.getDate())

  return (
    <div className="content">
      <div className="toolbar">
        <div>
          <h1 className="page-title" style={{ marginBottom: 0 }}>Shared Calendar</h1>
          <p className="page-sub" style={{ marginBottom: 0 }}>Everyone sees the same calendar</p>
        </div>
        <div className="month-nav">
          <button className="icon-btn" aria-label="Previous month" onClick={() => shift(-1)}>‹</button>
          <span className="month-label">{MONTHS[month]} {year}</span>
          <button className="icon-btn" aria-label="Next month" onClick={() => shift(1)}>›</button>
          <button className="btn btn-primary" onClick={() => onCreate('')}>+ New Meeting</button>
        </div>
      </div>
      {error && <div className="banner">{error}</div>}
      {loading && !meetings && <div className="loading">Loading meetings…</div>}
      <table className="cal">
        <thead><tr>{['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((d) => <th key={d}>{d}</th>)}</tr></thead>
        <tbody>
          {weeks.map((week, wi) => (
            <tr key={wi}>
              {week.map((c) => {
                const iso = isoDate(c.y, c.m, c.d)
                const dayMeetings = c.other ? [] : (meetings || []).filter((m) => m.date === iso)
                const cls = [c.other && 'other', !c.other && iso === todayIso && 'today'].filter(Boolean).join(' ')
                return (
                  <td key={iso} className={cls} onClick={c.other ? undefined : () => onCreate(iso)}>
                    <div className="n">{c.d}</div>
                    {dayMeetings.map((m) => (
                      <div key={m.id} className={`meet-pill ${colorFor(m.createdBy)}`} title={m.title}
                        onClick={(e) => { e.stopPropagation(); onOpen(m.id) }}>
                        {m.title}
                      </div>
                    ))}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ---------- Create meeting modal ----------
function CreateMeetingModal({ person, initialDate, onCancel, onCreated }) {
  const [title, setTitle] = useState('')
  const [date, setDate] = useState(initialDate)
  const [attendees, setAttendees] = useState([person])
  const [newName, setNewName] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const addTag = () => {
    const v = newName.trim()
    if (v && !attendees.includes(v)) setAttendees([...attendees, v])
    setNewName('')
  }
  const create = async () => {
    if (!title.trim() || !date) { setError('Please enter a meeting title and date.'); return }
    setSaving(true)
    try {
      const m = await api.createMeeting({ title: title.trim(), date, createdBy: person, attendees })
      onCreated(m)
    } catch (e) {
      setError(e.message); setSaving(false)
    }
  }

  return (
    <div className="overlay" onClick={(e) => e.target === e.currentTarget && onCancel()}>
      <div className="modal card">
        <h2>Create Meeting</h2>
        <div className="field">
          <label htmlFor="cm-title">Meeting title</label>
          <input id="cm-title" type="text" placeholder="e.g. Project Discussion" autoFocus
            value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="cm-date">Date</label>
          <input id="cm-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="field">
          <label>Attendees</label>
          <div className="tags">
            {attendees.map((a) => (
              <div key={a} className="tag">
                {a} <span className="x" role="button" aria-label={`Remove ${a}`}
                  onClick={() => setAttendees(attendees.filter((n) => n !== a))}>×</span>
              </div>
            ))}
          </div>
          <div className="add-name-row" style={{ marginTop: 10 }}>
            <input type="text" placeholder="Add a name" value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag() } }} />
            <button className="btn btn-ghost btn-sm" onClick={addTag}>Add</button>
          </div>
        </div>
        {error && <p className="form-error">{error}</p>}
        <div className="foot">
          <button className="btn btn-ghost" onClick={onCancel}>Cancel</button>
          <button className="btn btn-primary" onClick={create} disabled={saving}>
            {saving ? 'Creating…' : 'Create Meeting'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ---------- Meeting details ----------
function MeetingView({ id, onBack }) {
  const [meeting, error, loading, reload] = useLoad(() => api.getMeeting(id), [id])
  const [showForm, setShowForm] = useState(false)
  const [taskTitle, setTaskTitle] = useState('')
  const [assignee, setAssignee] = useState('')
  const [actionError, setActionError] = useState('')

  const addTask = async () => {
    if (!taskTitle.trim()) return
    try {
      await api.addTask(id, { title: taskTitle.trim(), assignedTo: assignee || meeting.attendees[0] })
      setTaskTitle('')
      setActionError('')
      reload()
    } catch (e) { setActionError(e.message) }
  }
  const cycle = async (t) => {
    const next = STATUSES[(STATUSES.indexOf(t.status) + 1) % STATUSES.length]
    try { await api.setStatus(t.id, next); reload() } catch (e) { setActionError(e.message) }
  }

  return (
    <div className="content">
      <button className="switch-link" style={{ marginBottom: 14 }} onClick={onBack}>← Back to calendar</button>
      {error && <div className="banner">{error}</div>}
      {actionError && <div className="banner">{actionError}</div>}
      {loading && !meeting && <div className="loading">Loading meeting…</div>}
      {meeting && (
        <>
          <div className="card meeting-head">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <h1 className="page-title">{meeting.title}</h1>
                <p className="page-sub" style={{ marginBottom: 0 }}>{formatDate(meeting.date)}</p>
              </div>
              <span className="chip chip-progress">{plural(meeting.tasks.length, 'task')}</span>
            </div>
            <div className="attendees-row">
              {meeting.attendees.map((a) => (
                <div key={a} className={`att-avatar ${colorFor(a)}`} title={a}>{initial(a)}</div>
              ))}
              <span style={{ marginLeft: 10, color: 'var(--ink-soft)', fontSize: 13 }}>
                {meeting.attendees.join(' • ')}
              </span>
            </div>
          </div>
          <div className="card">
            <div className="task-head-row">
              <h3 style={{ margin: 0, fontSize: 15 }}>Tasks</h3>
              <button className="btn btn-primary btn-sm" onClick={() => setShowForm(!showForm)}>+ Add Task</button>
            </div>
            {showForm && (
              <div className="add-task-form">
                <div className="field">
                  <label htmlFor="new-task-title">Task title</label>
                  <input id="new-task-title" type="text" placeholder="e.g. Prepare presentation" autoFocus
                    value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addTask()} />
                </div>
                <div className="field" style={{ maxWidth: 160 }}>
                  <label htmlFor="new-task-assignee">Assign to</label>
                  <select id="new-task-assignee" value={assignee || meeting.attendees[0]}
                    onChange={(e) => setAssignee(e.target.value)}>
                    {meeting.attendees.map((a) => <option key={a} value={a}>{a}</option>)}
                  </select>
                </div>
                <button className="btn btn-primary btn-sm" onClick={addTask}>Add Task</button>
              </div>
            )}
            {meeting.tasks.length === 0 ? (
              <div className="empty-hint" style={{ padding: 28 }}>No tasks yet. Use "+ Add Task" to create one.</div>
            ) : meeting.tasks.map((t) => (
              <div key={t.id} className="task-row">
                <div className="task-left">
                  <div className="task-title">{t.title}</div>
                  <div className="task-person">Assigned to {t.assignedTo}</div>
                </div>
                <span className={`chip ${CHIP[t.status]}`} title="Click to change status" onClick={() => cycle(t)}>
                  {t.status}
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

// ---------- My Tasks ----------
function MyTasksView({ person, onOpen }) {
  const [tasks, error, loading, reload, setTasks] = useLoad(() => api.myTasks(person), [person])
  const [dragOver, setDragOver] = useState(null)
  const [dragging, setDragging] = useState(null)
  const [actionError, setActionError] = useState('')

  const drop = async (e, status) => {
    e.preventDefault()
    setDragOver(null)
    const taskId = e.dataTransfer.getData('text/plain')
    const task = (tasks || []).find((t) => t.id === taskId)
    if (!task || task.status === status) return
    setTasks(tasks.map((t) => (t.id === taskId ? { ...t, status } : t))) // optimistic
    try { await api.setStatus(taskId, status); setActionError('') } catch (err) { setActionError(err.message) }
    reload()
  }

  return (
    <div className="content">
      <h1 className="page-title">My Tasks</h1>
      <p className="page-sub">Tasks assigned to {person}, across all meetings</p>
      {error && <div className="banner">{error}</div>}
      {actionError && <div className="banner">{actionError}</div>}
      {loading && !tasks && <div className="loading">Loading tasks…</div>}
      <div className="board">
        {STATUSES.map((status) => {
          const list = (tasks || []).filter((t) => t.status === status)
          return (
            <div className="col" key={status}>
              <div className={`colwrap ${dragOver === status ? 'dragover' : ''}`}
                onDragOver={(e) => { e.preventDefault(); setDragOver(status) }}
                onDragLeave={() => setDragOver(null)}
                onDrop={(e) => drop(e, status)}>
                <div className="col-head">
                  <span className="dot" style={{ background: COL_DOT[status] }} />{status.toUpperCase()}
                </div>
                {list.length === 0 ? <div className="empty-hint">No tasks</div> : list.map((t) => (
                  <div key={t.id} className={`task-card ${dragging === t.id ? 'dragging' : ''}`} draggable
                    onDragStart={(e) => { e.dataTransfer.setData('text/plain', t.id); e.dataTransfer.effectAllowed = 'move'; setDragging(t.id) }}
                    onDragEnd={() => setDragging(null)}
                    onClick={() => onOpen(t.meetingId)}>
                    <div className="t">{t.title}</div>
                    <div className="m">{t.meetingTitle}</div>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ---------- Previous meetings ----------
function PreviousView({ person, onOpen }) {
  const [meetings, error, loading] = useLoad(api.listMeetings, [])
  const visible = (meetings || [])
    .filter((m) => m.attendees.includes(person) || m.createdBy === person)
    .sort((a, b) => b.date.localeCompare(a.date))

  return (
    <div className="content">
      <h1 className="page-title">Previous Meetings</h1>
      <p className="page-sub">Every meeting you created or attend in the shared workspace</p>
      {error && <div className="banner">{error}</div>}
      {loading && !meetings && <div className="loading">Loading meetings…</div>}
      {meetings && (
        <div className="card">
          {visible.length === 0 ? (
            <div className="empty-hint" style={{ padding: 28 }}>No meetings yet.</div>
          ) : visible.map((m) => (
            <div key={m.id} className="meet-row" onClick={() => onOpen(m.id)}>
              <div className="meet-left">
                <div className={`meet-icon ${colorFor(m.createdBy)}`}>{dayOf(m.date)}</div>
                <div>
                  <div className="meet-title">{m.title}</div>
                  <div className="meet-date">{formatDate(m.date)}</div>
                </div>
              </div>
              <span className="task-count">{plural(m.tasks.length, 'task')}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
