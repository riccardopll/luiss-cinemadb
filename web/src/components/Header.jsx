import { Link, NavLink } from 'react-router'
import { useAuth } from '../auth.jsx'
import Logo from './Logo.jsx'

export default function Header() {
  const { user, logout } = useAuth()
  return (
    <header className="header">
      <Link to="/" className="logo-link">
        <Logo />
      </Link>
      <nav className="nav">
        <NavLink to="/screenings">Screenings</NavLink>
        <NavLink to="/recommendations">Recommendations</NavLink>
        <NavLink to="/purchases">My tickets</NavLink>
        <NavLink to="/payment-methods">Payment methods</NavLink>
        <span className="nav-user">{user.name}</span>
        <button className="ghost" onClick={logout}>
          Log out
        </button>
      </nav>
    </header>
  )
}
