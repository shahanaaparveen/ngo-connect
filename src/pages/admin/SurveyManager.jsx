import { useState, useEffect } from 'react'
import { Document, Packer, Paragraph, HeadingLevel, TextRun } from 'docx'
import { saveAs } from 'file-saver'
import jsPDF from 'jspdf'
import { getSurveys, addSurvey, updateSurvey, deleteSurvey, publishSurvey } from '../../utils/surveyStore'
import { generateRiskQuestions } from '../../utils/riskQuestions'

const BLANK = {
  area: '', date: '',
  location: { state: '', district: '', city: '', village: '', pincode: '' },
  areaCategory: 'Urban', areaNature: 'Residential',
  characteristics: [], volunteerNeeds: [], problemType: '', ongoingIssue: '', urgency: 'Low', questions: [],
}

const CHARS = ['Cultural area', 'Tourist area', 'Tech hub', 'Slum / low-income area', 'Disaster-prone area', 'Education hub']
const VOLUNTEER_NEEDS = ['Healthcare', 'Food Distribution', 'Shelter & Housing', 'Education', 'Disaster Relief', 'Water & Sanitation', 'Environment', 'Women Empowerment', 'Child Welfare', 'Elderly Care', 'Employment & Skills', 'Technology Support', 'Infrastructure', 'Awareness & Campaigns', 'Resource Distribution']

const PROBLEM_ISSUES = {
  Emergency: ['Flood', 'Cyclone / Storm', 'Earthquake', 'Tsunami', 'Landslide', 'Disease outbreak', 'Epidemic / Pandemic', 'Building collapse'],
  'High-Risk': ['Drought', 'Heatwave', 'Cold wave', 'Malnutrition', 'Lack of medical facilities', 'Water pollution', 'Air pollution', 'Industrial waste', 'Power failure', 'Road damage', 'Transport disruption'],
  'General Issues': ['Loss of livelihood', 'Crime / safety issues', 'Gender safety', 'Child labor', 'Migration issues', 'Deforestation', 'Climate change impact'],
}

export default function SurveyManager() {
  const [surveys, setSurveys] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [publishing, setPublishing] = useState(false)
  const [publishedMsg, setPublishedMsg] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [activeSurvey, setActiveSurvey] = useState(null)
  const [draft, setDraft] = useState(BLANK)
  const [newQText, setNewQText] = useState('')
  const [newQOpts, setNewQOpts] = useState([''])

  useEffect(() => { reload() }, [])

  const reload = async () => {
    setLoading(true)
    try { setSurveys(await getSurveys()) } catch { setSurveys([]) }
    setLoading(false)
  }

  const resetDraft = () => { setDraft(BLANK); setNewQText(''); setNewQOpts(['']) }
  const setLoc = (k, v) => setDraft(d => ({ ...d, location: { ...d.location, [k]: v } }))
  const toggleChar = (c) => setDraft(d => ({
    ...d, characteristics: d.characteristics.includes(c)
      ? d.characteristics.filter(x => x !== c) : [...d.characteristics, c]
  }))
  const toggleNeed = (n) => setDraft(d => ({
    ...d, volunteerNeeds: (d.volunteerNeeds || []).includes(n)
      ? d.volunteerNeeds.filter(x => x !== n) : [...(d.volunteerNeeds || []), n]
  }))

  const generateQuestions = () => {
    const area = draft.area || draft.location.city || draft.location.district || 'this area'
    const noRisk = !draft.problemType || draft.problemType === ''
    const qs = []

    if (noRisk) {
      // 1. Living Conditions
      qs.push(
        { category: 'Living Conditions', text: `How would you rate the overall living conditions in ${area}?`, options: ['Excellent', 'Good', 'Average', 'Poor', 'Very Poor'] },
        { category: 'Living Conditions', text: 'How many people live in your household?', options: ['1–2', '3–5', '6–10', 'More than 10'] },
        { category: 'Living Conditions', text: 'What type of housing do you live in?', options: ['Permanent (Pucca)', 'Semi-permanent', 'Temporary (Kutcha)', 'Slum dwelling', 'Other'] },
        { category: 'Living Conditions', text: 'Do you have proper housing/shelter?', options: ['Yes, fully adequate', 'Partially adequate', 'Not adequate', 'No proper shelter'] },
        { category: 'Living Conditions', text: 'How many rooms are available in your house?', options: ['1 room', '2–3 rooms', '4–5 rooms', 'More than 5 rooms'] },
        { category: 'Living Conditions', text: 'Do you have access to basic household facilities (electricity, water, ventilation)?', options: ['All facilities available', 'Most facilities available', 'Few facilities available', 'No basic facilities'] },
        { category: 'Living Conditions', text: 'Is your house safe from weather conditions (rain, heat, floods)?', options: ['Very safe', 'Safe', 'Neutral', 'Unsafe', 'Very unsafe'] },
        { category: 'Living Conditions', text: 'Do you feel the basic living conditions in your area need improvement? If yes, in which areas?', options: ['Better housing/shelter', 'Clean drinking water', 'Electricity supply', 'Sanitation/toilets', 'Waste management', 'Road and drainage', 'Ventilation/space in houses', 'No improvement needed'] },
      )
      // 2. Water & Sanitation
      qs.push(
        { category: 'Water & Sanitation', text: 'Do you have access to clean drinking water?', options: ['Always', 'Sometimes', 'Rarely', 'Never'] },
        { category: 'Water & Sanitation', text: 'What is your main source of drinking water?', options: ['Tap water', 'Borewell', 'Tanker supply', 'River/pond', 'Other'] },
        { category: 'Water & Sanitation', text: 'Is there a toilet facility available at your home?', options: ['Yes (private)', 'Shared', 'Public toilet', 'No facility'] },
        { category: 'Water & Sanitation', text: 'How is garbage managed in your area?', options: ['Regular collection', 'Occasional collection', 'Irregular', 'No system'] },
        { category: 'Water & Sanitation', text: 'Do you face water shortage issues?', options: ['Never', 'Occasionally', 'Frequently', 'Always'] },
        { category: 'Water & Sanitation', text: 'What needs improvement in water & sanitation?', options: ['Clean drinking water', 'Toilets', 'Drainage system', 'Waste management', 'Hygiene awareness', 'No improvement needed'] },
      )
      // 3. Healthcare
      qs.push(
        { category: 'Healthcare', text: 'Do you have access to nearby hospitals/clinics?', options: ['Very easy', 'Accessible', 'Difficult', 'No access'] },
        { category: 'Healthcare', text: 'How often do you or your family face health issues?', options: ['Rarely', 'Sometimes', 'Frequently', 'Very frequently'] },
        { category: 'Healthcare', text: 'Do you receive regular health checkups?', options: ['Yes regularly', 'Occasionally', 'Rarely', 'Never'] },
        { category: 'Healthcare', text: 'What type of healthcare facility do you use?', options: ['Government hospital', 'Private hospital', 'Clinic', 'Traditional healer', 'None'] },
        { category: 'Healthcare', text: 'What is the major healthcare issue in your area?', options: ['Lack of hospitals', 'High cost', 'Poor quality', 'Distance', 'No issue'] },
        { category: 'Healthcare', text: 'What healthcare support is needed?', options: ['Free medical camps', 'Medicines', 'Ambulance', 'Health awareness', 'Better hospitals', 'No improvement needed'] },
      )
      // 4. Education
      qs.push(
        { category: 'Education', text: 'Are children in your household attending school?', options: ['All', 'Most', 'Few', 'None'] },
        { category: 'Education', text: 'What is the main reason for not attending school?', options: ['Financial issues', 'Distance', 'Lack of interest', 'Family responsibilities', 'Not applicable'] },
        { category: 'Education', text: 'Do you have access to educational resources?', options: ['Yes fully', 'Limited', 'Very limited', 'None'] },
        { category: 'Education', text: 'Are there enough schools nearby?', options: ['Yes', 'Somewhat', 'Few', 'None'] },
        { category: 'Education', text: 'Do students have access to digital learning?', options: ['Yes', 'Limited', 'No'] },
        { category: 'Education', text: 'What improvements are needed in education?', options: ['Better schools', 'Free education', 'Digital learning', 'Transport facilities', 'Scholarships', 'No improvement needed'] },
      )
      // 5. Employment & Income
      qs.push(
        { category: 'Employment & Income', text: 'What is your primary source of income?', options: ['Agriculture', 'Business', 'Job', 'Daily wage', 'Other'] },
        { category: 'Employment & Income', text: 'Are you satisfied with your job opportunities?', options: ['Very satisfied', 'Satisfied', 'Neutral', 'Not satisfied'] },
        { category: 'Employment & Income', text: 'Do you face unemployment issues?', options: ['No', 'Occasionally', 'Frequently', 'Always'] },
        { category: 'Employment & Income', text: 'What is your monthly income range?', options: ['< ₹10,000', '₹10k–₹25k', '₹25k–₹50k', '> ₹50k'] },
        { category: 'Employment & Income', text: 'Do you have access to skill development programs?', options: ['Yes', 'Limited', 'No'] },
        { category: 'Employment & Income', text: 'What employment support is needed?', options: ['Job opportunities', 'Skill training', 'Financial support', 'Business support', 'Government schemes', 'No improvement needed'] },
      )
      // 6. Infrastructure & Transport
      qs.push(
        { category: 'Infrastructure & Transport', text: 'Are roads in your area in good condition?', options: ['Excellent', 'Good', 'Average', 'Poor'] },
        { category: 'Infrastructure & Transport', text: 'Do you have access to public transport?', options: ['Easily available', 'Limited', 'Rare', 'Not available'] },
        { category: 'Infrastructure & Transport', text: 'Do you face traffic issues?', options: ['Never', 'Sometimes', 'Frequently', 'Always'] },
        { category: 'Infrastructure & Transport', text: 'How is street lighting in your area?', options: ['Very good', 'Good', 'Poor', 'Not available'] },
        { category: 'Infrastructure & Transport', text: 'Are drainage systems working properly?', options: ['Yes', 'Partially', 'Poor', 'Not available'] },
        { category: 'Infrastructure & Transport', text: 'What infrastructure improvements are needed?', options: ['Roads', 'Transport', 'Drainage', 'Street lights', 'Public facilities', 'No improvement needed'] },
      )
      // 7. Digital & Communication
      qs.push(
        { category: 'Digital & Communication', text: 'Do you have access to internet services?', options: ['High-speed', 'Moderate', 'Poor', 'No access'] },
        { category: 'Digital & Communication', text: 'Do you use smartphones?', options: ['Yes (daily)', 'Occasionally', 'Rarely', 'No'] },
        { category: 'Digital & Communication', text: 'Do you face network issues?', options: ['Never', 'Sometimes', 'Frequently', 'Always'] },
        { category: 'Digital & Communication', text: 'Do you use online services (banking, education)?', options: ['Regularly', 'Sometimes', 'Rarely', 'Never'] },
        { category: 'Digital & Communication', text: 'Are digital services affordable for you?', options: ['Very affordable', 'Affordable', 'Expensive', 'Very expensive'] },
        { category: 'Digital & Communication', text: 'What digital support is needed?', options: ['Internet access', 'Digital literacy', 'Affordable data', 'Online services awareness', 'Devices (phones/laptops)', 'No improvement needed'] },
      )
      // 8. Environment
      qs.push(
        { category: 'Environment', text: 'Is your area clean and pollution-free?', options: ['Very clean', 'Clean', 'Average', 'Polluted'] },
        { category: 'Environment', text: 'Do you face air pollution issues?', options: ['Never', 'Sometimes', 'Frequently', 'Always'] },
        { category: 'Environment', text: 'Do you face water pollution issues?', options: ['Never', 'Sometimes', 'Frequently', 'Always'] },
        { category: 'Environment', text: 'How is waste management in your area?', options: ['Excellent', 'Good', 'Poor', 'No system'] },
        { category: 'Environment', text: 'Are there green spaces (parks/trees) in your area?', options: ['Plenty', 'Some', 'Few', 'None'] },
        { category: 'Environment', text: 'What environmental improvements are needed?', options: ['Clean environment', 'Waste management', 'Tree plantation', 'Pollution control', 'Water conservation', 'No improvement needed'] },
      )
    } else {
      const riskQs = generateRiskQuestions(draft)
      riskQs.forEach(q => qs.push(q))
    }

    // Dynamic question based on area characteristics (1 question)
    if (draft.characteristics.length > 0) {
      const c = draft.characteristics[0]
      if (c.includes('Cultural'))
        qs.push({ category: 'Area Characteristics', text: 'Are cultural practices and traditional events supported and preserved in your area?', options: ['Yes, fully supported', 'Partially supported', 'Rarely supported', 'Not supported at all'] })
      else if (c.includes('Tourist'))
        qs.push({ category: 'Area Characteristics', text: 'Do tourism activities positively impact your daily life and local facilities?', options: ['Very positively', 'Positively', 'No impact', 'Negatively', 'Very negatively'] })
      else if (c.includes('Tech hub'))
        qs.push({ category: 'Area Characteristics', text: 'Are there sufficient tech job opportunities and reliable digital services in your area?', options: ['Yes, excellent', 'Good', 'Average', 'Poor', 'No opportunities'] })
      else if (c.includes('Slum'))
        qs.push({ category: 'Area Characteristics', text: 'Do you receive adequate government support for basic needs (water, shelter, sanitation)?', options: ['Yes, fully', 'Partially', 'Very little', 'No support at all'] })
      else if (c.includes('Disaster-prone'))
        qs.push({ category: 'Area Characteristics', text: 'Are you prepared for potential disasters and do you receive early warning alerts?', options: ['Fully prepared with alerts', 'Somewhat prepared', 'Minimally prepared', 'Not prepared, no alerts'] })
      else if (c.includes('Education hub'))
        qs.push({ category: 'Area Characteristics', text: 'Are educational institutions and skill development opportunities easily accessible in your area?', options: ['Very accessible', 'Accessible', 'Somewhat difficult', 'Not accessible'] })
    }

    setDraft(d => ({ ...d, questions: qs.map((q, i) => ({ ...q, id: Date.now() + i })) }))
  }

  const updateQText = (id, val) => setDraft(d => ({ ...d, questions: d.questions.map(q => q.id === id ? { ...q, text: val } : q) }))
  const updateQOpt = (id, idx, val) => setDraft(d => ({ ...d, questions: d.questions.map(q => q.id === id ? { ...q, options: q.options.map((o, i) => i === idx ? val : o) } : q) }))
  const addOptToQ = (id) => setDraft(d => ({ ...d, questions: d.questions.map(q => q.id === id ? { ...q, options: [...q.options, ''] } : q) }))
  const removeOptFromQ = (id, idx) => setDraft(d => ({ ...d, questions: d.questions.map(q => q.id === id ? { ...q, options: q.options.filter((_, i) => i !== idx) } : q) }))
  const removeQ = (id) => setDraft(d => ({ ...d, questions: d.questions.filter(q => q.id !== id) }))

  const addCustomQ = () => {
    if (!newQText.trim()) return
    const opts = newQOpts.filter(o => o.trim())
    setDraft(d => ({ ...d, questions: [...d.questions, { id: Date.now(), text: newQText.trim(), options: opts.length ? opts : ['Yes', 'No'] }] }))
    setNewQText(''); setNewQOpts([''])
  }

  const saveDraft = async () => {
    if (!draft.area || !draft.date) return
    setSaving(true)
    try {
      if (activeSurvey) {
        await updateSurvey(activeSurvey._id, { ...draft, status: 'Draft' })
      } else {
        await addSurvey(draft)
      }
      await reload()
      resetDraft(); setShowCreate(false); setActiveSurvey(null)
    } catch {
      alert('Failed to save. Make sure the backend server is running on port 5000.')
    }
    setSaving(false)
  }

  const openSurvey = (s) => {
    setActiveSurvey(s)
    setDraft({ ...s, questions: (s.questions || []).map(q => ({ ...q, id: q.id || q._id || Date.now() })) })
    setShowCreate(true)
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this survey? This cannot be undone.')) return
    try {
      await deleteSurvey(id)
      await reload()
    } catch {
      alert('Failed to delete. Make sure backend is running.')
    }
  }

  const handlePublish = async (id) => {
    setPublishing(true)
    setPublishedMsg('')
    try {
      await publishSurvey(id)
      await reload()
      setPublishedMsg('Survey published! Users can now see and answer it.')
      setTimeout(() => setPublishedMsg(''), 4000)
    } catch {
      alert('Failed to publish. Make sure backend is running.')
    }
    setPublishing(false)
  }

  const formatLines = (s) => [
    `Area: ${s.area}`, `Date: ${s.date}`,
    `Location: ${[s.location?.city, s.location?.district, s.location?.state].filter(Boolean).join(', ')}`,
    `Village: ${s.location?.village || 'N/A'}`, `Pincode: ${s.location?.pincode || 'N/A'}`,
    `Category: ${s.areaCategory}`, `Nature: ${s.areaNature}`,
    `Characteristics: ${s.characteristics?.join(', ') || 'None'}`,
    `Issue: ${s.ongoingIssue || 'None'}`, `Urgency: ${s.urgency}`, '',
    ...s.questions.flatMap((q, i) => [`${i + 1}. ${q.text}`, `   Options: ${q.options.join(' | ')}`, ''])
  ]

  const exportPdf = (s) => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' })
    let y = 40
    doc.setFontSize(14); doc.setTextColor(234, 88, 12)
    doc.text('NGO Connect - Survey Questions', 40, y); y += 24
    doc.setFontSize(10); doc.setTextColor(0, 0, 0)
    formatLines(s).forEach(line => {
      if (y > 760) { doc.addPage(); y = 40 }
      doc.text(line, 40, y); y += 16
    })
    doc.save(`${s.area}-survey.pdf`)
  }

  const exportDocx = async (s) => {
    const doc = new Document({ sections: [{ children: [
      new Paragraph({ text: 'NGO Connect - Survey Questions', heading: HeadingLevel.HEADING_1 }),
      ...formatLines(s).map(t => new Paragraph({ children: [new TextRun(t)] }))
    ]}] })
    saveAs(await Packer.toBlob(doc), `${s.area}-survey.docx`)
  }

  const printSurvey = (s) => {
    const w = window.open('', '_blank')
    w.document.write(`<html><head><title>${s.area} Survey</title>
    <style>body{font-family:Arial,sans-serif;padding:32px;color:#111}h1{color:#ea580c}
    .q{margin-bottom:16px;border-left:3px solid #ea580c;padding-left:12px}
    .qt{font-weight:bold;font-size:13px}.opts{color:#555;font-size:12px;margin-top:4px}</style></head><body>
    <h1>Survey: ${s.area}</h1>
    <p style="color:#888;font-size:12px">Date: ${s.date} | ${s.areaCategory} | ${s.areaNature} | Urgency: ${s.urgency}</p>
    ${s.questions.map((q, i) => `<div class="q"><div class="qt">Q${i + 1}. ${q.text}</div>
    <div class="opts">Options: ${q.options.join(' | ')}</div></div>`).join('')}
    </body></html>`)
    w.document.close(); w.focus(); w.print()
  }

  const statusCls = { Draft: 'bg-yellow-100 text-yellow-700', Published: 'bg-green-100 text-green-700', Completed: 'bg-blue-100 text-blue-700', Ready: 'bg-blue-100 text-blue-700' }
  const inp = 'px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-orange-400 w-full'

  const QuestionsPanel = () => (
    <div className="mt-6 border border-gray-200 rounded-2xl p-5 bg-gray-50">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h4 className="font-bold text-gray-900">Questions ({draft.questions.length})</h4>
          <p className="text-xs text-gray-400">Edit, delete or add questions</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => exportPdf(draft)} className="px-3 py-1.5 bg-red-500 text-white text-xs font-semibold rounded-xl hover:bg-red-600">Export PDF</button>
          <button onClick={() => exportDocx(draft)} className="px-3 py-1.5 bg-blue-600 text-white text-xs font-semibold rounded-xl hover:bg-blue-700">Export Word</button>
          <button onClick={() => printSurvey(draft)} className="px-3 py-1.5 bg-gray-700 text-white text-xs font-semibold rounded-xl hover:bg-gray-800">Print</button>
        </div>
      </div>
      <div className="space-y-4">
        {draft.questions.map((q, qi) => (
          <div key={q.id} className="bg-white border border-gray-200 rounded-2xl p-4">
            <div className="flex items-start justify-between gap-3 mb-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-orange-500">Q{qi + 1}</span>
                {q.category && <span className="text-xs bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full font-medium">{q.category}</span>}
              </div>
              <button onClick={() => removeQ(q.id)} className="text-xs text-red-500 hover:text-red-700 font-semibold">Delete</button>
            </div>
            <textarea value={q.text} rows={2} onChange={e => updateQText(q.id, e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-orange-400 resize-none mb-3" />
            <p className="text-xs font-semibold text-gray-600 mb-2">Options</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-2">
              {q.options.map((opt, oi) => (
                <div key={oi} className="flex gap-2">
                  <input value={opt} onChange={e => updateQOpt(q.id, oi, e.target.value)}
                    className="flex-1 px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-orange-400" />
                  {q.options.length > 1 && (
                    <button onClick={() => removeOptFromQ(q.id, oi)} className="text-red-400 hover:text-red-600 text-xs px-1">X</button>
                  )}
                </div>
              ))}
            </div>
            <button onClick={() => addOptToQ(q.id)} className="text-xs font-semibold text-orange-500 hover:text-orange-700">+ Add Option</button>
          </div>
        ))}
      </div>
      <div className="mt-4 border border-dashed border-gray-300 rounded-2xl p-4 bg-white">
        <p className="text-sm font-bold text-gray-900 mb-3">Add New Question</p>
        <textarea value={newQText} onChange={e => setNewQText(e.target.value)} rows={2} placeholder="Enter question text..."
          className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-orange-400 resize-none mb-3" />
        <p className="text-xs font-semibold text-gray-600 mb-2">Options</p>
        <div className="space-y-2 mb-2">
          {newQOpts.map((opt, i) => (
            <div key={i} className="flex gap-2">
              <input value={opt} onChange={e => setNewQOpts(prev => prev.map((o, j) => j === i ? e.target.value : o))}
                placeholder={`Option ${i + 1}`}
                className="flex-1 px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-orange-400" />
              {newQOpts.length > 1 && (
                <button onClick={() => setNewQOpts(prev => prev.filter((_, j) => j !== i))} className="text-red-400 hover:text-red-600 text-xs px-1">X</button>
              )}
            </div>
          ))}
        </div>
        <div className="flex gap-2 mt-2">
          <button onClick={() => setNewQOpts(p => [...p, ''])} className="px-3 py-1.5 bg-orange-50 text-orange-600 text-xs font-semibold rounded-xl hover:bg-orange-100">+ Add Option</button>
          <button onClick={addCustomQ} className="px-4 py-1.5 bg-gray-900 text-white text-xs font-semibold rounded-xl hover:bg-orange-500 transition-colors">Add Question</button>
        </div>
      </div>

      {/* Publish Button */}
      {publishedMsg && (
        <div className="mt-4 px-4 py-3 bg-green-50 border border-green-200 rounded-xl text-sm text-green-700 font-medium">
          ✅ {publishedMsg}
        </div>
      )}
      <div className="mt-5 pt-5 border-t border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-gray-900">Ready to send to users?</p>
            <p className="text-xs text-gray-400 mt-0.5">Publishing will make this survey visible to all registered users</p>
          </div>
          <button
            onClick={() => activeSurvey ? handlePublish(activeSurvey._id) : saveDraft().then(() => reload())}
            disabled={publishing || draft.questions.length === 0}
            className="px-6 py-2.5 bg-green-500 text-white text-sm font-bold rounded-xl hover:bg-green-600 transition-colors disabled:opacity-40 flex items-center gap-2">
            {publishing ? 'Publishing...' : 'Publish Survey'}
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Survey Manager</h1>
          <p className="text-sm text-gray-500 mt-1">Create area surveys, generate questions, edit and export</p>
        </div>
        <button onClick={() => { resetDraft(); setActiveSurvey(null); setShowCreate(true) }}
          className="px-5 py-2.5 bg-orange-500 text-white text-sm font-semibold rounded-xl hover:bg-orange-600 transition-colors">
          + New Survey
        </button>
      </div>

      {showCreate && (
        <div className="bg-white rounded-2xl border border-orange-200 shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-900 text-lg">{activeSurvey ? `Editing: ${activeSurvey.area}` : 'Create New Survey'}</h3>
            <button onClick={() => { setShowCreate(false); setActiveSurvey(null); resetDraft() }}
              className="text-gray-400 hover:text-gray-600 text-sm">Close</button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <div><label className="text-xs font-semibold text-gray-600 mb-1 block">Area Name *</label>
              <input placeholder="e.g. Kanyakumari Coastal Region" value={draft.area}
                onChange={e => setDraft(d => ({ ...d, area: e.target.value }))} className={inp} /></div>
            <div><label className="text-xs font-semibold text-gray-600 mb-1 block">Survey Due Date *</label>
              <input type="date" value={draft.date}
                onChange={e => setDraft(d => ({ ...d, date: e.target.value }))} className={inp} /></div>
          </div>

          <div className="border border-gray-200 rounded-2xl p-5 mb-4">
            <h4 className="font-bold text-gray-900 mb-1">1. Location Details</h4>
            <p className="text-xs text-gray-400 mb-4">Define where the survey is happening</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[['State', 'state'], ['District', 'district'], ['City / Town / Municipality', 'city'], ['Village (optional)', 'village'], ['Pincode', 'pincode']].map(([ph, k]) => (
                <input key={k} placeholder={ph} value={draft.location[k]}
                  onChange={e => setLoc(k, e.target.value)} className={inp} />
              ))}
            </div>
          </div>

          <div className="border border-gray-200 rounded-2xl p-5 mb-4">
            <h4 className="font-bold text-gray-900 mb-1">2. Area Type</h4>
            <p className="text-xs text-gray-400 mb-4">Helps generate environment-specific questions</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><label className="text-xs font-semibold text-gray-600 mb-1 block">Area Category</label>
                <select value={draft.areaCategory} onChange={e => setDraft(d => ({ ...d, areaCategory: e.target.value }))} className={inp}>
                  {['Urban', 'Rural', 'Semi-Urban'].map(o => <option key={o}>{o}</option>)}
                </select></div>
              <div><label className="text-xs font-semibold text-gray-600 mb-1 block">Area Nature</label>
                <select value={draft.areaNature} onChange={e => setDraft(d => ({ ...d, areaNature: e.target.value }))} className={inp}>
                  {['Residential', 'Industrial', 'Agricultural', 'Coastal', 'Tribal'].map(o => <option key={o}>{o}</option>)}
                </select></div>
            </div>
          </div>

          <div className="border border-gray-200 rounded-2xl p-5 mb-4">
            <h4 className="font-bold text-gray-900 mb-1">3. Area Characteristics</h4>
            <p className="text-xs text-gray-400 mb-4">Select all that apply</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {CHARS.map(c => (
                <button key={c} type="button" onClick={() => toggleChar(c)}
                  className={`px-3 py-2.5 border rounded-xl text-sm text-left transition-colors ${draft.characteristics.includes(c) ? 'bg-orange-50 border-orange-400 text-orange-700 font-semibold' : 'border-gray-200 text-gray-600 hover:border-orange-300'}`}>
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="border border-gray-200 rounded-2xl p-5 mb-4">
            <h4 className="font-bold text-gray-900 mb-1">4. Risk & Problem Context</h4>
            <p className="text-xs text-gray-400 mb-4">Select problem type to reveal specific issues</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-600 mb-1 block">Problem Type</label>
                <select value={draft.problemType || ''}
                  onChange={e => setDraft(d => ({ ...d, problemType: e.target.value, ongoingIssue: '' }))}
                  className={inp}>
                  <option value="">None (No Risk)</option>
                  <option value="Emergency">🚨 Emergency</option>
                  <option value="High-Risk">⚠️ High-Risk</option>
                  <option value="General Issues">📋 General Issues</option>
                </select>
              </div>
              {draft.problemType && (
                <div>
                  <label className="text-xs font-semibold text-gray-600 mb-1 block">Specific Issue</label>
                  <select value={draft.ongoingIssue || ''}
                    onChange={e => setDraft(d => ({ ...d, ongoingIssue: e.target.value }))}
                    className={inp}>
                    <option value="">Select issue...</option>
                    {(PROBLEM_ISSUES[draft.problemType] || []).map(issue => (
                      <option key={issue} value={issue}>{issue}</option>
                    ))}
                  </select>
                </div>
              )}
              <div>
                <label className="text-xs font-semibold text-gray-600 mb-1 block">Urgency Level</label>
                <select value={draft.urgency}
                  onChange={e => setDraft(d => ({ ...d, urgency: e.target.value }))}
                  className={inp}>
                  {['Low', 'Medium', 'High'].map(o => <option key={o}>{o}</option>)}
                </select>
              </div>
            </div>
            {draft.problemType && (
              <div className="mt-3 flex flex-wrap gap-2">
                {(PROBLEM_ISSUES[draft.problemType] || []).map(issue => (
                  <button key={issue} type="button"
                    onClick={() => setDraft(d => ({ ...d, ongoingIssue: issue }))}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors
                      ${ draft.ongoingIssue === issue
                        ? draft.problemType === 'Emergency' ? 'bg-red-500 text-white border-red-500'
                          : draft.problemType === 'High-Risk' ? 'bg-orange-500 text-white border-orange-500'
                          : 'bg-blue-500 text-white border-blue-500'
                        : 'bg-white text-gray-600 border-gray-200 hover:border-orange-300'}`}>
                    {issue}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-3 mb-2">
            <button onClick={generateQuestions}
              className="px-5 py-2.5 bg-orange-500 text-white text-sm font-semibold rounded-xl hover:bg-orange-600 transition-colors">
              Generate Questions
            </button>
            <button onClick={saveDraft} disabled={!draft.area || !draft.date || saving}
              className="px-5 py-2.5 bg-gray-900 text-white text-sm font-semibold rounded-xl hover:bg-orange-500 transition-colors disabled:opacity-40">
              {saving ? 'Saving...' : 'Save Survey'}
            </button>
          </div>

          {draft.questions.length > 0 && <QuestionsPanel />}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-bold text-gray-900">All Surveys ({surveys.length})</h2>
        </div>
        {loading ? (
          <div className="px-6 py-12 text-center text-gray-400 text-sm">Loading surveys...</div>
        ) : surveys.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="mt-3 text-gray-400 text-sm">No surveys yet. Click "+ New Survey" to create one.</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                {['Area', 'Location', 'Due Date', 'Questions', 'Status', 'Action'].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {surveys.map(s => (
                <tr key={s._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-4 font-medium text-gray-900">{s.area}</td>
                  <td className="px-5 py-4 text-gray-500 text-xs">{[s.location?.city, s.location?.district, s.location?.state].filter(Boolean).join(', ') || '-'}</td>
                  <td className="px-5 py-4 text-gray-600">{s.date || '-'}</td>
                  <td className="px-5 py-4 text-gray-600">{s.questions?.length || 0}</td>
                  <td className="px-5 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${statusCls[s.status] || 'bg-gray-100 text-gray-600'}`}>{s.status}</span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <button onClick={() => openSurvey(s)}
                        className="text-xs font-semibold text-orange-500 hover:text-orange-700 transition-colors">
                        View / Edit
                      </button>
                      <span className="text-gray-200">|</span>
                      <button onClick={() => handleDelete(s._id)}
                        className="text-xs font-semibold text-red-400 hover:text-red-600 transition-colors">
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
