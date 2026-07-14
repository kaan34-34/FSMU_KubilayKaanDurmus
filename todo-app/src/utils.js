export function todayStr() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function isOverdue(task) {
  return !task.completed && task.due_date && task.due_date < todayStr()
}

export const PRIORITY_LABELS = { low: 'Düşük', medium: 'Orta', high: 'Yüksek' }

export const PRIORITY_STYLES = {
  low: 'bg-sky-100 text-sky-700 ring-sky-200',
  medium: 'bg-blue-100 text-blue-700 ring-blue-200',
  high: 'bg-indigo-600 text-white ring-indigo-300'
}

export function formatDate(dateStr) {
  if (!dateStr) return null
  const [y, m, d] = dateStr.split('-')
  return `${d}.${m}.${y}`
}
