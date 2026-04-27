import { useState, useEffect } from 'react'
import { getSurveys } from '../../utils/surveyStore'
import AreaAnalysis from './AreaAnalysis'

const API = 'http://localhost:5000/api/surveys'

export default function AdminDashboardHome({ setActive }) {
  const [surveys, setSurveys] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedArea, setSelectedArea] = useState(null)
  const [loadingArea, setLoadingArea] = useState(false)

  useEffect(() => {
    getSurveys()
      .then(data => setSurveys(data))
      .catch(() => setSurveys([]))
      .finally(() => setLoading(false))
  }, [])

  const handleAreaClick = async (s) => {
    setLoadingArea(true)
    try {
      // Fetch fresh survey with all responses from backend
      const res = await fetch(`${API}/${s._id}`)
      const fresh = await res.json()
      setSelectedArea(fresh)
    } catch {
      setSelectedArea(s)
    }
    setLoadingArea(false)
  }

  const today = new Date()
  const getStatus = (dateStr) => {
    if (!dateStr) return { label: 'No date', cls: 'bg-gray-100 text-gray-500' }
    const days = Math.ceil((new Date(dateStr) - today) / (1000 * 60 * 60 * 24))
    if (days < 0) return { label: 'Overdue', cls: 'bg-red-100 text-red-700' }
    if (days <= 7) return { label: 'Due Soon', cls: 'bg-yellow-100 text-yellow-700' }
    return { label: 'Scheduled', cls: 'bg-green-100 text-green-700' }
  }

  if (selectedArea) return <AreaAnalysis survey={selectedArea} onBack={() => setSelectedArea(null)} />
  if (loadingArea) return <div className="text-center py-16 text-gray-400 text-sm">Loading area data...</div>

  const stats = [
    { label: 'Total Surveys', value: surveys.length, icon: '📋', color: 'text-orange-500' },
    { label: 'Areas Covered', value: new Set(surveys.map(s => s.area)).size, icon: '📍', color: 'text-blue-500' },
    { label: 'Completed', value: surveys.filter(s => s.status === 'Completed').length, icon: '✅', color: 'text-green-500' },
    { label: 'Drafts', value: surveys.filter(s => s.status === 'Draft').length, icon: '📝', color: 'text-yellow-500' },
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Admin Dashboard</h1>
      <p className="text-sm text-gray-500 mb-6">Overview of all surveys and area statuses</p>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(({ label, value, icon, color }) => (
          <div key={label} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-2xl">{icon}</span>
              <span className={`text-2xl font-bold ${color}`}>{value}</span>
            </div>
            <p className="text-xs text-gray-500 font-medium">{label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-bold text-gray-900">Survey Areas</h2>
          <p className="text-xs text-gray-400 mt-0.5">Click an area to view analysis</p>
        </div>
        {loading ? (
          <div className="px-6 py-12 text-center text-gray-400 text-sm">Loading...</div>
        ) : surveys.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <span className="text-4xl">📋</span>
            <p className="mt-3 text-gray-400 text-sm">No surveys yet.</p>
            <button onClick={() => setActive('surveys')}
              className="mt-4 px-5 py-2 bg-orange-500 text-white text-sm font-semibold rounded-xl hover:bg-orange-600 transition-colors">
              Create Survey
            </button>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                {['Area', 'Due Date', 'Status'].map(h => (
                  <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {surveys.map(s => {
                const st = getStatus(s.date)
                return (
                  <tr key={s._id} className="hover:bg-orange-50 transition-colors cursor-pointer"
                    onClick={() => handleAreaClick(s)}>
                    <td className="px-6 py-4 font-medium text-orange-600 hover:underline">{s.area}</td>
                    <td className="px-6 py-4 text-gray-600">{s.date || '—'}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${st.cls}`}>{st.label}</span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
