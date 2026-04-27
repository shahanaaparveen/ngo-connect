import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getSurveys, submitResponse } from '../utils/surveyStore'

export default function UserDashboard() {
  const [surveys, setSurveys] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeSurvey, setActiveSurvey] = useState(null)
  const [answers, setAnswers] = useState({})
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!user) { navigate('/login'); return }
    getSurveys()
      .then(data => {
        const userPincode = user.location?.pincode?.trim()
        const userDistrict = user.location?.district?.toLowerCase().trim()
        const userCity = user.location?.city?.toLowerCase().trim()

        const filtered = data.filter(s => {
          if (s.status !== 'Published') return false
          const sPincode = s.location?.pincode?.trim()
          const sDistrict = s.location?.district?.toLowerCase().trim()
          const sCity = s.location?.city?.toLowerCase().trim()
          // Match by pincode first, fallback to district, then city
          if (userPincode && sPincode && userPincode === sPincode) return true
          if (userDistrict && sDistrict && userDistrict === sDistrict) return true
          if (userCity && sCity && userCity === sCity) return true
          return false
        })
        setSurveys(filtered)
      })
      .catch(() => setSurveys([]))
      .finally(() => setLoading(false))
  }, [user, navigate])

  const startSurvey = (survey) => { setActiveSurvey(survey); setAnswers({}) }

  const submitSurvey = async () => {
    try {
      await submitResponse(activeSurvey._id, answers, user._id)
      setSurveys(prev => prev.map(s => s._id === activeSurvey._id ? { ...s, _completed: true } : s))
      setActiveSurvey(null)
      setAnswers({})
    } catch {
      alert('Failed to submit. Make sure backend is running.')
    }
  }

  const isCompleted = (s) =>
    s._completed ||
    (user.completedSurveys || []).map(String).includes(String(s._id))

  const statusColor = {
    Draft: 'bg-blue-100 text-blue-700',
    Completed: 'bg-green-100 text-green-700',
    Ready: 'bg-orange-100 text-orange-700',
  }

  if (!user) return null

  if (activeSurvey) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-3xl mx-auto px-4 py-8">
          <button onClick={() => setActiveSurvey(null)}
            className="flex items-center gap-1 text-sm text-gray-400 hover:text-orange-500 mb-6">
            ← Back
          </button>
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-1">{activeSurvey.area}</h2>
            <p className="text-sm text-gray-400 mb-6">
              {[activeSurvey.location?.city, activeSurvey.location?.district, activeSurvey.location?.state].filter(Boolean).join(', ')}
            </p>
            <div className="space-y-5">
              {activeSurvey.questions.map((q, i) => (
                <div key={String(q._id)} className="border border-gray-100 rounded-2xl p-5 bg-gray-50">
                  <p className="font-semibold text-gray-900 mb-3 text-sm">{i + 1}. {q.text}</p>
                  <div className="space-y-2">
                    {q.options.map((opt, oi) => (
                      <label key={oi} className="flex items-center gap-3 cursor-pointer">
                        <input type="radio" name={`q-${String(q._id)}`} value={opt}
                          checked={answers[String(q._id)] === opt}
                          onChange={() => setAnswers(a => ({ ...a, [String(q._id)]: opt }))}
                          className="w-4 h-4 text-orange-500 focus:ring-orange-400" />
                        <span className="text-sm text-gray-700">{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-end mt-6">
              <button onClick={submitSurvey}
                disabled={Object.keys(answers).length !== activeSurvey.questions.length}
                className="px-6 py-2.5 bg-orange-500 text-white text-sm font-semibold rounded-xl hover:bg-orange-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                Submit Survey
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Welcome, {user.name}!</h1>
            <p className="text-sm text-gray-500 mt-1">Surveys available in your area</p>
          </div>
          <button onClick={() => { logout(); navigate('/') }}
            className="px-4 py-2 bg-gray-100 text-gray-700 text-sm rounded-xl hover:bg-gray-200 transition-colors">
            Logout
          </button>
        </div>

        {loading ? (
          <div className="text-center py-12 text-gray-400 text-sm">Loading surveys...</div>
        ) : surveys.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <span className="text-4xl">📋</span>
            <p className="mt-3 text-gray-500 font-medium">No surveys available for your area yet.</p>
            <p className="text-xs text-gray-400 mt-1">
              Surveys will appear here once the admin publishes them for your location.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {surveys.map(s => (
              <div key={s._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-bold text-gray-900 text-sm">{s.area}</h3>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${isCompleted(s) ? 'bg-green-100 text-green-700' : statusColor[s.status] || 'bg-gray-100 text-gray-600'}`}>
                    {isCompleted(s) ? 'Completed' : s.status}
                  </span>
                </div>
                <p className="text-xs text-gray-400 mb-1">{[s.location?.city, s.location?.district, s.location?.state].filter(Boolean).join(', ')}</p>
                <p className="text-xs text-gray-400 mb-4">Due: {s.date} · {s.questions?.length || 0} questions</p>
                {isCompleted(s) ? (
                  <div className="w-full py-2 bg-green-50 text-green-700 text-xs font-semibold rounded-xl text-center">✓ Completed</div>
                ) : (
                  <button onClick={() => startSurvey(s)}
                    className="w-full py-2 bg-orange-500 text-white text-xs font-semibold rounded-xl hover:bg-orange-600 transition-colors">
                    Take Survey
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
