import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'

function ProfileModal({ user, updateProfile, onClose }) {
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', org: user?.org || user?.organization || '' })
  const [saved, setSaved] = useState(false)

  const save = (e) => {
    e.preventDefault()
    updateProfile(form)
    setEditing(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  const inp = 'w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-orange-400 disabled:bg-gray-50 disabled:text-gray-400'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-bold text-gray-900 text-lg">Admin Profile</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">✕</button>
        </div>

        <div className="flex items-center gap-4 mb-5 p-4 bg-orange-50 rounded-2xl">
          <div className="w-14 h-14 rounded-2xl bg-orange-500 flex items-center justify-center text-white font-bold text-2xl shrink-0">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <p className="font-bold text-gray-900">{user?.name}</p>
            <span className="text-xs bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full font-semibold">Admin</span>
            {user?.org && <p className="text-xs text-gray-400 mt-0.5">{user.org}</p>}
          </div>
        </div>

        {saved && <div className="mb-4 px-3 py-2 bg-green-50 border border-green-200 rounded-xl text-sm text-green-700">✅ Profile updated!</div>}

        <form onSubmit={save} className="space-y-3">
          <div><label className="text-xs font-semibold text-gray-500 mb-1 block">Full Name</label>
            <input value={form.name} disabled={!editing} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className={inp} /></div>
          <div><label className="text-xs font-semibold text-gray-500 mb-1 block">Email</label>
            <input value={user?.email || ''} disabled className={inp} /></div>
          <div><label className="text-xs font-semibold text-gray-500 mb-1 block">Phone</label>
            <input value={form.phone} disabled={!editing} placeholder="Not set" onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} className={inp} /></div>
          <div><label className="text-xs font-semibold text-gray-500 mb-1 block">Organization</label>
            <input value={form.org} disabled={!editing} placeholder="Not set" onChange={e => setForm(f => ({ ...f, org: e.target.value }))} className={inp} /></div>

          <div className="flex gap-2 pt-2">
            {editing ? (
              <>
                <button type="submit" className="flex-1 py-2 bg-orange-500 text-white text-sm font-semibold rounded-xl hover:bg-orange-600">Save</button>
                <button type="button" onClick={() => setEditing(false)} className="flex-1 py-2 bg-gray-100 text-gray-700 text-sm font-semibold rounded-xl hover:bg-gray-200">Cancel</button>
              </>
            ) : (
              <button type="button" onClick={() => setEditing(true)} className="flex-1 py-2 bg-gray-900 text-white text-sm font-semibold rounded-xl hover:bg-orange-500 transition-colors">✏️ Edit Profile</button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}

export default function AdminLayout({ children, active, setActive }) {
  const { user, logout, updateProfile } = useAuth()
  const navigate = useNavigate()
  const [showProfile, setShowProfile] = useState(false)

  const navItems = [
    { key: 'dashboard', icon: '📊', label: 'Dashboard' },
    { key: 'surveys', icon: '📋', label: 'Surveys' },
    { key: 'volunteers', icon: '🤝', label: 'Volunteers' },
    { key: 'emergency', icon: '🚨', label: 'Emergency' },
    { key: 'reports', icon: '📄', label: 'Reports' },
  ]

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {showProfile && <ProfileModal user={user} updateProfile={updateProfile} onClose={() => setShowProfile(false)} />}

      <aside className="w-64 bg-gray-900 flex flex-col shrink-0">
        <div className="p-5 border-b border-gray-800">
          <div className="flex items-center gap-2 mb-4">
            <span className="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center text-white font-bold text-sm">N</span>
            <span className="font-bold text-white text-sm">NGO <span className="text-orange-400">Connect</span></span>
          </div>
          <button onClick={() => setShowProfile(true)}
            className="w-full flex items-center gap-3 p-3 rounded-xl bg-gray-800 hover:bg-gray-700 transition-colors group text-left">
            <div className="w-10 h-10 rounded-full bg-orange-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
              <p className="text-xs text-orange-400 font-medium">Admin</p>
              {user?.org && <p className="text-xs text-gray-500 truncate">{user.org}</p>}
            </div>
          </button>
        </div>

        <nav className="flex-1 p-4 flex flex-col gap-1">
          {navItems.map(({ key, icon, label }) => (
            <button key={key} onClick={() => setActive(key)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors w-full text-left
                ${active === key ? 'bg-orange-500 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}>
              <span>{icon}</span>{label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-800">
          <button onClick={() => { logout(); navigate('/') }}
            className="flex items-center gap-2 text-sm text-gray-400 hover:text-red-400 transition-colors w-full px-3 py-2 rounded-xl hover:bg-gray-800">
            <span>🚪</span> Logout
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">
        <div className="p-6">{children}</div>
      </main>
    </div>
  )
}
