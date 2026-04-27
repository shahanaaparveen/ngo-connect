import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'

export default function AdminProfile() {
  const { user, updateProfile } = useAuth()
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', org: user?.org || '', email: user?.email || '' })
  const [saved, setSaved] = useState(false)

  const handleSave = (e) => {
    e.preventDefault()
    updateProfile(form)
    setEditing(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  const inp = 'w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all bg-gray-50 focus:bg-white disabled:bg-gray-100 disabled:text-gray-400'

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Admin Profile</h1>
      <p className="text-sm text-gray-500 mb-6">Manage your account information</p>

      {/* Avatar Card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6 flex items-center gap-5">
        <div className="w-20 h-20 rounded-2xl bg-orange-500 flex items-center justify-center text-white font-bold text-3xl shrink-0">
          {user?.name?.[0]?.toUpperCase()}
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900">{user?.name}</h2>
          <span className="inline-block mt-1 px-3 py-0.5 bg-orange-100 text-orange-600 text-xs font-semibold rounded-full">Admin</span>
          {user?.org && <p className="text-sm text-gray-400 mt-1">{user.org}</p>}
        </div>
      </div>

      {/* Details Form */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-bold text-gray-900">Account Details</h3>
          {!editing && (
            <button onClick={() => setEditing(true)}
              className="px-4 py-1.5 text-xs font-semibold bg-gray-100 text-gray-700 rounded-xl hover:bg-orange-100 hover:text-orange-600 transition-colors">
              ✏️ Edit
            </button>
          )}
        </div>

        {saved && (
          <div className="mb-4 px-4 py-2.5 bg-green-50 border border-green-200 rounded-xl text-sm text-green-700 font-medium">
            ✅ Profile updated successfully!
          </div>
        )}

        <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1.5 block">Full Name</label>
            <input value={form.name} disabled={!editing}
              onChange={e => setForm({ ...form, name: e.target.value })}
              className={inp} />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1.5 block">Email Address</label>
            <input value={form.email} disabled
              className={inp} />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1.5 block">Phone Number</label>
            <input value={form.phone} disabled={!editing} placeholder="Not set"
              onChange={e => setForm({ ...form, phone: e.target.value })}
              className={inp} />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1.5 block">Organization</label>
            <input value={form.org} disabled={!editing} placeholder="Not set"
              onChange={e => setForm({ ...form, org: e.target.value })}
              className={inp} />
          </div>
          <div className="col-span-2">
            <label className="text-xs font-semibold text-gray-500 mb-1.5 block">Role</label>
            <input value="Admin" disabled className={inp} />
          </div>

          {editing && (
            <div className="col-span-2 flex gap-3 mt-2">
              <button type="submit"
                className="px-6 py-2.5 bg-orange-500 text-white text-sm font-semibold rounded-xl hover:bg-orange-600 transition-colors">
                Save Changes
              </button>
              <button type="button" onClick={() => { setEditing(false); setForm({ name: user?.name || '', phone: user?.phone || '', org: user?.org || '', email: user?.email || '' }) }}
                className="px-6 py-2.5 bg-gray-100 text-gray-700 text-sm font-semibold rounded-xl hover:bg-gray-200 transition-colors">
                Cancel
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  )
}
