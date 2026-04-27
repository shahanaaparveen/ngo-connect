import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const ROLES = [
  { key: 'admin', icon: '🛡️', label: 'Admin', desc: 'Manage surveys, reports & operations', color: 'hover:border-orange-400 hover:bg-orange-50' },
  { key: 'user', icon: '👤', label: 'User', desc: 'Take surveys & view assigned tasks', color: 'hover:border-green-400 hover:bg-green-50' },
  { key: 'volunteer', icon: '🤝', label: 'Volunteer', desc: 'View tasks, events & contributions', color: 'hover:border-blue-400 hover:bg-blue-50' },
]

export default function Login() {
  const [step, setStep] = useState('role') // role | login | signup
  const [role, setRole] = useState(null)
  const [form, setForm] = useState({ email: '', password: '' })
  const [signupForm, setSignupForm] = useState({
    name: '', email: '', password: '', confirm: '',
    phone: '', age: '', gender: '', organization: '', skills: '', availability: '',
    location: { state: '', district: '', city: '', village: '', pincode: '' }
  })
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const { login, signup } = useAuth()
  const navigate = useNavigate()

  const selectRole = (r) => { setRole(r); setStep('login'); setError('') }
  const goBack = () => { setStep('role'); setRole(null); setError('') }
  const goSignup = () => { setStep('signup'); setError('') }
  const goLogin = () => { setStep('login'); setError('') }

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const result = await login(form.email, form.password, role)
      if (result.success) {
        if (role === 'user') {
          navigate('/user')
        } else {
          navigate(role === 'admin' ? '/admin' : '/volunteer')
        }
      } else {
        setError(result.error)
      }
    } catch (err) {
      setError('Login failed. Please try again.')
    }
  }

  const handleSignup = async (e) => {
    e.preventDefault()
    setError('')
    if (signupForm.password !== signupForm.confirm) return setError('Passwords do not match')
    if (signupForm.password.length < 6) return setError('Password must be at least 6 characters')

    try {
      const result = await signup({
        name: signupForm.name,
        email: signupForm.email,
        password: signupForm.password,
        phone: signupForm.phone,
        age: signupForm.age,
        gender: signupForm.gender,
        organization: signupForm.organization,
        skills: signupForm.skills,
        availability: signupForm.availability,
        location: signupForm.location,
        role
      })
      if (result.success) {
        if (role === 'user') {
          navigate('/user')
        } else {
          navigate(role === 'admin' ? '/admin' : '/volunteer')
        }
      } else {
        setError(result.error)
      }
    } catch (err) {
      setError('Registration failed. Please try again.')
    }
  }

  const inp = 'w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all bg-gray-50 focus:bg-white'

  return (
    <div className="min-h-screen flex">
      {/* Left Panel */}
      <div className="hidden lg:flex flex-col justify-between w-[45%] bg-gray-900 p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, #f97316 0%, transparent 50%), radial-gradient(circle at 80% 20%, #fb923c 0%, transparent 40%)' }} />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-16">
            <span className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center text-white font-bold text-lg">N</span>
            <span className="font-bold text-white text-xl">NGO <span className="text-orange-400">Connect</span></span>
          </div>
          <h1 className="text-4xl font-extrabold text-white leading-tight mb-4">
            Empowering NGOs<br />to create <span className="text-orange-400">real impact</span>
          </h1>
          <p className="text-gray-400 text-sm leading-relaxed max-w-sm">
            Manage surveys, volunteers, and emergency responses — all from one powerful platform built for change-makers.
          </p>
        </div>
        <div className="relative z-10 flex flex-col gap-4">
          {[['500+', 'NGOs Onboarded'], ['12K+', 'Volunteers'], ['$2M+', 'Donations Tracked']].map(([v, l]) => (
            <div key={l} className="flex items-center gap-3">
              <span className="text-orange-400 font-bold text-lg">{v}</span>
              <span className="text-gray-500 text-sm">{l}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-white">
        <div className="w-full max-w-md">
          {/* Logo mobile */}
          <div className="lg:hidden flex items-center gap-2 mb-8 justify-center">
            <span className="w-9 h-9 rounded-xl bg-orange-500 flex items-center justify-center text-white font-bold">N</span>
            <span className="font-bold text-gray-900 text-xl">NGO <span className="text-orange-500">Connect</span></span>
          </div>

          {/* STEP: Role Selection */}
          {step === 'role' && (
            <div>
              <h2 className="text-2xl font-extrabold text-gray-900 mb-1">Welcome back</h2>
              <p className="text-sm text-gray-400 mb-6">Select your role to continue</p>

              <div className="flex flex-col gap-4">
                {ROLES.map(({ key, icon, label, desc, color }) => (
                  <button key={key} onClick={() => selectRole(key)}
                    className={`flex items-center gap-4 p-5 rounded-2xl border-2 border-gray-100 transition-all group ${color}`}>
                    <span className="text-3xl">{icon}</span>
                    <div className="text-left">
                      <p className="font-bold text-gray-900 group-hover:text-gray-800">{label}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
                    </div>
                    <svg className="w-5 h-5 text-gray-300 ml-auto group-hover:text-orange-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP: Login */}
          {step === 'login' && (
            <div>
              <button onClick={goBack} className="flex items-center gap-1 text-sm text-gray-400 hover:text-orange-500 mb-6 transition-colors">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Back
              </button>
              <div className="flex items-center gap-3 mb-6">
                <span className="text-3xl">{ROLES.find(r => r.key === role)?.icon}</span>
                <div>
                  <h2 className="text-2xl font-extrabold text-gray-900 capitalize">{role} Sign In</h2>
                  <p className="text-xs text-gray-400">Enter your credentials to access your dashboard</p>
                </div>
              </div>

              <form onSubmit={handleLogin} className="flex flex-col gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-600 mb-1.5 block">Email Address</label>
                  <input type="email" required placeholder="you@example.com"
                    value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                    className={inp} />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-600 mb-1.5 block">Password</label>
                  <div className="relative">
                    <input type={showPass ? 'text' : 'password'} required placeholder="Enter your password"
                      value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                      className={inp} />
                    <button type="button" onClick={() => setShowPass(!showPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs">
                      {showPass ? '🙈' : '👁️'}
                    </button>
                  </div>
                </div>
                {error && (
                  <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 border border-red-100 px-3 py-2.5 rounded-xl">
                    <span>⚠️</span> {error}
                  </div>
                )}
                <button type="submit"
                  className="w-full py-3 bg-gray-900 text-white font-semibold rounded-xl hover:bg-orange-500 transition-colors text-sm mt-1 shadow-sm">
                  Sign In →
                </button>
              </form>

              <p className="text-center text-sm text-gray-400 mt-6">
                New {role}?{' '}
                <button onClick={goSignup} className="text-orange-500 font-semibold hover:underline">Create account</button>
              </p>
            </div>
          )}

          {/* STEP: Signup */}
          {step === 'signup' && (
            <div>
              <button onClick={goLogin} className="flex items-center gap-1 text-sm text-gray-400 hover:text-orange-500 mb-6 transition-colors">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Back to Login
              </button>
              <div className="flex items-center gap-3 mb-6">
                <span className="text-3xl">{ROLES.find(r => r.key === role)?.icon}</span>
                <div>
                  <h2 className="text-2xl font-extrabold text-gray-900 capitalize">Create {role} Account</h2>
                  <p className="text-xs text-gray-400">Fill in your details to get started</p>
                </div>
              </div>

              <form onSubmit={handleSignup} className="flex flex-col gap-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2">
                    <label className="text-xs font-semibold text-gray-600 mb-1.5 block">Full Name *</label>
                    <input required placeholder="Your full name"
                      value={signupForm.name} onChange={e => setSignupForm({ ...signupForm, name: e.target.value })}
                      className={inp} />
                  </div>
                  <div className="col-span-2">
                    <label className="text-xs font-semibold text-gray-600 mb-1.5 block">Email Address *</label>
                    <input type="email" required placeholder="you@example.com"
                      value={signupForm.email} onChange={e => setSignupForm({ ...signupForm, email: e.target.value })}
                      className={inp} />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-600 mb-1.5 block">Phone</label>
                    <input placeholder="+91 XXXXX XXXXX"
                      value={signupForm.phone} onChange={e => setSignupForm({ ...signupForm, phone: e.target.value })}
                      className={inp} />
                  </div>
                  {role === 'volunteer' && (
                    <>
                      <div>
                        <label className="text-xs font-semibold text-gray-600 mb-1.5 block">Age *</label>
                        <input type="number" min="18" max="70" placeholder="e.g. 25"
                          value={signupForm.age} onChange={e => setSignupForm({ ...signupForm, age: e.target.value })}
                          className={inp} />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600 mb-1.5 block">Gender *</label>
                        <select value={signupForm.gender} onChange={e => setSignupForm({ ...signupForm, gender: e.target.value })} className={inp}>
                          <option value="">Select...</option>
                          {['Male', 'Female', 'Other', 'Prefer not to say'].map(g => <option key={g}>{g}</option>)}
                        </select>
                      </div>
                    </>
                  )}
                  {role === 'admin' && (
                    <div>
                      <label className="text-xs font-semibold text-gray-600 mb-1.5 block">Organization</label>
                      <input placeholder="Organization name"
                        value={signupForm.organization} onChange={e => setSignupForm({ ...signupForm, organization: e.target.value })}
                        className={inp} />
                    </div>
                  )}
                  <div>
                    <label className="text-xs font-semibold text-gray-600 mb-1.5 block">Password *</label>
                    <input type="password" required placeholder="Min 6 characters"
                      value={signupForm.password} onChange={e => setSignupForm({ ...signupForm, password: e.target.value })}
                      className={inp} />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-600 mb-1.5 block">Confirm Password *</label>
                    <input type="password" required placeholder="Repeat password"
                      value={signupForm.confirm} onChange={e => setSignupForm({ ...signupForm, confirm: e.target.value })}
                      className={inp} />
                  </div>
                </div>

                {role === 'volunteer' && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-gray-600 mb-1.5 block">Skills / Expertise</label>
                      <input placeholder="e.g. Medical, Teaching, IT"
                        value={signupForm.skills} onChange={e => setSignupForm({ ...signupForm, skills: e.target.value })}
                        className={inp} />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-gray-600 mb-1.5 block">Availability</label>
                      <select value={signupForm.availability} onChange={e => setSignupForm({ ...signupForm, availability: e.target.value })} className={inp}>
                        <option value="">Select...</option>
                        <option>Weekdays</option>
                        <option>Weekends</option>
                        <option>Full-time</option>
                        <option>On-call</option>
                      </select>
                    </div>
                  </div>
                )}

                {/* Location fields for users only */}
                {role === 'user' && (
                  <div className="border border-gray-200 rounded-2xl p-4 bg-gray-50 mt-2">
                    <h4 className="text-sm font-semibold text-gray-900 mb-3">📍 Your Location (Required for Survey Access)</h4>
                    <p className="text-xs text-gray-500 mb-4">This helps us show you surveys relevant to your area</p>
                    <div className="grid grid-cols-2 gap-3">
                      <input placeholder="State *" required
                        value={signupForm.location.state} onChange={e => setSignupForm({
                          ...signupForm,
                          location: { ...signupForm.location, state: e.target.value }
                        })}
                        className={inp} />
                      <input placeholder="District *" required
                        value={signupForm.location.district} onChange={e => setSignupForm({
                          ...signupForm,
                          location: { ...signupForm.location, district: e.target.value }
                        })}
                        className={inp} />
                      <input placeholder="City/Town *" required
                        value={signupForm.location.city} onChange={e => setSignupForm({
                          ...signupForm,
                          location: { ...signupForm.location, city: e.target.value }
                        })}
                        className={inp} />
                      <input placeholder="Village (optional)"
                        value={signupForm.location.village} onChange={e => setSignupForm({
                          ...signupForm,
                          location: { ...signupForm.location, village: e.target.value }
                        })}
                        className={inp} />
                      <input placeholder="Pincode"
                        value={signupForm.location.pincode} onChange={e => setSignupForm({
                          ...signupForm,
                          location: { ...signupForm.location, pincode: e.target.value }
                        })}
                        className={inp} />
                    </div>
                  </div>
                )}

                {error && (
                  <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 border border-red-100 px-3 py-2.5 rounded-xl">
                    <span>⚠️</span> {error}
                  </div>
                )}
                <button type="submit"
                  className="w-full py-3 bg-orange-500 text-white font-semibold rounded-xl hover:bg-orange-600 transition-colors text-sm mt-1 shadow-sm">
                  Create Account →
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
