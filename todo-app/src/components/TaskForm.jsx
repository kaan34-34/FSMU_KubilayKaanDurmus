import { useState, useEffect } from 'react'
import { todayStr } from '../utils'

const EMPTY = { title: '', description: '', due_date: '', priority: 'medium' }

export default function TaskForm({ initial, onSubmit, onCancel, submitLabel = 'Görev Ekle' }) {
  const [form, setForm] = useState(initial || EMPTY)
  const [errors, setErrors] = useState([])
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setForm(initial || EMPTY)
    setErrors([])
  }, [initial])

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  async function handleSubmit(e) {
    e.preventDefault()
    const clientErrors = []
    if (!form.title.trim()) clientErrors.push('Başlık boş bırakılamaz.')
    // Düzenlemede mevcut geçmiş tarihi korumak serbest; yeni geçmiş tarih seçilemez
    if (form.due_date && form.due_date < todayStr() && form.due_date !== initial?.due_date) {
      clientErrors.push('Son tarih geçmişte bir tarih olamaz.')
    }
    if (clientErrors.length) return setErrors(clientErrors)

    setSaving(true)
    setErrors([])
    try {
      await onSubmit({
        title: form.title,
        description: form.description || null,
        due_date: form.due_date || null,
        priority: form.priority
      })
      if (!initial) setForm(EMPTY)
    } catch (err) {
      setErrors(err.errors || [err.message])
    } finally {
      setSaving(false)
    }
  }

  const inputCls =
    'w-full rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm text-slate-700 placeholder-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition'

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {errors.length > 0 && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-600">
          {errors.map((e, i) => (
            <p key={i}>{e}</p>
          ))}
        </div>
      )}

      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-blue-800">
          Başlık <span className="text-red-500">*</span>
        </label>
        <input
          className={inputCls}
          placeholder="Ne yapılacak?"
          value={form.title}
          onChange={set('title')}
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-blue-800">
          Açıklama
        </label>
        <textarea
          className={inputCls + ' resize-none'}
          rows={2}
          placeholder="İsteğe bağlı detaylar…"
          value={form.description || ''}
          onChange={set('description')}
        />
      </div>

      <div className="flex gap-3">
        <div className="flex-1">
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-blue-800">
            Son Tarih
          </label>
          <input
            type="date"
            className={inputCls}
            value={form.due_date || ''}
            min={form.due_date && form.due_date < todayStr() ? undefined : todayStr()}
            onChange={set('due_date')}
          />
        </div>
        <div className="flex-1">
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-blue-800">
            Öncelik
          </label>
          <select className={inputCls} value={form.priority} onChange={set('priority')}>
            <option value="low">Düşük</option>
            <option value="medium">Orta</option>
            <option value="high">Yüksek</option>
          </select>
        </div>
      </div>

      <div className="flex gap-2 pt-1">
        <button
          type="submit"
          disabled={saving}
          className="flex-1 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-200 hover:bg-blue-700 active:bg-blue-800 disabled:opacity-50 transition"
        >
          {saving ? 'Kaydediliyor…' : submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-blue-200 bg-white px-4 py-2.5 text-sm font-semibold text-blue-700 hover:bg-blue-50 transition"
          >
            Vazgeç
          </button>
        )}
      </div>
    </form>
  )
}
