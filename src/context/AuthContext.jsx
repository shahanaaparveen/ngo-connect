import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)
const API = 'http://localhost:5000/api'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ngo_user')) || null }
    catch { return null }
  })

  const login = async (email, password, role) => {
    try {
      const res = await fetch(`${API}/users/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role }),
      })
      const data = await res.json()
      if (!res.ok) return { success: false, error: data.message || 'Invalid credentials' }
      // Always fetch full profile so volunteerProfile is included
      const profileRes = await fetch(`${API}/users/${data.user._id}`)
      const fullUser = profileRes.ok ? await profileRes.json() : data.user
      const safe = { ...fullUser, id: fullUser._id }
      setUser(safe)
      localStorage.setItem('ngo_user', JSON.stringify(safe))
      localStorage.setItem('ngo_token', data.token)
      return { success: true, user: safe }
    } catch {
      return { success: false, error: 'Cannot connect to server. Make sure backend is running.' }
    }
  }

  const signup = async (data) => {
    try {
      const res = await fetch(`${API}/users/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const result = await res.json()
      if (!res.ok) return { success: false, error: result.message || 'Registration failed' }
      const safe = { ...result.user, id: result.user._id }
      setUser(safe)
      localStorage.setItem('ngo_user', JSON.stringify(safe))
      localStorage.setItem('ngo_token', result.token)
      return { success: true, user: safe }
    } catch {
      return { success: false, error: 'Cannot connect to server. Make sure backend is running.' }
    }
  }

  const updateProfile = async (updates) => {
    try {
      const id = user._id || user.id
      const res = await fetch(`${API}/users/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      })
      const result = await res.json()
      if (!res.ok) return
      const newUser = { ...user, ...result.user, id: result.user._id }
      setUser(newUser)
      localStorage.setItem('ngo_user', JSON.stringify(newUser))
    } catch (e) {
      console.error('Profile update failed', e)
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('ngo_user')
    localStorage.removeItem('ngo_token')
  }

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
