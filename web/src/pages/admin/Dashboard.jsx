import { useAuth } from '../../auth.jsx'
import Footer from '../../components/Footer.jsx'
import Logo from '../../components/Logo.jsx'

export default function Dashboard() {
  const { logout } = useAuth()
  return (
    <div className="admin">
      <aside className="sidebar">
        <Logo />
        <p className="sidebar-role">Administrator</p>
        <button className="ghost" onClick={logout}>
          Log out
        </button>
      </aside>
      <div className="admin-body">
        <main className="admin-main">
          <h1 className="page-title">Dashboard</h1>
        </main>
        <Footer />
      </div>
    </div>
  )
}
