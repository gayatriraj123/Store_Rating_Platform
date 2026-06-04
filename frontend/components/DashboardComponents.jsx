const statStyles = {
  blue: {
    card: 'from-blue-500 to-sky-400 shadow-blue-500/12',
    icon: 'bg-white/25 text-white',
  },
  teal: {
    card: 'from-teal-400 to-cyan-400 shadow-teal-500/12',
    icon: 'bg-white/25 text-white',
  },
  amber: {
    card: 'from-amber-400 to-orange-400 shadow-amber-500/12',
    icon: 'bg-white/25 text-white',
  },
  green: {
    card: 'from-green-400 to-emerald-400 shadow-green-500/12',
    icon: 'bg-white/25 text-white',
  },
}

export function StatCard({ label, value, icon, tone = 'blue' }) {
  const styles = statStyles[tone] || statStyles.blue

  return (
    <div className={`animate-fade-in overflow-hidden rounded-xl bg-gradient-to-br ${styles.card} p-6 text-white shadow-md transition-all duration-200 hover:-translate-y-1 hover:shadow-lg`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="mb-2 text-sm font-semibold text-white/80">{label}</p>
          <p className="text-4xl font-bold">{value}</p>
        </div>
        {icon && <div className={`rounded-xl p-3 ${styles.icon}`}>{icon}</div>}
      </div>
    </div>
  )
}

export function DataTable({ columns, data, onEdit, onDelete }) {
  const hasActions = Boolean(onEdit || onDelete)

  return (
    <div className="overflow-x-auto rounded-xl bg-white">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-slate-50/80">
            {columns.map((col) => (
              <th key={col} className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wide text-slate-500">
                {col}
              </th>
            ))}
            {hasActions && <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wide text-slate-500">Actions</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {data.map((row, idx) => (
            <tr key={idx} className="transition-colors odd:bg-white even:bg-slate-50/45 hover:bg-blue-50/55">
              {columns.map((col) => (
                <td key={col} className="px-4 py-3 text-slate-700">
                  {row[col]}
                </td>
              ))}
              {hasActions && (
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    {onEdit && (
                      <button
                        onClick={() => onEdit(row)}
                        className="rounded-md px-2 py-1 text-sm font-semibold text-primary transition hover:bg-blue-50"
                      >
                        Edit
                      </button>
                    )}
                    {onDelete && (
                      <button
                        onClick={() => onDelete(row)}
                        className="rounded-md px-2 py-1 text-sm font-semibold text-destructive transition hover:bg-red-50"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
