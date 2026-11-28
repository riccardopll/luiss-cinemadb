import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { homeFor, useAuth } from '../auth.jsx'
import ErrorMessage from '../components/ErrorMessage.jsx'
import Footer from '../components/Footer.jsx'
import Logo from '../components/Logo.jsx'

export default function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to={homeFor(user)} replace />

  async function handleSubmit(event) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const loggedIn = await login(email, password)
      navigate(homeFor(loggedIn))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="page login-page">
      <main className="login-main">
        <div className="logo-large">
          <Logo />
        </div>
        <form className="card form login-card" onSubmit={handleSubmit}>
          <h1 className="section-title">Sign in</h1>
          {location.state?.message && <p className="muted">{location.state.message}</p>}
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              autoFocus
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>
          <ErrorMessage error={error} />
          <button type="submit" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </main>
      <Footer />
    </div>
  )
}
