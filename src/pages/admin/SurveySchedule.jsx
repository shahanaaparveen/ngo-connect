import { useState } from 'react'

const SCHEDULE = [
  { id: 1, area: 'Chennai North', type: '3-Month', nextDue: '2025-02-15', lastDone: '2024-11-15', frequency: 'Every 3 months' },
  { id: 2, area: 'Mumbai East', type: '6-Month', nextDue: '2025-03-01', lastDone: '2024-09-01', frequency: 'Every 6 months' },
  { id: 3, area: 'Delhi Central', type: 'Yearly', nextDue: '2025-06-10', lastDone: '2024-06-10', frequency: 'Once a year' },
  { id: 4, area: 'Kolkata South', type: '3-Month', nextDue: '2025-01-28', lastDone: '2024-10-28', frequency: 'Every 3 months' },
  { id: 5, area: 'Hyderabad West', type: '6-Month', nextDue: '2025-04-20', lastDone: '2024-10-20', frequency: 'Every 6 months' },
]

const today = new Date()
const getDaysLeft = (dateStr) => {
  const diff = new Date(dateStr) - today
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

export default function SurveySchedule() {
  const [filter, setFilter] = useState('All')

  const filtered = filter === 'All' ? SCHEDULE : SCHEDULE.filter(s => s.type === filter)

  const getUrgency = (dateStr) => {
    const days = getDaysLeft(dateStr)
    if (days < 0) return { label: 'Overdue', cls: 'bg-red-100 text-red-700' }
    if (days <= 7) return { label: `${days}d left`, cls: 'bg-orange-100 text-orange-700' }
    if (days <= 30) return { label: `${days}d left`, cls: 'bg-yellow-100 text-yellow-700' }
    return { label: `${days}d left`, cls: 'bg-green-100 text-green-700' }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Survey Schedule</h1>
      <p className="text-sm text-gray-500 mb-6">Track all scheduled surveys by area and frequency</p>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[['3-Month', 'bg-orange-50 border-orange-200', 'text-orange-600'],
          ['6-Month', 'bg-purple-50 border-purple-200', 'text-purple-600'],
          ['Yearly', 'bg-gray-50 border-gray-200', 'text-gray-600']].map(([type, bg, tc]) => (
          <div key={type} className={`rounded-2xl border p-4 ${bg}`}>
            <p className={`text-xs font-semibold uppercase tracking-wide ${tc}`}>{type} Surveys</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{SCHEDULE.filter(s => s.type === type).length}</p>
            <p className="text-xs text-gray-400 mt-0.5">areas tracked</p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex gap-2 mb-4">
        {['All', '3-Month', '6-Month', 'Yearly'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors
              ${filter === f ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            {f}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              {['Area', 'Frequency', 'Last Completed', 'Next Due', 'Urgency'].map(h => (
                <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.map(s => {
              const urgency = getUrgency(s.nextDue)
              return (
                <tr key={s._id || s.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-gray-900">{s.area}</td>
                  <td className="px-6 py-4 text-gray-500">{s.frequency}</td>
                  <td className="px-6 py-4 text-gray-500">{s.lastDone}</td>
                  <td className="px-6 py-4 font-medium text-gray-800">{s.nextDue}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${urgency.cls}`}>{urgency.label}</span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
