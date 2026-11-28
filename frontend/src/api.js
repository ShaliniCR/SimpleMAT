const BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').replace(/\/$/, '')

async function request(path, options = {}) {
  let res
  try {
    res = await fetch(BASE + path, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
      body: options.body ? JSON.stringify(options.body) : undefined,
    })
  } catch {
    throw new Error('Cannot reach the server. It may be waking up — try again in a moment.')
  }
  if (!res.ok) {
    let msg = `Request failed (${res.status})`
    try {
      const data = await res.json()
      if (typeof data.detail === 'string') msg = data.detail
    } catch { /* ignore */ }
    throw new Error(msg)
  }
  return res.json()
}

export const api = {
  listMeetings: () => request('/api/meetings'),
  getMeeting: (id) => request(`/api/meetings/${id}`),
  createMeeting: (data) => request('/api/meetings', { method: 'POST', body: data }),
  addTask: (meetingId, data) => request(`/api/meetings/${meetingId}/tasks`, { method: 'POST', body: data }),
  setStatus: (taskId, status) => request(`/api/tasks/${taskId}`, { method: 'PATCH', body: { status } }),
  myTasks: (name) => request(`/api/tasks?assignee=${encodeURIComponent(name)}`),
}
