import Logo from './Logo.jsx'

export default function Header({ children }) {
  return (
    <header className="header">
      <Logo />
      <nav className="nav">{children}</nav>
    </header>
  )
}
