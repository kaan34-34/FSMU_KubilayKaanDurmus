import { useState, useEffect, useCallback } from 'react'
import { api } from './api'
import TaskForm from './components/TaskForm'
import TaskItem from './components/TaskItem'
import { isOverdue } from './utils'

const FILTERS = [
  { key: 'all', label: 'Tümü' },
  { key: 'active', label: 'Tamamlanmayan' },
  { key: 'completed', label: 'Tamamlanan' }
]

export default function App() {
  const [tasks, setTasks] = useState([])
  const [filter, setFilter] = useState('all')
  const [editing, setEditing] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    try {
      setError(null)
      setTasks(await api.list(filter))
    } catch (err) {
      setError('Görevler yüklenemedi: ' + err.message)
    } finally {
      setLoading(false)
    }
  }, [filter])

  useEffect(() => {
    load()
  }, [load])

  async function handleCreate(data) {
    await api.create(data)
    await load()
  }

  async function handleUpdate(data) {
    await api.update(editing.id, data)
    setEditing(null)
    await load()
  }

  async function handleToggle(task) {
    await api.toggle(task.id)
    await load()
  }

  async function handleDelete(task) {
    if (!confirm(`"${task.title}" görevi silinsin mi?`)) return
    await api.remove(task.id)
    if (editing?.id === task.id) setEditing(null)
    await load()
  }

  const overdueCount = tasks.filter(isOverdue).length

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      {/* Başlık */}
      <header className="mb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-blue-900">
          Görev Listesi
        </h1>
        <p className="mt-1 text-sm text-blue-500">Yapılacaklarınızı planlayın, takip edin.</p>
      </header>

      {/* Form kartı */}
      <section className="mb-6 rounded-2xl border border-blue-100 bg-white/80 p-5 shadow-lg shadow-blue-100/50 backdrop-blur">
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-blue-900">
          {editing ? 'Görevi Düzenle' : 'Yeni Görev'}
        </h2>
        <TaskForm
          initial={editing}
          onSubmit={editing ? handleUpdate : handleCreate}
          onCancel={editing ? () => setEditing(null) : undefined}
          submitLabel={editing ? 'Kaydet' : 'Görev Ekle'}
        />
      </section>

      {/* Filtre sekmeleri */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex rounded-xl bg-blue-100/70 p-1">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={
                'rounded-lg px-4 py-1.5 text-sm font-medium transition ' +
                (filter === f.key
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-blue-500 hover:text-blue-700')
              }
            >
              {f.label}
            </button>
          ))}
        </div>
        {overdueCount > 0 && (
          <span className="text-xs font-semibold text-red-600">
            {overdueCount} gecikmiş görev
          </span>
        )}
      </div>

      {/* Liste */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {loading ? (
        <p className="py-10 text-center text-sm text-blue-400">Yükleniyor…</p>
      ) : tasks.length === 0 && !error ? (
        <div className="rounded-2xl border-2 border-dashed border-blue-200 py-12 text-center">
          <p className="text-blue-400">
            {filter === 'completed'
              ? 'Henüz tamamlanan görev yok.'
              : filter === 'active'
                ? 'Bekleyen görev yok. Harika! 🎉'
                : 'Henüz görev yok. Yukarıdan ilk görevinizi ekleyin.'}
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onToggle={handleToggle}
              onEdit={setEditing}
              onDelete={handleDelete}
            />
          ))}
        </ul>
      )}
    </div>
  )
}
