import { Outlet } from 'react-router'
import Footer from './Footer.jsx'
import Header from './Header.jsx'

export default function ClientLayout() {
  return (
    <div className="page">
      <Header />
      <main className="content">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
