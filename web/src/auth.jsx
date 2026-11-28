import { createContext, useContext, useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { api, setUnauthorizedHandler } from './api.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined)
  const navigate = useNavigate()

  useEffect(() => {
    api('/auth/me')
      .then(setUser)
      .catch(() => setUser(null))
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null)
      navigate('/login', { state: { message: 'Your session has expired. Please log in again.' } })
    })
  }, [navigate])

  async function login(email, password) {
    const loggedIn = await api('/auth/login', { method: 'POST', body: { email, password } })
    setUser(loggedIn)
    return loggedIn
  }

  async function logout() {
    await api('/auth/logout', { method: 'POST' })
    setUser(null)
    navigate('/login')
  }

  if (user === undefined) return <p className="loading">Loading…</p>

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}

export function homeFor(user) {
  return user.role === 'admin' ? '/admin' : '/screenings'
}

export function RequireUser({ children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  return children
}

export function HomeRedirect() {
  const { user } = useAuth()
  return <Navigate to={user ? homeFor(user) : '/login'} replace />
}
