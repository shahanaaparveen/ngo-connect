import { useState, useEffect } from 'react'

const API = 'http://localhost:5000/api'

const STATUS_COLOR = {
  Interested: 'bg-yellow-100 text-yellow-700',
  Approved: 'bg-green-100 text-green-700',
  Rejected: 'bg-red-100 text-red-700',
}

// Calculate eligibility match score and reasons
function getEligibility(app, vp) {
  if (!vp) return { score: 0, level: 'Unknown', color: 'bg-gray-100 text-gray-500', reasons: ['No volunteer profile data available.'], positives: [] }

  const sector = (app.sector || '').toLowerCase()
  const category = (app.category || '').toLowerCase()
  const skills = (vp.skills || []).map(s => s.toLowerCase())
  const sectors = (vp.interestedSectors || []).map(s => s.toLowerCase())
  const positives = []
  const negatives = []
  let score = 0

  // Sector interest match
  if (sectors.some(s => s.includes(sector.split(' ')[0]) || sector.includes(s.split(' ')[0]))) {
    score += 30; positives.push(`Interested in ${app.sector} sector`)
  } else {
    negatives.push(`Not listed as interested in ${app.sector}`)
  }

  // Skill match
  const skillKeywords = { healthcare: ['medical', 'first aid', 'health'], education: ['teaching', 'education', 'literacy'], 'food distribution': ['cooking', 'food'], 'disaster relief': ['rescue', 'disaster', 'emergency'], 'water & sanitation': ['sanitation', 'hygiene'], environment: ['environment', 'clean'], 'women empowerment': ['counselling', 'communication'], 'child welfare': ['teaching', 'counselling'], 'elderly care': ['medical', 'counselling'], 'employment & skills': ['technical', 'communication', 'data'], 'technology support': ['technical', 'it', 'data'], infrastructure: ['construction', 'repair'], 'awareness & campaigns': ['communication', 'photography'], 'resource distribution': ['driving', 'data'] }
  const relevantSkills = skillKeywords[sector] || []
  const matchedSkills = skills.filter(s => relevantSkills.some(r => s.includes(r)))
  if (matchedSkills.length > 0) {
    score += 25; positives.push(`Has relevant skills: ${matchedSkills.join(', ')}`)
  } else if (skills.length > 0) {
    score += 10; positives.push(`Has general skills: ${skills.slice(0, 2).join(', ')}`)
  } else {
    negatives.push('No skills listed in profile')
  }

  // Availability
  if (vp.availableDays) {
    score += 15; positives.push(`Available: ${vp.availableDays}${vp.availableTime ? ', ' + vp.availableTime : ''}`)
  } else {
    negatives.push('Availability not specified')
  }

  // Emergency readiness
  if (vp.emergencyVolunteer === 'Yes') {
    score += 15; positives.push('Ready for emergency situations')
  }

  // Prior experience
  if (vp.volunteeredBefore === 'Yes') {
    score += 10; positives.push(`Prior experience${vp.prevOrganization ? ' at ' + vp.prevOrganization : ''}`)
  }

  // Qualification
  if (vp.qualification && !['School'].includes(vp.qualification)) {
    score += 5; positives.push(`Qualified: ${vp.qualification}`)
  }

  const level = score >= 70 ? 'Highly Eligible' : score >= 45 ? 'Moderately Eligible' : score >= 20 ? 'Partially Eligible' : 'Low Match'
  const color = score >= 70 ? 'bg-green-100 text-green-700' : score >= 45 ? 'bg-blue-100 text-blue-700' : score >= 20 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
  const barColor = score >= 70 ? 'bg-green-500' : score >= 45 ? 'bg-blue-500' : score >= 20 ? 'bg-yellow-500' : 'bg-red-400'

  return { score: Math.min(score, 100), level, color, barColor, reasons: negatives, positives }
}

export default function Volunteers() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [filter, setFilter] = useState('All')

  useEffect(() => { fetchAll() }, [])

  const fetchAll = async () => {
    setLoading(true)
    try {
      const res = await fetch(`${API}/volunteer-applications`)
      const data = await res.json()
      setApplications(Array.isArray(data) ? data : [])
    } catch { setApplications([]) }
    setLoading(false)
  }

  const updateStatus = async (id, status) => {
    try {
      await fetch(`${API}/volunteer-applications/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      fetchAll()
      if (selected?._id === id) setSelected(prev => ({ ...prev, status }))
    } catch { alert('Failed to update status') }
  }

  const filtered = filter === 'All' ? applications : applications.filter(a => a.status === filter)

  const vp = selected?.volunteerId?.volunteerProfile || selected?.volunteerProfile
  const eligibility = getEligibility(selected, vp)

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Volunteer Interests</h1>
      <p className="text-sm text-gray-500 mb-6">Review and manage volunteer interest submissions</p>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-5">
        {['All', 'Interested', 'Approved', 'Rejected'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-xl text-sm font-semibold transition-colors ${filter === f ? 'bg-orange-500 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-orange-300'}`}>
            {f} {f === 'All' ? `(${applications.length})` : `(${applications.filter(a => a.status === f).length})`}
          </button>
        ))}
      </div>

      <div className="flex gap-5">
        {/* List */}
        <div className="flex-1 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-gray-400 text-sm">Loading...</div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center">
              <span className="text-4xl">🤝</span>
              <p className="mt-3 text-gray-400 text-sm">No volunteer interests yet.</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  {['Volunteer', 'Sector', 'Category', 'Area', 'Status', 'Date'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(app => (
                  <tr key={app._id}
                    onClick={() => setSelected(app)}
                    className={`hover:bg-orange-50 cursor-pointer transition-colors ${selected?._id === app._id ? 'bg-orange-50' : ''}`}>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{app.volunteerId?.name || app.volunteerName}</p>
                      <p className="text-xs text-gray-400">{app.volunteerId?.email || app.volunteerEmail}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-700">{app.sector}</td>
                    <td className="px-4 py-3 text-gray-600 text-xs">{app.category}</td>
                    <td className="px-4 py-3 text-gray-600 text-xs">{app.surveyId?.area || '—'}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${STATUS_COLOR[app.status]}`}>{app.status}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-400 text-xs">{new Date(app.appliedAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Detail panel */}
        {selected && (
          <div className="w-80 shrink-0 bg-white rounded-2xl border border-gray-100 shadow-sm p-5 self-start sticky top-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-900">Volunteer Details</h3>
              <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>

            <div className="w-12 h-12 rounded-full bg-orange-500 flex items-center justify-center text-white font-bold text-lg mb-3">
              {(selected.volunteerId?.name || selected.volunteerName)?.[0]}
            </div>
            <p className="font-bold text-gray-900">{selected.volunteerId?.name || selected.volunteerName}</p>
            <p className="text-xs text-gray-400 mb-1">{selected.volunteerId?.email || selected.volunteerEmail}</p>
            <p className="text-xs text-gray-400 mb-4">{selected.volunteerId?.phone || selected.volunteerPhone}</p>

            <div className="space-y-2 text-sm mb-4">
              <div className="flex justify-between"><span className="text-gray-400 text-xs">Sector</span><span className="font-medium text-xs">{selected.sector}</span></div>
              <div className="flex justify-between"><span className="text-gray-400 text-xs">Category</span><span className="font-medium text-xs">{selected.category}</span></div>
              <div className="flex justify-between"><span className="text-gray-400 text-xs">Area</span><span className="font-medium text-xs">{selected.surveyId?.area || '—'}</span></div>
              <div className="flex justify-between"><span className="text-gray-400 text-xs">Status</span>
                <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${STATUS_COLOR[selected.status]}`}>{selected.status}</span>
              </div>
            </div>

            {vp && (
              <div className="border-t border-gray-100 pt-4 mb-4 space-y-2">
                <p className="text-xs font-bold text-gray-700 mb-2">Profile</p>
                {[
                  ['Age', vp.age], ['Gender', vp.gender], ['Qualification', vp.qualification],
                  ['Status', vp.currentStatus], ['Availability', vp.availableDays],
                  ['Travel', vp.willingToTravel === 'Yes' ? vp.maxTravelDistance : 'No'],
                  ['Emergency', vp.emergencyVolunteer], ['Prev Volunteer', vp.volunteeredBefore],
                ].filter(([, v]) => v).map(([k, v]) => (
                  <div key={k} className="flex justify-between">
                    <span className="text-gray-400 text-xs">{k}</span>
                    <span className="font-medium text-xs text-gray-700">{String(v)}</span>
                  </div>
                ))}
                {vp.skills?.length > 0 && (
                  <div><p className="text-xs text-gray-400 mb-1">Skills</p>
                    <div className="flex flex-wrap gap-1">
                      {vp.skills.map(s => <span key={s} className="px-2 py-0.5 bg-orange-50 text-orange-600 text-xs rounded-full">{s}</span>)}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Eligibility Match */}
            <div className="border border-gray-100 rounded-2xl p-4 mb-4 bg-gray-50">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-bold text-gray-700">Eligibility Match</p>
                <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${eligibility.color}`}>{eligibility.level}</span>
              </div>
              {/* Score bar */}
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden mb-3">
                <div className={`h-full rounded-full transition-all ${eligibility.barColor}`}
                  style={{ width: `${eligibility.score}%` }} />
              </div>
              <p className="text-xs text-gray-500 mb-2">{eligibility.score}% match for <strong>{selected.category}</strong> in {selected.sector}</p>
              {eligibility.positives.length > 0 && (
                <div className="mb-2">
                  {eligibility.positives.map((p, i) => (
                    <div key={i} className="flex items-start gap-1.5 mb-1">
                      <span className="text-green-500 text-xs mt-0.5">✓</span>
                      <span className="text-xs text-gray-600">{p}</span>
                    </div>
                  ))}
                </div>
              )}
              {eligibility.reasons.length > 0 && (
                <div>
                  {eligibility.reasons.map((r, i) => (
                    <div key={i} className="flex items-start gap-1.5 mb-1">
                      <span className="text-red-400 text-xs mt-0.5">✗</span>
                      <span className="text-xs text-gray-400">{r}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {selected.status === 'Interested' && (
              <div className="flex gap-2">
                <button onClick={() => updateStatus(selected._id, 'Approved')}
                  className="flex-1 py-2 bg-green-500 text-white text-xs font-bold rounded-xl hover:bg-green-600">
                  ✓ Approve
                </button>
                <button onClick={() => updateStatus(selected._id, 'Rejected')}
                  className="flex-1 py-2 bg-red-500 text-white text-xs font-bold rounded-xl hover:bg-red-600">
                  ✕ Reject
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
