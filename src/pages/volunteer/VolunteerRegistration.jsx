import { useState } from 'react'

const SKILLS = ['Medical / First Aid', 'Teaching / Education', 'Cooking / Food Distribution', 'Rescue Operations', 'Driving', 'Technical / IT', 'Communication / Public Speaking', 'Construction / Repair', 'Data Entry / Documentation', 'Counselling / Mental Health', 'Legal Aid', 'Photography / Media']
const SECTORS = ['Healthcare', 'Education', 'Food Distribution', 'Disaster Relief', 'Environment', 'Women Empowerment', 'Child Welfare', 'Elderly Care', 'Technology Support', 'Water & Sanitation', 'Shelter & Housing', 'Employment & Skills', 'Infrastructure', 'Awareness & Campaigns', 'Resource Distribution']

const inp = 'w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-orange-400 bg-gray-50 focus:bg-white'

export default function VolunteerRegistration({ onComplete }) {
  const [step, setStep] = useState(1)
  const [form, setForm] = useState({
    age: '', gender: '', address: '', state: '', district: '', city: '', pincode: '',
    qualification: '', fieldOfStudy: '', currentStatus: '',
    skills: [], interestedSectors: [],
    availableDays: '', availableTime: '', willingToTravel: '', maxTravelDistance: '',
    emergencyVolunteer: '', trainedInDisaster: '',
    volunteeredBefore: '', prevOrganization: '', prevWorkType: '',
  })

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const toggleArr = (k, v) => setForm(f => ({
    ...f, [k]: f[k].includes(v) ? f[k].filter(x => x !== v) : [...f[k], v]
  }))

  const steps = ['Location Details', 'Education & Skills', 'Interested Sectors', 'Availability', 'Experience']

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-blue-50 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-2xl bg-white rounded-3xl shadow-xl overflow-hidden">
        {/* Header */}
        <div className="bg-gray-900 px-8 py-6">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center text-white font-bold text-sm">N</span>
            <span className="font-bold text-white">NGO <span className="text-orange-400">Connect</span></span>
          </div>
          <h1 className="text-xl font-bold text-white">Volunteer Registration</h1>
          <p className="text-gray-400 text-sm mt-1">Complete your profile to start volunteering</p>
          <div className="flex gap-1 mt-4">
            {steps.map((s, i) => (
              <div key={i} className={`flex-1 h-1.5 rounded-full transition-all ${i + 1 <= step ? 'bg-orange-500' : 'bg-gray-700'}`} />
            ))}
          </div>
          <p className="text-xs text-gray-400 mt-2">Step {step} of {steps.length} — {steps[step - 1]}</p>
        </div>

        <div className="px-8 py-6">

          {/* STEP 1: Location Details */}
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="font-bold text-gray-900 mb-4">Location Details</h2>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-xs font-semibold text-gray-500 mb-1 block">State *</label>
                  <input required value={form.state} onChange={e => set('state', e.target.value)} className={inp} placeholder="State" /></div>
                <div><label className="text-xs font-semibold text-gray-500 mb-1 block">District *</label>
                  <input required value={form.district} onChange={e => set('district', e.target.value)} className={inp} placeholder="District" /></div>
                <div><label className="text-xs font-semibold text-gray-500 mb-1 block">City / Village *</label>
                  <input required value={form.city} onChange={e => set('city', e.target.value)} className={inp} placeholder="City or Village" /></div>
                <div><label className="text-xs font-semibold text-gray-500 mb-1 block">Pincode</label>
                  <input value={form.pincode} onChange={e => set('pincode', e.target.value)} className={inp} placeholder="Pincode" /></div>
              </div>
            </div>
          )}

          {/* STEP 2: Education & Skills */}
          {step === 2 && (
            <div className="space-y-5">
              <h2 className="font-bold text-gray-900 mb-2">Education & Skills</h2>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-xs font-semibold text-gray-500 mb-1 block">Highest Qualification *</label>
                  <select required value={form.qualification} onChange={e => set('qualification', e.target.value)} className={inp}>
                    <option value="">Select</option>
                    {['School', 'Diploma', "UG (Bachelor's)", "PG (Master's)", 'PhD', 'Other'].map(q => <option key={q}>{q}</option>)}
                  </select></div>
                <div><label className="text-xs font-semibold text-gray-500 mb-1 block">Field of Study</label>
                  <select value={form.fieldOfStudy} onChange={e => set('fieldOfStudy', e.target.value)} className={inp}>
                    <option value="">Select</option>
                    {['Engineering', 'Medicine / Healthcare', 'Arts / Humanities', 'Commerce / Business', 'Science', 'Law', 'Education', 'Other'].map(f => <option key={f}>{f}</option>)}
                  </select></div>
                <div className="col-span-2"><label className="text-xs font-semibold text-gray-500 mb-1 block">Current Status *</label>
                  <select required value={form.currentStatus} onChange={e => set('currentStatus', e.target.value)} className={inp}>
                    <option value="">Select</option>
                    {['Student', 'Working Professional', 'Unemployed', 'Retired', 'Homemaker'].map(s => <option key={s}>{s}</option>)}
                  </select></div>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 mb-2 block">Skills (select all that apply)</label>
                <div className="grid grid-cols-2 gap-2">
                  {SKILLS.map(s => (
                    <button key={s} type="button" onClick={() => toggleArr('skills', s)}
                      className={`px-3 py-2.5 border-2 rounded-xl text-xs text-left transition-all ${form.skills.includes(s) ? 'bg-orange-50 border-orange-400 text-orange-700 font-semibold' : 'border-gray-200 text-gray-600 hover:border-orange-300'}`}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Interested Sectors */}
          {step === 3 && (
            <div>
              <h2 className="font-bold text-gray-900 mb-1">Interested Sectors</h2>
              <p className="text-xs text-gray-400 mb-4">Select sectors you want to volunteer in</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {SECTORS.map(s => (
                  <button key={s} type="button" onClick={() => toggleArr('interestedSectors', s)}
                    className={`px-3 py-2.5 border-2 rounded-xl text-sm text-left transition-all ${form.interestedSectors.includes(s) ? 'bg-blue-50 border-blue-400 text-blue-700 font-semibold' : 'border-gray-200 text-gray-600 hover:border-blue-300'}`}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 4: Availability & Emergency */}
          {step === 4 && (
            <div className="space-y-4">
              <h2 className="font-bold text-gray-900 mb-2">Availability & Emergency Response</h2>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-xs font-semibold text-gray-500 mb-1 block">Available Days *</label>
                  <select required value={form.availableDays} onChange={e => set('availableDays', e.target.value)} className={inp}>
                    <option value="">Select</option>
                    {['Weekdays', 'Weekends', 'Anytime'].map(d => <option key={d}>{d}</option>)}
                  </select></div>
                <div><label className="text-xs font-semibold text-gray-500 mb-1 block">Available Time *</label>
                  <select required value={form.availableTime} onChange={e => set('availableTime', e.target.value)} className={inp}>
                    <option value="">Select</option>
                    {['Morning', 'Afternoon', 'Evening', 'Flexible'].map(t => <option key={t}>{t}</option>)}
                  </select></div>
              </div>
              <div><label className="text-xs font-semibold text-gray-500 mb-1 block">Willing to Travel?</label>
                <div className="flex gap-3">
                  {['Yes', 'No'].map(v => (
                    <button key={v} type="button" onClick={() => set('willingToTravel', v)}
                      className={`flex-1 py-2.5 border-2 rounded-xl text-sm font-semibold transition-all ${form.willingToTravel === v ? 'bg-orange-500 border-orange-500 text-white' : 'border-gray-200 text-gray-600 hover:border-orange-300'}`}>
                      {v}
                    </button>
                  ))}
                </div>
              </div>
              {form.willingToTravel === 'Yes' && (
                <div><label className="text-xs font-semibold text-gray-500 mb-1 block">Max Travel Distance</label>
                  <select value={form.maxTravelDistance} onChange={e => set('maxTravelDistance', e.target.value)} className={inp}>
                    <option value="">Select</option>
                    {['5 km', '10 km', '20+ km'].map(d => <option key={d}>{d}</option>)}
                  </select></div>
              )}
              {[['emergencyVolunteer', 'Will you volunteer in emergency situations?'], ['trainedInDisaster', 'Are you trained in disaster response?']].map(([key, label]) => (
                <div key={key}>
                  <label className="text-xs font-semibold text-gray-500 mb-1 block">{label}</label>
                  <div className="flex gap-3">
                    {['Yes', 'No'].map(v => (
                      <button key={v} type="button" onClick={() => set(key, v)}
                        className={`flex-1 py-2.5 border-2 rounded-xl text-sm font-semibold transition-all ${form[key] === v ? 'bg-orange-500 border-orange-500 text-white' : 'border-gray-200 text-gray-600 hover:border-orange-300'}`}>
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* STEP 5: Experience */}
          {step === 5 && (
            <div className="space-y-4">
              <h2 className="font-bold text-gray-900 mb-2">Volunteer Experience</h2>
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">Have you volunteered before?</label>
                <div className="flex gap-3">
                  {['Yes', 'No'].map(v => (
                    <button key={v} type="button" onClick={() => set('volunteeredBefore', v)}
                      className={`flex-1 py-2.5 border-2 rounded-xl text-sm font-semibold transition-all ${form.volunteeredBefore === v ? 'bg-orange-500 border-orange-500 text-white' : 'border-gray-200 text-gray-600 hover:border-orange-300'}`}>
                      {v}
                    </button>
                  ))}
                </div>
              </div>
              {form.volunteeredBefore === 'Yes' && (
                <>
                  <div><label className="text-xs font-semibold text-gray-500 mb-1 block">Organization Name</label>
                    <input value={form.prevOrganization} onChange={e => set('prevOrganization', e.target.value)} className={inp} placeholder="e.g. Red Cross" /></div>
                  <div><label className="text-xs font-semibold text-gray-500 mb-1 block">Type of Work</label>
                    <input value={form.prevWorkType} onChange={e => set('prevWorkType', e.target.value)} className={inp} placeholder="e.g. Teaching, Medical camp" /></div>
                </>
              )}
            </div>
          )}

          {/* Navigation */}
          <div className="flex gap-3 mt-8">
            {step > 1 && (
              <button onClick={() => setStep(s => s - 1)}
                className="flex-1 py-3 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 text-sm">
                ← Back
              </button>
            )}
            {step < steps.length ? (
              <button onClick={() => setStep(s => s + 1)}
                className="flex-1 py-3 bg-orange-500 text-white font-semibold rounded-xl hover:bg-orange-600 text-sm">
                Next →
              </button>
            ) : (
              <button onClick={() => onComplete(form)}
                className="flex-1 py-3 bg-gray-900 text-white font-semibold rounded-xl hover:bg-orange-500 transition-colors text-sm">
                Complete Registration ✓
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
