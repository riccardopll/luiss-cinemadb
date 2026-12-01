import { Navigate, Outlet } from 'react-router'
import { AppShell } from '@/components/app-shell'
import { homeFor, useSession } from '@/lib/session'

export function RequireSession() {
  const { user } = useSession()
  return user ? <AppShell /> : <Navigate to="/login" replace />
}

export function ClientOnly() {
  const { user } = useSession()
  return user?.role === 'client' ? <Outlet /> : <Navigate to="/admin" replace />
}

export function AdminOnly() {
  const { user } = useSession()
  return user?.role === 'admin' ? <Outlet /> : <Navigate to="/screenings" replace />
}

export function HomeRedirect() {
  const { user } = useSession()
  return <Navigate to={user ? homeFor(user) : '/login'} replace />
}
