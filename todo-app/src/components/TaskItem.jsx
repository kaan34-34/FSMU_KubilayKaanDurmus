import { isOverdue, PRIORITY_LABELS, PRIORITY_STYLES, formatDate } from '../utils'

export default function TaskItem({ task, onToggle, onEdit, onDelete }) {
  const overdue = isOverdue(task)

  return (
    <li
      className={
        'group rounded-xl border bg-white p-4 shadow-sm transition hover:shadow-md ' +
        (overdue
          ? 'border-red-300 bg-red-50/50'
          : task.completed
            ? 'border-blue-100 opacity-70'
            : 'border-blue-100')
      }
    >
      <div className="flex items-start gap-3">
        <button
          onClick={() => onToggle(task)}
          title={task.completed ? 'Geri al' : 'Tamamlandı olarak işaretle'}
          className={
            'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition ' +
            (task.completed
              ? 'border-blue-600 bg-blue-600 text-white'
              : 'border-blue-300 bg-white text-transparent hover:border-blue-500 hover:text-blue-200')
          }
        >
          <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
            <path
              fillRule="evenodd"
              d="M16.7 5.3a1 1 0 010 1.4l-8 8a1 1 0 01-1.4 0l-4-4a1 1 0 111.4-1.4L8 12.6l7.3-7.3a1 1 0 011.4 0z"
              clipRule="evenodd"
            />
          </svg>
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3
              className={
                'font-semibold text-slate-800 ' +
                (task.completed ? 'line-through text-slate-400' : '')
              }
            >
              {task.title}
            </h3>
            <span
              className={
                'rounded-full px-2 py-0.5 text-xs font-medium ring-1 ' +
                PRIORITY_STYLES[task.priority]
              }
            >
              {PRIORITY_LABELS[task.priority]}
            </span>
            {overdue && (
              <span className="rounded-full bg-red-600 px-2 py-0.5 text-xs font-semibold text-white animate-pulse">
                Gecikmiş
              </span>
            )}
            {!!task.completed && (
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200">
                Tamamlandı
              </span>
            )}
          </div>

          {task.description && (
            <p className={'mt-1 text-sm text-slate-500 ' + (task.completed ? 'line-through' : '')}>
              {task.description}
            </p>
          )}

          {task.due_date && (
            <p
              className={
                'mt-1.5 flex items-center gap-1 text-xs ' +
                (overdue ? 'font-semibold text-red-600' : 'text-slate-400')
              }
            >
              <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M6 2a1 1 0 011 1v1h6V3a1 1 0 112 0v1h1a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2V6a2 2 0 012-2h1V3a1 1 0 011-1zm11 6H3v8h14V8z"
                  clipRule="evenodd"
                />
              </svg>
              Son tarih: {formatDate(task.due_date)}
            </p>
          )}
        </div>

        <div className="flex shrink-0 gap-1 opacity-0 transition group-hover:opacity-100">
          <button
            onClick={() => onEdit(task)}
            title="Düzenle"
            className="rounded-lg p-2 text-blue-500 hover:bg-blue-50 hover:text-blue-700 transition"
          >
            <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
              <path d="M13.6 2.6a2 2 0 012.8 2.8L7 14.8l-3.7.9.9-3.7 9.4-9.4z" />
            </svg>
          </button>
          <button
            onClick={() => onDelete(task)}
            title="Sil"
            className="rounded-lg p-2 text-red-400 hover:bg-red-50 hover:text-red-600 transition"
          >
            <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
              <path
                fillRule="evenodd"
                d="M9 2a1 1 0 00-.9.6L7.4 4H4a1 1 0 000 2h12a1 1 0 100-2h-3.4l-.7-1.4A1 1 0 0011 2H9zM5 8h10l-.8 9.1A2 2 0 0112.2 19H7.8a2 2 0 01-2-1.9L5 8z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>
      </div>
    </li>
  )
}
