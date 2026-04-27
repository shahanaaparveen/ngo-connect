import { useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, LabelList,
  PieChart, Pie, Legend,
} from 'recharts'

const COLORS = ['#f97316', '#3b82f6', '#10b981', '#8b5cf6', '#ef4444', '#f59e0b', '#06b6d4', '#ec4899', '#84cc16', '#14b8a6']

const NEG_KEYWORDS = [
  'poor', 'very poor', 'no access', 'no access at all', 'unsafe', 'very unsafe',
  'not prepared', 'not prepared at all', 'severely', 'extremely severely',
  'none available', 'open defecation', 'no internet access', 'almost constantly',
  'no formal education', 'no road access', 'no, none attend', 'negatively', 'very negatively',
  'difficult', 'not accessible', 'slum dwelling', 'temporary (kutcha)',
]

// Aggregate all responses for a question into option counts + percentages
function aggregateQuestion(question, responses) {
  const counts = {}
  question.options.forEach(o => { counts[o] = 0 })

  const qKey = String(question._id)

  responses.forEach(resp => {
    if (!resp || !resp.answers) return
    // answers is a plain object: { "questionObjectId": "selectedOption" }
    const val = resp.answers[qKey]
    if (val && counts[val] !== undefined) counts[val]++
  })

  const total = Object.values(counts).reduce((a, b) => a + b, 0)
  if (total === 0) return null

  return question.options.map(opt => ({
    name: opt,
    count: counts[opt],
    pct: Math.round((counts[opt] / total) * 100),
  }))
}

// Map question text AND top answer to sector
function getSector(questionText, topAnswer) {
  const t = (questionText + ' ' + (topAnswer || '')).toLowerCase()
  if (t.includes('health') || t.includes('hospital') || t.includes('clinic') || t.includes('medical') || t.includes('disease') || t.includes('medicine') || t.includes('checkup')) return 'Healthcare / Medical'
  if (t.includes('food') || t.includes('nutrition') || t.includes('meal') || t.includes('hunger') || t.includes('malnutrition')) return 'Food & Nutrition'
  if (t.includes('water') || t.includes('drinking') || t.includes('sanitation') || t.includes('toilet') || t.includes('drainage') || t.includes('garbage') || t.includes('waste') || t.includes('hygiene')) return 'Water & Sanitation'
  if (t.includes('shelter') || t.includes('housing') || t.includes('house') || t.includes('room') || t.includes('roof') || t.includes('living condition') || t.includes('pucca') || t.includes('kutcha')) return 'Shelter & Housing'
  if (t.includes('rescue') || t.includes('evacuat') || t.includes('trapped') || t.includes('missing')) return 'Rescue & Evacuation'
  if (t.includes('relief') || t.includes('supply') || t.includes('distribution') || t.includes('material') || t.includes('clothing')) return 'Relief Materials'
  if (t.includes('road') || t.includes('transport') || t.includes('electricity') || t.includes('power') || t.includes('infrastructure') || t.includes('street') || t.includes('bridge')) return 'Infrastructure & Utilities'
  if (t.includes('safe') || t.includes('security') || t.includes('crime') || t.includes('gender')) return 'Safety & Security'
  if (t.includes('mental') || t.includes('trauma') || t.includes('psychological') || t.includes('stress')) return 'Mental Health Support'
  if (t.includes('communication') || t.includes('network') || t.includes('internet') || t.includes('phone') || t.includes('digital')) return 'Communication & Digital'
  if (t.includes('education') || t.includes('school') || t.includes('college') || t.includes('learning')) return 'Education'
  if (t.includes('income') || t.includes('employment') || t.includes('job') || t.includes('livelihood') || t.includes('wage') || t.includes('skill') || t.includes('financial')) return 'Employment & Livelihood'
  if (t.includes('environment') || t.includes('pollution') || t.includes('tree') || t.includes('green') || t.includes('clean')) return 'Environment'
  return null
}

// For a question, find which sectors are needed based on ALL options with their response %
function getSectorScores(question, data) {
  const scores = {}
  data.forEach(d => {
    const sector = getSector(question.text, d.name)
    if (!sector) return
    if (!scores[sector]) scores[sector] = 0
    scores[sector] = Math.max(scores[sector], d.pct)
  })
  return scores
}
function negativeScore(data) {
  if (!data) return 0
  return data.reduce((sum, d) => {
    const isNeg = NEG_KEYWORDS.some(k => d.name.toLowerCase().includes(k))
    return sum + (isNeg ? d.pct : 0)
  }, 0)
}

// Pick the dominant negative option label
function worstOption(data) {
  if (!data) return ''
  const neg = data.filter(d => NEG_KEYWORDS.some(k => d.name.toLowerCase().includes(k)))
  if (!neg.length) return data.reduce((a, b) => b.pct > a.pct ? b : a, data[0]).name
  return neg.reduce((a, b) => b.pct > a.pct ? b : a, neg[0]).name
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-gray-200 rounded-xl px-3 py-2 shadow-lg text-xs">
      <p className="font-semibold text-gray-800 mb-1">{label || payload[0]?.name}</p>
      <p className="text-orange-500 font-bold">{payload[0]?.value}%</p>
      <p className="text-gray-400">{payload[0]?.payload?.count} responses</p>
    </div>
  )
}

function ChartCard({ title, description, children, onClick, active }) {
  return (
    <div onClick={onClick}
      className={`bg-white rounded-2xl border p-5 cursor-pointer transition-all select-none
        ${active ? 'border-orange-400 shadow-xl ring-1 ring-orange-200' : 'border-gray-100 hover:border-orange-200 hover:shadow-md'}`}>
      <div className="flex items-start justify-between mb-2">
        <h3 className="font-semibold text-gray-900 text-sm leading-snug flex-1 pr-2">{title}</h3>
        <span className="text-xs text-gray-300 shrink-0">{active ? '▲ hide' : '▼ info'}</span>
      </div>
      {active && (
        <div className="mb-3 px-3 py-2 bg-orange-50 border border-orange-100 rounded-xl">
          <p className="text-xs text-orange-700 leading-relaxed">{description}</p>
        </div>
      )}
      {children}
    </div>
  )
}

export default function AreaAnalysis({ survey, onBack }) {
  const [activeChart, setActiveChart] = useState(null)
  const toggle = (key) => setActiveChart(prev => prev === key ? null : key)

  const responses = survey.responses || []
  const totalResponses = responses.length

  // Build per-question chart data
  const questionData = (survey.questions || []).map(q => ({
    question: q,
    data: aggregateQuestion(q, responses),
  })).filter(({ data }) => data !== null)

  const ALL_SECTORS = [
    'Healthcare / Medical', 'Food & Nutrition', 'Water & Sanitation',
    'Shelter & Housing', 'Rescue & Evacuation', 'Relief Materials',
    'Infrastructure & Utilities', 'Safety & Security', 'Mental Health Support',
    'Communication & Digital', 'Education', 'Employment & Livelihood', 'Environment'
  ]

  // Build sector scores from all question options
  const sectorMap = {}
  ALL_SECTORS.forEach(s => { sectorMap[s] = { total: 0, count: 0 } })

  questionData.forEach(({ question, data }) => {
    // Get sector scores from each option's response %
    const scores = getSectorScores(question, data)
    Object.entries(scores).forEach(([sector, score]) => {
      if (!sectorMap[sector]) sectorMap[sector] = { total: 0, count: 0 }
      sectorMap[sector].total += score
      sectorMap[sector].count += 1
    })
    // Also map the question itself
    const qSector = getSector(question.text, '')
    if (qSector && sectorMap[qSector]) {
      const qScore = negativeScore(data)
      if (qScore > 0) {
        sectorMap[qSector].total += qScore
        sectorMap[qSector].count += 1
      }
    }
  })

  const topPriorities = ALL_SECTORS.map(sector => ({
    name: sector,
    score: sectorMap[sector].count > 0 ? Math.min(100, Math.round(sectorMap[sector].total / sectorMap[sector].count)) : 0,
  })).sort((a, b) => b.score - a.score)

  return (
    <div>
      <button onClick={onBack}
        className="flex items-center gap-1 text-sm text-gray-400 hover:text-orange-500 mb-4 transition-colors">
        ← Back to Dashboard
      </button>

      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{survey.area} — Survey Analysis</h1>
        <div className="flex flex-wrap gap-2 mt-2">
          {[
            survey.location?.city && `📍 ${survey.location.city}`,
            survey.location?.district && survey.location.district,
            survey.location?.state && survey.location.state,
            survey.areaCategory && `🏙️ ${survey.areaCategory}`,
            survey.areaNature && survey.areaNature,
            survey.ongoingIssue && `⚠️ ${survey.ongoingIssue}`,
            survey.urgency && `🔴 ${survey.urgency} urgency`,
          ].filter(Boolean).map(tag => (
            <span key={tag} className="text-xs bg-gray-100 text-gray-600 px-3 py-1 rounded-full">{tag}</span>
          ))}
        </div>
        <div className="mt-3 flex gap-4">
          <div className="bg-orange-50 border border-orange-100 rounded-xl px-4 py-2 text-center">
            <p className="text-xl font-bold text-orange-500">{totalResponses}</p>
            <p className="text-xs text-gray-500">Total Responses</p>
          </div>
          <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-2 text-center">
            <p className="text-xl font-bold text-blue-500">{questionData.length}</p>
            <p className="text-xs text-gray-500">Questions Answered</p>
          </div>
          <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-2 text-center">
            <p className="text-xl font-bold text-red-500">{topPriorities.length}</p>
            <p className="text-xs text-gray-500">Priority Issues</p>
          </div>
        </div>
      </div>

      {totalResponses === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-16 text-center">
          <span className="text-5xl">📊</span>
          <p className="mt-4 text-gray-500 font-medium">No responses collected yet</p>
          <p className="text-sm text-gray-400 mt-1">Share this survey with residents to start collecting data.</p>
        </div>
      ) : (
        <div className="space-y-8">

          {/* ── Per-question charts ── */}
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-1">Question-wise Response Analysis</h2>
            <p className="text-xs text-gray-400 mb-4">Click any chart card to see what it shows</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {questionData.map(({ question, data }, qi) => {
                const usePie = question.options.length <= 4
                const key = `q-${qi}`
                const isActive = activeChart === key
                const total = data.reduce((s, d) => s + d.count, 0)
                const topAnswer = [...data].sort((a, b) => b.pct - a.pct)[0]

                return (
                  <ChartCard
                    key={key}
                    title={`Q${qi + 1}. ${question.text}`}
                    description={`This ${usePie ? 'pie chart' : 'bar chart'} shows how ${total} residents responded. The most common answer was "${topAnswer?.name}" (${topAnswer?.pct}%). ${NEG_KEYWORDS.some(k => topAnswer?.name?.toLowerCase().includes(k)) ? '⚠️ This indicates a concern that needs attention.' : '✅ Responses are generally positive.'}`}
                    onClick={() => toggle(key)}
                    active={isActive}>
                    <ResponsiveContainer width="100%" height={220}>
                      {usePie ? (
                        <PieChart>
                          <Pie data={data} dataKey="pct" nameKey="name"
                            cx="50%" cy="50%" outerRadius={75} innerRadius={30}
                            label={({ name, pct }) => pct > 5 ? `${pct}%` : ''}>
                            {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                          </Pie>
                          <Tooltip content={<CustomTooltip />} />
                          <Legend iconSize={10} wrapperStyle={{ fontSize: '11px' }} />
                        </PieChart>
                      ) : (
                        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 40, left: 4, bottom: 4 }}>
                          <XAxis type="number" unit="%" tick={{ fontSize: 10 }} domain={[0, 100]} />
                          <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={120} />
                          <Tooltip content={<CustomTooltip />} />
                          <Bar dataKey="pct" radius={[0, 6, 6, 0]}>
                            {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                            <LabelList dataKey="pct" position="right" formatter={v => `${v}%`} style={{ fontSize: 10, fill: '#6b7280' }} />
                          </Bar>
                        </BarChart>
                      )}
                    </ResponsiveContainer>
                    <p className="text-xs text-gray-400 mt-2 text-center">{total} responses · most common: <span className="font-semibold text-gray-600">{topAnswer?.name}</span></p>
                  </ChartCard>
                )
              })}
            </div>
          </div>

          {/* ── Conclusion / Priority Section ── */}
          {topPriorities.length > 0 && (
            <div>
              <h2 className="text-lg font-bold text-gray-900 mb-1">📌 Conclusion — Priority Action Areas</h2>
              <p className="text-xs text-gray-400 mb-4">
                Based on negative responses. Higher % = more residents reported poor conditions = higher priority for NGO intervention.
              </p>
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart data={topPriorities}
                    margin={{ top: 10, right: 10, left: 0, bottom: 80 }}>
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-40} textAnchor="end" interval={0} />
                    <YAxis unit="%" tick={{ fontSize: 10 }} domain={[0, 100]} />
                    <Tooltip formatter={(v) => [`${v}%`, 'Need Score']} />
                    <Bar dataKey="score" radius={[6, 6, 0, 0]} maxBarSize={48}>
                      {topPriorities.map((item, i) => (
                        <Cell key={i}
                          fill={item.score >= 60 ? '#ef4444'
                            : item.score >= 40 ? '#f97316'
                            : item.score >= 20 ? '#f59e0b'
                            : '#3b82f6'} />
                      ))}
                      <LabelList dataKey="score" position="top"
                        formatter={v => `${v}%`}
                        style={{ fontSize: 10, fontWeight: 600, fill: '#374151' }} />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
                {/* Legend */}
                <div className="flex flex-wrap gap-3 mt-4 justify-center">
                  {[['#ef4444', 'Critical (≥60%)'], ['#f97316', 'High (≥40%)'], ['#f59e0b', 'Medium (≥20%)'], ['#3b82f6', 'Low (<20%)']].map(([color, label]) => (
                    <div key={label} className="flex items-center gap-1.5">
                      <div className="w-3 h-3 rounded-sm" style={{ background: color }} />
                      <span className="text-xs text-gray-500">{label}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 p-3 bg-blue-50 border border-blue-100 rounded-xl">
                  <p className="text-xs text-blue-700 font-semibold mb-1">📋 Admin Decision Summary</p>
                  <p className="text-xs text-blue-600 leading-relaxed">
                    Based on <strong>{totalResponses}</strong> responses from <strong>{survey.area}</strong>, the top {Math.min(3, topPriorities.length)} sectors needing immediate NGO intervention are: <strong>{topPriorities.slice(0, 3).map(p => p.name).join(', ')}</strong>. Focus resources on these sectors first.
                  </p>
                </div>
              </div>
            </div>
          )}

          {topPriorities.length === 0 && (
            <div className="bg-green-50 border border-green-200 rounded-2xl p-6 text-center">
              <span className="text-3xl">✅</span>
              <p className="mt-2 text-green-700 font-semibold">All responses are positive!</p>
              <p className="text-sm text-green-600 mt-1">No critical issues detected in {survey.area}. Continue monitoring.</p>
            </div>
          )}

        </div>
      )}
    </div>
  )
}
