import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../../api.js'
import { useAuth } from '../../auth.jsx'
import ErrorMessage from '../../components/ErrorMessage.jsx'
import Footer from '../../components/Footer.jsx'
import Logo from '../../components/Logo.jsx'
import AddScreeningModal from './AddScreeningModal.jsx'
import Charts from './Charts.jsx'
import KpiCards from './KpiCards.jsx'
import ScheduleTable from './ScheduleTable.jsx'

export default function Dashboard() {
  const { logout } = useAuth()
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [adding, setAdding] = useState(false)

  async function load() {
    try {
      const [analytics, schedule, capacity] = await Promise.all([
        api('/admin/analytics'),
        api('/admin/screenings'),
        api('/admin/capacity'),
      ])
      setData({ analytics, schedule, capacity })
    } catch (err) {
      setError(err)
    }
  }

  useEffect(() => {
    load()
  }, [])

  if (error?.status === 403) {
    return (
      <div className="page login-page">
        <main className="login-main">
          <div className="logo-large">
            <Logo />
          </div>
          <div className="card form login-card">
            <h1 className="section-title">Access denied</h1>
            <ErrorMessage error={error.message} />
            <Link to="/">Back to screenings</Link>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="admin">
      <aside className="sidebar">
        <Logo />
        <p className="sidebar-role">Administrator</p>
        <nav className="sidebar-nav">
          <a href="#overview">Overview</a>
          <a href="#analytics">Analytics</a>
          <a href="#schedule">Schedule</a>
        </nav>
        <button className="ghost" onClick={logout}>
          Log out
        </button>
      </aside>
      <div className="admin-body">
        <main className="admin-main">
          <div className="admin-header" id="overview">
            <div>
              <h1 className="page-title">Dashboard</h1>
              <p className="muted">
                {new Date().toLocaleDateString('en-GB', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </p>
            </div>
            <button onClick={() => setAdding(true)}>+ Add screening</button>
          </div>
          <ErrorMessage error={error?.message} />
          {data === null ? (
            !error && <p className="muted">Loading…</p>
          ) : (
            <>
              <KpiCards {...data} />
              <section id="analytics" className="admin-section">
                <h2 className="section-title">Analytics</h2>
                <Charts analytics={data.analytics} />
              </section>
              <section id="schedule" className="admin-section">
                <h2 className="section-title">Upcoming schedule</h2>
                <ScheduleTable schedule={data.schedule} capacity={data.capacity} />
              </section>
            </>
          )}
        </main>
        <Footer />
      </div>
      {adding && <AddScreeningModal onClose={() => setAdding(false)} onAdded={load} />}
    </div>
  )
}
