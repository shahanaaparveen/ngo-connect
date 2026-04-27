import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { getSurveys } from '../../utils/surveyStore'
import VolunteerRegistration from './VolunteerRegistration'

const API = 'http://localhost:5000/api'

const SECTORS = [
  { name: 'Healthcare / Medical', key: 'Healthcare', img: 'https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=400&q=80', gradient: 'from-red-400 to-rose-600', bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-700', categories: ['First aid', 'Medical camps', 'Vaccination support', 'Mental health support'] },
  { name: 'Food & Nutrition', key: 'Food Distribution', img: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=400&q=80', gradient: 'from-orange-400 to-amber-500', bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-700', categories: ['Food distribution', 'Community kitchens', 'Malnutrition support'] },
  { name: 'Shelter & Housing', key: 'Shelter & Housing', img: 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=400&q=80', gradient: 'from-yellow-400 to-orange-400', bg: 'bg-yellow-50', border: 'border-yellow-200', text: 'text-yellow-700', categories: ['Temporary shelters', 'Disaster housing support', 'Repairing damaged homes'] },
  { name: 'Education', key: 'Education', img: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=400&q=80', gradient: 'from-blue-400 to-indigo-600', bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700', categories: ['Teaching children', 'Adult literacy', 'Digital education'] },
  { name: 'Disaster Relief', key: 'Disaster Relief', img: 'https://images.unsplash.com/photo-1547683905-f686c993aae5?w=400&q=80', gradient: 'from-cyan-500 to-blue-600', bg: 'bg-cyan-50', border: 'border-cyan-200', text: 'text-cyan-700', categories: ['Rescue operations', 'Flood / earthquake response', 'Emergency supply distribution'] },
  { name: 'Water & Sanitation', key: 'Water & Sanitation', img: 'https://images.unsplash.com/photo-1541544537156-7627a7a4aa1c?w=400&q=80', gradient: 'from-sky-400 to-cyan-500', bg: 'bg-sky-50', border: 'border-sky-200', text: 'text-sky-700', categories: ['Clean drinking water supply', 'Toilet facilities', 'Hygiene awareness'] },
  { name: 'Environment', key: 'Environment', img: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&q=80', gradient: 'from-green-400 to-emerald-600', bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-700', categories: ['Tree planting', 'Waste management', 'Clean-up drives'] },
  { name: 'Women Empowerment', key: 'Women Empowerment', img: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&q=80', gradient: 'from-purple-400 to-pink-500', bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-700', categories: ['Skill training', 'Awareness programs', 'Safety initiatives'] },
  { name: 'Child Welfare', key: 'Child Welfare', img: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=400&q=80', gradient: 'from-pink-400 to-rose-500', bg: 'bg-pink-50', border: 'border-pink-200', text: 'text-pink-700', categories: ['Child protection', 'Nutrition programs', 'Education support'] },
  { name: 'Elderly Care', key: 'Elderly Care', img: 'https://images.unsplash.com/photo-1516307365426-bea591f05011?w=400&q=80', gradient: 'from-amber-400 to-yellow-500', bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-700', categories: ['Assistance for senior citizens', 'Health support', 'Daily care help'] },
  { name: 'Employment & Skills', key: 'Employment & Skills', img: 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=400&q=80', gradient: 'from-teal-400 to-green-500', bg: 'bg-teal-50', border: 'border-teal-200', text: 'text-teal-700', categories: ['Job training', 'Career guidance', 'Entrepreneurship support'] },
  { name: 'Technology Support', key: 'Technology Support', img: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&q=80', gradient: 'from-violet-400 to-purple-600', bg: 'bg-violet-50', border: 'border-violet-200', text: 'text-violet-700', categories: ['Teaching digital skills', 'App / system support', 'Data entry help'] },
  { name: 'Infrastructure', key: 'Infrastructure', img: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=400&q=80', gradient: 'from-stone-400 to-gray-600', bg: 'bg-stone-50', border: 'border-stone-200', text: 'text-stone-700', categories: ['Road repair assistance', 'School building support', 'Basic facilities setup'] },
  { name: 'Awareness & Campaigns', key: 'Awareness & Campaigns', img: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=80', gradient: 'from-fuchsia-400 to-pink-600', bg: 'bg-fuchsia-50', border: 'border-fuchsia-200', text: 'text-fuchsia-700', categories: ['Health awareness', 'Government schemes awareness', 'Social campaigns'] },
  { name: 'Resource Distribution', key: 'Resource Distribution', img: 'https://images.unsplash.com/photo-1593113598332-cd288d649433?w=400&q=80', gradient: 'from-lime-400 to-green-500', bg: 'bg-lime-50', border: 'border-lime-200', text: 'text-lime-700', categories: ['Clothes distribution', 'Books distribution', 'Medicines distribution'] },
]

const URGENCY_COLOR = { High: 'bg-red-100 text-red-700', Medium: 'bg-yellow-100 text-yellow-700', Low: 'bg-green-100 text-green-700' }

// Determine which sectors an area needs based on its survey data
function getAreaSectors(survey) {
  if (!survey) return []
  const sectors = new Set()
  const issue = (survey.ongoingIssue || '').toLowerCase()
  const problemType = (survey.problemType || '').toLowerCase()
  const chars = (survey.characteristics || []).map(c => c.toLowerCase())
  const volunteerNeeds = survey.volunteerNeeds || []

  // From volunteerNeeds field (admin-set)
  volunteerNeeds.forEach(n => sectors.add(n))

  // From ongoingIssue / problemType
  if (issue.includes('flood') || issue.includes('tsunami') || issue.includes('cyclone') || issue.includes('earthquake') || issue.includes('landslide') || issue.includes('building collapse')) {
    sectors.add('Disaster Relief'); sectors.add('Shelter & Housing'); sectors.add('Water & Sanitation')
  }
  if (issue.includes('disease') || issue.includes('epidemic') || issue.includes('pandemic') || issue.includes('medical')) {
    sectors.add('Healthcare')
  }
  if (issue.includes('drought') || issue.includes('water')) {
    sectors.add('Water & Sanitation')
  }
  if (issue.includes('malnutrition') || issue.includes('food')) {
    sectors.add('Food Distribution')
  }
  if (issue.includes('heatwave') || issue.includes('cold wave')) {
    sectors.add('Healthcare'); sectors.add('Shelter & Housing')
  }
  if (issue.includes('pollution') || issue.includes('deforestation') || issue.includes('climate')) {
    sectors.add('Environment')
  }
  if (issue.includes('livelihood') || issue.includes('employment') || issue.includes('migration')) {
    sectors.add('Employment & Skills')
  }
  if (issue.includes('crime') || issue.includes('safety') || issue.includes('gender')) {
    sectors.add('Women Empowerment')
  }
  if (issue.includes('child')) {
    sectors.add('Child Welfare')
  }
  if (issue.includes('road') || issue.includes('infrastructure') || issue.includes('power') || issue.includes('transport')) {
    sectors.add('Infrastructure')
  }
  if (problemType === 'emergency') {
    sectors.add('Disaster Relief'); sectors.add('Healthcare')
  }

  // From characteristics
  chars.forEach(c => {
    if (c.includes('slum') || c.includes('low-income')) {
      sectors.add('Shelter & Housing'); sectors.add('Water & Sanitation'); sectors.add('Food Distribution')
    }
    if (c.includes('education')) { sectors.add('Education') }
    if (c.includes('disaster')) { sectors.add('Disaster Relief') }
    if (c.includes('coastal')) { sectors.add('Water & Sanitation'); sectors.add('Disaster Relief') }
    if (c.includes('tribal')) { sectors.add('Awareness & Campaigns'); sectors.add('Education') }
    if (c.includes('tourist')) { sectors.add('Awareness & Campaigns') }
    if (c.includes('tech')) { sectors.add('Technology Support') }
  })

  // For any published survey with urgency, add general support
  if (survey.urgency === 'High') {
    sectors.add('Healthcare'); sectors.add('Resource Distribution')
  }
  if (survey.urgency === 'Medium' || survey.urgency === 'High') {
    sectors.add('Awareness & Campaigns')
  }

  // Every area always needs at least these general sectors
  sectors.add('Education')
  sectors.add('Employment & Skills')

  return [...sectors]
}

export default function VolunteerDashboard() {
  const { user, logout, updateProfile } = useAuth()
  const navigate = useNavigate()
  const [surveys, setSurveys] = useState([])
  const [myInterests, setMyInterests] = useState([])
  const [view, setView] = useState('home') // home | areas | detail | myapps
  const [selectedSector, setSelectedSector] = useState(null)
  const [selectedSurvey, setSelectedSurvey] = useState(null)
  const [showProfile, setShowProfile] = useState(false)
  const [editProfile, setEditProfile] = useState(false)
  const [profileForm, setProfileForm] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [successMsg, setSuccessMsg] = useState('')

  const openProfile = async () => {
    // Always fetch fresh data from MongoDB
    try {
      const id = user?._id || user?.id
      const res = await fetch(`http://localhost:5000/api/users/${id}`)
      const fresh = res.ok ? await res.json() : user
      const vp = fresh?.volunteerProfile || {}
      setProfileForm({
        name: fresh.name || '',
        phone: fresh.phone || '',
        age: fresh.age || vp.age || '',
        gender: fresh.gender || vp.gender || '',
        qualification: vp.qualification || '',
        currentStatus: vp.currentStatus || '',
        skills: Array.isArray(vp.skills) && vp.skills.length ? vp.skills
          : (fresh.skills ? fresh.skills.split(',').map(s => s.trim()).filter(Boolean) : []),
        interestedSectors: Array.isArray(vp.interestedSectors) ? vp.interestedSectors : [],
        availableDays: vp.availableDays || fresh.availability || '',
        availableTime: vp.availableTime || '',
        willingToTravel: vp.willingToTravel || '',
        emergencyVolunteer: vp.emergencyVolunteer || '',
        volunteeredBefore: vp.volunteeredBefore || '',
        prevOrganization: vp.prevOrganization || '',
      })
    } catch {
      const vp = user?.volunteerProfile || {}
      setProfileForm({
        name: user?.name || '', phone: user?.phone || '',
        age: user?.age || '', gender: user?.gender || '',
        qualification: vp.qualification || '', currentStatus: vp.currentStatus || '',
        skills: Array.isArray(vp.skills) ? vp.skills : [],
        interestedSectors: Array.isArray(vp.interestedSectors) ? vp.interestedSectors : [],
        availableDays: vp.availableDays || '', availableTime: vp.availableTime || '',
        willingToTravel: vp.willingToTravel || '', emergencyVolunteer: vp.emergencyVolunteer || '',
        volunteeredBefore: vp.volunteeredBefore || '', prevOrganization: vp.prevOrganization || '',
      })
    }
    setEditProfile(false)
    setShowProfile(true)
  }

  const saveProfile = async () => {
    try {
      const id = user?._id || user?.id
      const res = await fetch(`http://localhost:5000/api/users/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: profileForm.name,
          phone: profileForm.phone,
          age: profileForm.age,
          gender: profileForm.gender,
          volunteerProfile: { ...user?.volunteerProfile, ...profileForm }
        })
      })
      if (res.ok) {
        const result = await res.json()
        const newUser = { ...user, ...result.user, id: result.user._id }
        localStorage.setItem('ngo_user', JSON.stringify(newUser))
        setEditProfile(false)
      } else {
        alert('Failed to save profile.')
      }
    } catch { alert('Failed to save.') }
  }

  const [registered, setRegistered] = useState(() => {
    // Read fresh from localStorage to avoid stale state
    try {
      const stored = JSON.parse(localStorage.getItem('ngo_user'))
      const sectors = stored?.volunteerProfile?.interestedSectors
      return Array.isArray(sectors) && sectors.length > 0
    } catch { return false }
  })

  useEffect(() => {
    if (!user) { navigate('/login'); return }
    getSurveys().then(setSurveys).catch(() => setSurveys([]))
    fetchMyInterests()
  }, [user])

  const fetchMyInterests = async () => {
    if (!user?._id) return
    try {
      const res = await fetch(`${API}/volunteer-applications/volunteer/${user._id}`)
      const data = await res.json()
      setMyInterests(Array.isArray(data) ? data : [])
    } catch { setMyInterests([]) }
  }

  const handleRegistrationComplete = async (profileData) => {
    try {
      const id = user?._id || user?.id
      if (!id) { setRegistered(true); return }

      const payload = {
        volunteerProfile: {
          ...profileData,
          skills: Array.isArray(profileData.skills) ? profileData.skills : [],
          interestedSectors: Array.isArray(profileData.interestedSectors) ? profileData.interestedSectors : [],
        },
        isProfileComplete: true,
        location: {
          state: profileData.state || '',
          district: profileData.district || '',
          city: profileData.city || '',
          pincode: profileData.pincode || '',
        }
      }

      const res = await fetch(`http://localhost:5000/api/users/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (res.ok) {
        const result = await res.json()
        const newUser = { ...user, ...result.user, id: result.user._id }
        localStorage.setItem('ngo_user', JSON.stringify(newUser))
        setRegistered(true)
      } else {
        const err = await res.json()
        console.error('Save failed:', err)
        setRegistered(true)
      }
    } catch (e) {
      console.error('Registration save failed:', e)
      setRegistered(true)
    }
  }

  const handleInterested = async (survey, sector, category) => {
    setSubmitting(true)
    setSuccessMsg('')
    try {
      const res = await fetch(`${API}/volunteer-applications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ volunteerId: user._id, surveyId: survey._id, sector, category }),
      })
      const data = await res.json()
      if (!res.ok) { alert(data.message); setSubmitting(false); return }
      setSuccessMsg(`You've expressed interest in "${category}" at ${survey.area}!`)
      fetchMyInterests()
    } catch { alert('Failed. Make sure backend is running.') }
    setSubmitting(false)
  }

  const hasInterest = (surveyId, sector, category) =>
    myInterests.some(i => String(i.surveyId?._id || i.surveyId) === String(surveyId) && i.sector === sector && i.category === category)

  // Areas matching selected sector
  const sectorAreas = selectedSector
    ? (surveys || []).filter(s => {
        try {
          const areaSectors = getAreaSectors(s)
          return areaSectors.some(n =>
            n.toLowerCase() === selectedSector.key.toLowerCase() ||
            n.toLowerCase().includes(selectedSector.key.toLowerCase()) ||
            selectedSector.key.toLowerCase().includes(n.toLowerCase())
          )
        } catch { return false }
      })
    : []

  if (!user) return null

  // Show registration if not done
  if (!registered) {
    return <VolunteerRegistration onComplete={handleRegistrationComplete} />
  }

  const inp = 'w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-orange-400 disabled:bg-gray-50'
  const SKILL_LIST = ['Medical / First Aid', 'Teaching / Education', 'Cooking / Food Distribution', 'Rescue Operations', 'Driving', 'Technical / IT', 'Communication / Public Speaking', 'Construction / Repair', 'Data Entry / Documentation', 'Counselling / Mental Health', 'Legal Aid', 'Photography / Media']
  const SECTOR_LIST = ['Healthcare', 'Education', 'Food Distribution', 'Disaster Relief', 'Environment', 'Women Empowerment', 'Child Welfare', 'Elderly Care', 'Technology Support', 'Water & Sanitation', 'Shelter & Housing', 'Employment & Skills', 'Infrastructure', 'Awareness & Campaigns', 'Resource Distribution']
  const toggleArr = (key, val) => setProfileForm(f => ({ ...f, [key]: f[key].includes(val) ? f[key].filter(x => x !== val) : [...f[key], val] }))

  return (
    <div className="min-h-screen bg-gray-50">

      {/* PROFILE MODAL */}
      {showProfile && profileForm && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center px-4 py-8 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-orange-500 flex items-center justify-center text-white font-bold text-lg">{user?.name?.[0]}</div>
                <div>
                  <p className="font-bold text-gray-900">{user?.name}</p>
                  <span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full font-semibold">Volunteer</span>
                </div>
              </div>
              <div className="flex gap-2">
                {!editProfile
                  ? <button onClick={() => setEditProfile(true)} className="px-4 py-1.5 bg-orange-500 text-white text-xs font-semibold rounded-xl hover:bg-orange-600">Edit Profile</button>
                  : <>
                      <button onClick={saveProfile} className="px-4 py-1.5 bg-green-500 text-white text-xs font-semibold rounded-xl hover:bg-green-600">Save</button>
                      <button onClick={() => setEditProfile(false)} className="px-4 py-1.5 bg-gray-100 text-gray-700 text-xs font-semibold rounded-xl hover:bg-gray-200">Cancel</button>
                    </>
                }
                <button onClick={() => setShowProfile(false)} className="text-gray-400 hover:text-gray-600 text-xl px-2">✕</button>
              </div>
            </div>
            <div className="px-6 py-5 space-y-5 max-h-[75vh] overflow-y-auto">
              {/* Basic */}
              <div>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">Basic Information</p>
                <div className="grid grid-cols-2 gap-3">
                  {[['Full Name', 'name', 'text'], ['Phone', 'phone', 'text'], ['Age', 'age', 'number'], ['Email', 'email', 'email']].map(([label, key, type]) => (
                    <div key={key}>
                      <label className="text-xs font-semibold text-gray-500 mb-1 block">{label}</label>
                      <input type={type} value={key === 'email' ? user?.email : profileForm[key]} disabled={key === 'email' || !editProfile}
                        onChange={e => setProfileForm(f => ({ ...f, [key]: e.target.value }))}
                        className={inp} />
                    </div>
                  ))}
                  <div>
                    <label className="text-xs font-semibold text-gray-500 mb-1 block">Gender</label>
                    <select value={profileForm.gender} disabled={!editProfile} onChange={e => setProfileForm(f => ({ ...f, gender: e.target.value }))} className={inp}>
                      <option value="">Select</option>
                      {['Male', 'Female', 'Other', 'Prefer not to say'].map(g => <option key={g}>{g}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-500 mb-1 block">Current Status</label>
                    <select value={profileForm.currentStatus} disabled={!editProfile} onChange={e => setProfileForm(f => ({ ...f, currentStatus: e.target.value }))} className={inp}>
                      <option value="">Select</option>
                      {['Student', 'Working Professional', 'Unemployed', 'Retired', 'Homemaker'].map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
              </div>
              {/* Skills */}
              <div>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">Skills</p>
                <div className="flex flex-wrap gap-2">
                  {SKILL_LIST.map(s => (
                    <button key={s} type="button" disabled={!editProfile}
                      onClick={() => editProfile && toggleArr('skills', s)}
                      className={`px-3 py-1.5 rounded-xl text-xs border-2 transition-all ${profileForm.skills.includes(s) ? 'bg-orange-50 border-orange-400 text-orange-700 font-semibold' : 'border-gray-200 text-gray-500'} ${editProfile ? 'cursor-pointer hover:border-orange-300' : 'cursor-default'}`}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              {/* Interested Sectors */}
              <div>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">Interested Sectors</p>
                <div className="flex flex-wrap gap-2">
                  {SECTOR_LIST.map(s => (
                    <button key={s} type="button" disabled={!editProfile}
                      onClick={() => editProfile && toggleArr('interestedSectors', s)}
                      className={`px-3 py-1.5 rounded-xl text-xs border-2 transition-all ${profileForm.interestedSectors.includes(s) ? 'bg-blue-50 border-blue-400 text-blue-700 font-semibold' : 'border-gray-200 text-gray-500'} ${editProfile ? 'cursor-pointer hover:border-blue-300' : 'cursor-default'}`}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              {/* Availability */}
              <div>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">Availability</p>
                <div className="grid grid-cols-2 gap-3">
                  {[['Available Days', 'availableDays', ['Weekdays', 'Weekends', 'Anytime']], ['Available Time', 'availableTime', ['Morning', 'Afternoon', 'Evening', 'Flexible']], ['Willing to Travel', 'willingToTravel', ['Yes', 'No']], ['Emergency Volunteer', 'emergencyVolunteer', ['Yes', 'No']]].map(([label, key, opts]) => (
                    <div key={key}>
                      <label className="text-xs font-semibold text-gray-500 mb-1 block">{label}</label>
                      <select value={profileForm[key]} disabled={!editProfile} onChange={e => setProfileForm(f => ({ ...f, [key]: e.target.value }))} className={inp}>
                        <option value="">Select</option>
                        {opts.map(o => <option key={o}>{o}</option>)}
                      </select>
                    </div>
                  ))}
                </div>
              </div>
              {/* Experience */}
              <div>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">Experience</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-gray-500 mb-1 block">Volunteered Before</label>
                    <select value={profileForm.volunteeredBefore} disabled={!editProfile} onChange={e => setProfileForm(f => ({ ...f, volunteeredBefore: e.target.value }))} className={inp}>
                      <option value="">Select</option>
                      {['Yes', 'No'].map(o => <option key={o}>{o}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-500 mb-1 block">Previous Organization</label>
                    <input value={profileForm.prevOrganization} disabled={!editProfile} onChange={e => setProfileForm(f => ({ ...f, prevOrganization: e.target.value }))} className={inp} placeholder="e.g. Red Cross" />
                  </div>
                </div>
              </div>
            </div>
            {/* Logout */}
            <div className="px-6 py-4 border-t border-gray-100">
              <button onClick={() => { logout(); navigate('/') }}
                className="w-full py-2.5 bg-red-50 text-red-500 text-sm font-semibold rounded-xl hover:bg-red-100 transition-colors">
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-100 px-6 py-3 flex items-center justify-between sticky top-0 z-20 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center text-white font-bold text-sm">N</span>
          <span className="font-bold text-gray-900">NGO <span className="text-orange-500">Connect</span></span>
          <span className="ml-2 px-2 py-0.5 bg-blue-100 text-blue-600 text-xs font-semibold rounded-full">Volunteer</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => { setView('home'); setSelectedSector(null); setSelectedSurvey(null) }}
            className={`text-sm px-3 py-1.5 rounded-lg font-medium transition-colors ${view === 'home' || view === 'areas' || view === 'detail' ? 'text-orange-500 bg-orange-50' : 'text-gray-500 hover:text-gray-700'}`}>
            Opportunities
          </button>
          <button onClick={openProfile}
            className="flex items-center gap-2 ml-2 hover:bg-gray-50 px-2 py-1 rounded-xl transition-colors">
            <div className="w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center text-white text-sm font-bold">{user?.name?.[0]}</div>
            <span className="text-sm font-medium text-gray-700 hidden sm:block">{user?.name}</span>
          </button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">

        {/* SUCCESS TOAST */}
        {successMsg && (
          <div className="mb-4 px-4 py-3 bg-green-50 border border-green-200 rounded-2xl text-sm text-green-700 flex items-center justify-between">
            <span>✅ {successMsg}</span>
            <button onClick={() => setSuccessMsg('')} className="text-green-400 hover:text-green-600 ml-4">✕</button>
          </div>
        )}

        {/* MY INTERESTS */}
        {view === 'myapps' && (
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-1">My Interests</h1>
            <p className="text-sm text-gray-500 mb-6">Track your volunteer interest submissions</p>
            {myInterests.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
                <span className="text-5xl">📋</span>
                <p className="mt-3 text-gray-400 text-sm">No interests submitted yet.</p>
                <button onClick={() => setView('home')} className="mt-4 px-5 py-2 bg-orange-500 text-white text-sm font-semibold rounded-xl hover:bg-orange-600">Browse Sectors</button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {myInterests.map(app => {
                  const sector = SECTORS.find(s => s.key === app.sector)
                  return (
                    <div key={app._id} className={`rounded-2xl border p-5 ${sector?.bg || 'bg-gray-50'} ${sector?.border || 'border-gray-200'}`}>
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          {sector?.img
                            ? <img src={sector.img} alt={sector?.name} className="w-10 h-10 rounded-lg object-cover" />
                            : <div className={`w-10 h-10 rounded-lg ${sector?.bg || 'bg-gray-100'} flex items-center justify-center text-lg`}>🌍</div>
                          }
                          <p className={`font-bold text-sm mt-1 ${sector?.text || 'text-gray-700'}`}>{app.sector}</p>
                          <p className="text-xs text-gray-500">{app.category}</p>
                          <p className="text-xs text-gray-400 mt-1">{app.surveyId?.area || 'Area'}</p>
                        </div>
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${app.status === 'Approved' ? 'bg-green-100 text-green-700' : app.status === 'Rejected' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                          {app.status}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 mt-2">Submitted: {new Date(app.appliedAt).toLocaleDateString()}</p>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* AREA DETAIL */}
        {view === 'detail' && selectedSurvey && selectedSector && (
          <div className="max-w-3xl mx-auto">
            <button onClick={() => setView('areas')} className="flex items-center gap-1 text-sm text-gray-400 hover:text-orange-500 mb-6">← Back to Areas</button>
            <div className={`rounded-2xl border p-6 mb-6 bg-gradient-to-r ${selectedSector.gradient} text-white`}>
              <div className="flex items-center gap-4 mb-2">
                {selectedSector.img
                  ? <img src={selectedSector.img} alt={selectedSector.name} className="w-16 h-16 rounded-xl object-cover" />
                  : <div className="w-16 h-16 rounded-xl bg-white/20 flex items-center justify-center text-3xl">{selectedSector.icon || '🌍'}</div>
                }
                <div>
                  <h2 className="text-2xl font-bold">{selectedSurvey.area}</h2>
                  <p className="text-white/80 text-sm">{[selectedSurvey.location?.city, selectedSurvey.location?.district, selectedSurvey.location?.state].filter(Boolean).join(', ')}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-5">
              <h3 className="font-bold text-gray-900 mb-4">📋 Area Information</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><p className="text-xs text-gray-400">Area Category</p><p className="font-medium">{selectedSurvey.areaCategory}</p></div>
                <div><p className="text-xs text-gray-400">Area Nature</p><p className="font-medium">{selectedSurvey.areaNature}</p></div>
                <div><p className="text-xs text-gray-400">Survey Date</p><p className="font-medium">{selectedSurvey.date}</p></div>
                <div><p className="text-xs text-gray-400">Urgency</p>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${URGENCY_COLOR[selectedSurvey.urgency] || 'bg-gray-100 text-gray-600'}`}>{selectedSurvey.urgency}</span>
                </div>
                {selectedSurvey.ongoingIssue && (
                  <div className="col-span-2"><p className="text-xs text-gray-400">Ongoing Issue</p><p className="font-medium text-red-600">{selectedSurvey.ongoingIssue}</p></div>
                )}
                {selectedSurvey.characteristics?.length > 0 && (
                  <div className="col-span-2">
                    <p className="text-xs text-gray-400 mb-1">Characteristics</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedSurvey.characteristics.map(c => <span key={c} className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full">{c}</span>)}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h3 className="font-bold text-gray-900 mb-4">🤝 Volunteer Needs in This Area</h3>
              <div className="space-y-3">
                {selectedSector.categories.map(cat => {
                  const already = hasInterest(selectedSurvey._id, selectedSector.key, cat)
                  return (
                    <div key={cat} className={`flex items-center justify-between p-4 rounded-xl border ${selectedSector.bg} ${selectedSector.border}`}>
                      <div>
                        <p className={`font-semibold text-sm ${selectedSector.text}`}>{cat}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{selectedSector.name} · {selectedSurvey.area}</p>
                      </div>
                      <button
                        onClick={() => !already && handleInterested(selectedSurvey, selectedSector.key, cat)}
                        disabled={already || submitting}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${already ? 'bg-green-100 text-green-700 cursor-default' : `bg-gradient-to-r ${selectedSector.gradient} text-white hover:opacity-90 disabled:opacity-50`}`}>
                        {already ? '✓ Interested' : '❤️ Interested'}
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {/* AREAS LIST */}
        {view === 'areas' && selectedSector && (
          <div>
            <button onClick={() => { setView('home'); setSelectedSector(null) }} className="flex items-center gap-1 text-sm text-gray-400 hover:text-orange-500 mb-6">← Back to Sectors</button>
            <div className={`rounded-2xl p-5 mb-6 bg-gradient-to-r ${selectedSector.gradient} text-white`}>
              <div className="flex items-center gap-4">
                {selectedSector.img
                  ? <img src={selectedSector.img} alt={selectedSector.name} className="w-16 h-16 rounded-xl object-cover" />
                  : <div className="w-16 h-16 rounded-xl bg-white/20 flex items-center justify-center text-3xl">{selectedSector.icon || '🌍'}</div>
                }
                <div>
                  <h2 className="text-xl font-bold">{selectedSector.name}</h2>
                  <p className="text-white/80 text-sm">{sectorAreas.length} area{sectorAreas.length !== 1 ? 's' : ''} need volunteers</p>
                </div>
              </div>
            </div>
            {sectorAreas.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
                <span className="text-5xl">📍</span>
                <p className="mt-3 text-gray-400 text-sm">No areas assigned for this sector yet.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {sectorAreas.map(s => (
                  <div key={s._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden cursor-pointer"
                    onClick={() => { setSelectedSurvey(s); setView('detail') }}>
                    <div className={`h-2 bg-gradient-to-r ${selectedSector.gradient}`} />
                    <div className="p-5">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-bold text-gray-900">{s.area}</h3>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${URGENCY_COLOR[s.urgency] || 'bg-gray-100 text-gray-600'}`}>{s.urgency}</span>
                      </div>
                      <p className="text-xs text-gray-400 mb-1">{[s.location?.city, s.location?.district, s.location?.state].filter(Boolean).join(', ')}</p>
                      <p className="text-xs text-gray-400 mb-3">Due: {s.date} · {s.areaCategory}</p>
                      {s.ongoingIssue && <p className="text-xs text-red-500 mb-3">⚠️ {s.ongoingIssue}</p>}
                      <div className="flex flex-wrap gap-1 mb-4">
                        {getAreaSectors(s).slice(0, 3).map(n => (
                          <span key={n} className={`px-2 py-0.5 text-xs rounded-full ${selectedSector.bg} ${selectedSector.text}`}>{n}</span>
                        ))}
                      </div>
                      <button className={`w-full py-2 text-white text-xs font-bold rounded-xl bg-gradient-to-r ${selectedSector.gradient} hover:opacity-90 transition-opacity`}>
                        View Details →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* HOME — Sector Cards */}
        {view === 'home' && (
          <div>
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-gray-900">Welcome, {user?.name?.split(' ')[0]}! 👋</h1>
              <p className="text-sm text-gray-500 mt-1">Choose a sector to explore volunteer opportunities</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
              {[
                { label: 'Active Sectors', value: SECTORS.length, icon: '🌍', color: 'text-orange-500' },
                { label: 'Areas Available', value: surveys.filter(s => getAreaSectors(s).length > 0).length, icon: '📍', color: 'text-blue-500' },
                { label: 'My Interests', value: user?.volunteerProfile?.interestedSectors?.length || 0, icon: '❤️', color: 'text-pink-500' },
                { label: 'Applications', value: myInterests.length, icon: '✅', color: 'text-green-500' },
              ].map(({ label, value, icon, color }) => (
                <div key={label} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xl">{icon}</span>
                    <span className={`text-2xl font-bold ${color}`}>{value}</span>
                  </div>
                  <p className="text-xs text-gray-500">{label}</p>
                </div>
              ))}
            </div>

            <h2 className="text-lg font-bold text-gray-900 mb-4">Volunteer Help Sectors</h2>

            {/* Horizontal scrollable sector cards */}
            <div className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-hide">
              {SECTORS.map(sector => {
                const count = surveys.filter(s => {
                  const areaSectors = getAreaSectors(s)
                  return areaSectors.some(n =>
                    n.toLowerCase() === sector.key.toLowerCase() ||
                    n.toLowerCase().includes(sector.key.toLowerCase()) ||
                    sector.key.toLowerCase().includes(n.toLowerCase())
                  )
                }).length
                return (
                  <button key={sector.key}
                    onClick={() => { setSelectedSector(sector); setView('areas') }}
                    className="snap-start shrink-0 w-52 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all hover:-translate-y-1 group text-left border border-gray-100">
                    {/* Image top */}
                    <div className={`h-28 relative overflow-hidden`}>
                      <img src={sector.img} alt={sector.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      <div className={`absolute inset-0 bg-gradient-to-t ${sector.gradient} opacity-60 group-hover:opacity-40 transition-opacity`} />
                      <div className="absolute inset-0 flex items-end p-3">
                        <span className={`text-xs font-bold text-white bg-black/30 px-2 py-0.5 rounded-full`}>{sector.name}</span>
                      </div>
                    </div>
                    <div className="bg-white p-4">
                      <h3 className="font-bold text-gray-900 text-sm leading-tight mb-1">{sector.name}</h3>
                      <p className="text-xs text-gray-400 mb-2">{sector.categories.length} categories</p>
                      <div className="flex items-center justify-between">
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${sector.bg} ${sector.text}`}>
                          {count} area{count !== 1 ? 's' : ''}
                        </span>
                        <span className="text-xs text-gray-400 group-hover:text-orange-500 transition-colors">Explore →</span>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>

            {/* My Interested Sectors Row */}
            {user?.volunteerProfile?.interestedSectors?.length > 0 && (
              <div className="mt-8">
                <h2 className="text-lg font-bold text-gray-900 mb-1">My Interested Sectors</h2>
                <p className="text-xs text-gray-400 mb-4">Sectors you selected during registration</p>
                <div className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-hide">
                  {user.volunteerProfile.interestedSectors.map(sectorKey => {
                    const sector = SECTORS.find(s => s.key === sectorKey || s.name === sectorKey || s.key.toLowerCase() === sectorKey.toLowerCase())
                    const count = sector ? surveys.filter(s => {
                      const areaSectors = getAreaSectors(s)
                      return areaSectors.some(n =>
                        n.toLowerCase() === sector.key.toLowerCase() ||
                        n.toLowerCase().includes(sector.key.toLowerCase()) ||
                        sector.key.toLowerCase().includes(n.toLowerCase())
                      )
                    }).length : 0
                    if (!sector) return (
                      <div key={sectorKey} className="snap-start shrink-0 w-44 rounded-2xl overflow-hidden border border-gray-100 bg-white shadow-sm">
                        <div className="h-24 bg-gradient-to-br from-gray-300 to-gray-400 flex items-center justify-center">
                          <span className="text-white text-xs font-semibold px-2 text-center">{sectorKey}</span>
                        </div>
                        <div className="p-3">
                          <p className="text-xs font-bold text-gray-700 leading-tight">{sectorKey}</p>
                        </div>
                      </div>
                    )
                    return (
                      <button key={sectorKey}
                        onClick={() => { setSelectedSector(sector); setView('areas') }}
                        className="snap-start shrink-0 w-44 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all hover:-translate-y-1 group text-left border-2 border-orange-200">
                        <div className="h-24 relative overflow-hidden">
                          <img src={sector.img} alt={sector.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                          <div className={`absolute inset-0 bg-gradient-to-t ${sector.gradient} opacity-50`} />
                          <div className="absolute top-2 right-2">
                            <span className="w-5 h-5 bg-orange-500 rounded-full flex items-center justify-center">
                              <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                              </svg>
                            </span>
                          </div>
                        </div>
                        <div className="bg-white p-3">
                          <p className="font-bold text-gray-900 text-xs leading-tight mb-1">{sector.name}</p>
                          <div className="flex items-center justify-between">
                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${sector.bg} ${sector.text}`}>Interested</span>
                            <span className="text-xs text-gray-400">{count} area{count !== 1 ? 's' : ''}</span>
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}


          </div>
        )}
      </div>
    </div>
  )
}
