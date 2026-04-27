import { useState, useEffect } from 'react'
import { getSurveys } from '../../utils/surveyStore'

const API = 'http://localhost:5000/api/surveys'

const STATUS_OPTS = ['Ongoing', 'Monitoring', 'Improving', 'Solved']

const STATUS_CLS = {
  Ongoing: 'bg-red-100 text-red-700',
  Monitoring: 'bg-yellow-100 text-yellow-700',
  Improving: 'bg-blue-100 text-blue-700',
  Solved: 'bg-green-100 text-green-700',
}

export default function EmergencySurvey() {
  const [areas, setAreas] = useState([])
  const [saving, setSaving] = useState(null)
  const [savedMsg, setSavedMsg] = useState('')

  useEffect(() => { loadAreas() }, [])

  const loadAreas = async () => {
    try {
      const surveys = await getSurveys()
      setAreas(surveys.filter(s =>
        (s.problemType && s.problemType !== '') ||
        (s.ongoingIssue && s.ongoingIssue !== '')
      ))
    } catch { setAreas([]) }
  }

  const updateStatus = async (survey, status) => {
    if (!status) return
    setSaving(survey._id)
    try {
      const res = await fetch(`${API}/${survey._id}/emergency-status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emergencyStatus: status }),
      })
      if (!res.ok) throw new Error('Failed')
      await loadAreas()
      setSavedMsg(`Status updated for ${survey.area}`)
      setTimeout(() => setSavedMsg(''), 3000)
    } catch {
      alert('Failed to update. Make sure backend is running.')
    }
    setSaving(null)
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-1">
        <span className="text-2xl">🚨</span>
        <h1 className="text-2xl font-bold text-gray-900">Emergency & Risk Areas</h1>
      </div>
      <p className="text-sm text-gray-500 mb-6">
        Areas marked with a problem in Surveys appear here. Update their status as the situation changes.
      </p>

      {savedMsg && (
        <div className="mb-4 px-4 py-2.5 bg-green-50 border border-green-200 rounded-xl text-sm text-green-700 font-medium">
          ✅ {savedMsg}
        </div>
      )}

      {areas.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-16 text-center">
          <span className="text-5xl">🗺️</span>
          <p className="mt-4 text-gray-500 font-medium">No problem areas found</p>
          <p className="text-sm text-gray-400 mt-1">
            Go to <strong>Surveys</strong> and set a Problem Type for an area to track it here.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-bold text-gray-900">Problem Areas ({areas.length})</h2>
            <button onClick={loadAreas} className="text-xs text-gray-400 hover:text-orange-500 transition-colors">↻ Refresh</button>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                {['Area', 'Location', 'Specific Issue', 'Urgency', 'Status', 'Update Status'].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {areas.map(s => (
                <tr key={s._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-4 font-semibold text-gray-900">{s.area}</td>
                  <td className="px-5 py-4 text-gray-500 text-xs">
                    {[s.location?.city, s.location?.district, s.location?.state].filter(Boolean).join(', ') || '—'}
                  </td>
                  <td className="px-5 py-4 text-gray-700 font-medium">{s.ongoingIssue || s.problemType || '—'}</td>
                  <td className="px-5 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold
                      ${s.urgency === 'High' ? 'bg-red-100 text-red-700' : s.urgency === 'Medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                      {s.urgency}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${STATUS_CLS[s.emergencyStatus] || 'bg-gray-100 text-gray-500'}`}>
                      {s.emergencyStatus || 'Not set'}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <select
                      value={s.emergencyStatus || ''}
                      onChange={e => updateStatus(s, e.target.value)}
                      disabled={saving === s._id}
                      className="px-3 py-1.5 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-orange-400 disabled:opacity-50">
                      <option value="">Select...</option>
                      {STATUS_OPTS.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
