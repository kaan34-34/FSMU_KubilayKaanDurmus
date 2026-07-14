const BASE = '/api/tasks'

async function handle(res) {
  if (res.status === 204) return null
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error((data.errors || ['Bilinmeyen hata']).join(' '))
    err.errors = data.errors || ['Bilinmeyen hata']
    throw err
  }
  return data
}

export const api = {
  list: (filter) => fetch(`${BASE}?filter=${filter}`).then(handle),
  create: (task) =>
    fetch(BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(task)
    }).then(handle),
  update: (id, task) =>
    fetch(`${BASE}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(task)
    }).then(handle),
  toggle: (id) => fetch(`${BASE}/${id}/toggle`, { method: 'PATCH' }).then(handle),
  remove: (id) => fetch(`${BASE}/${id}`, { method: 'DELETE' }).then(handle)
}
