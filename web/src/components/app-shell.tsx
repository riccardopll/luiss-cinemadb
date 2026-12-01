import { LogOutIcon } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router'
import { Logo } from '@/components/logo'
import { Button } from '@/components/ui/button'
import { useLogout, useSession } from '@/lib/session'

const CLIENT_PAGES = [
  { path: '/screenings', label: 'Screenings' },
  { path: '/purchases', label: 'My tickets' },
]

export function AppShell() {
  const { user } = useSession()
  const logout = useLogout()

  return (
    <div className="flex min-h-svh flex-col">
      <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-384 flex-wrap items-center gap-x-6 px-4 sm:px-8 md:h-18 md:gap-x-12">
          <Link
            to="/"
            className="rounded-md py-3 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <Logo />
          </Link>
          {user?.role === 'client' && (
            <nav className="order-last flex w-full gap-8 md:order-none md:w-auto md:self-stretch">
              {CLIENT_PAGES.map((page) => (
                <NavLink
                  key={page.path}
                  to={page.path}
                  className="relative flex items-center py-3 text-[0.8rem] font-semibold tracking-[0.16em] whitespace-nowrap text-muted-foreground uppercase outline-none transition-colors after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 hover:text-foreground focus-visible:text-foreground focus-visible:after:bg-ring/60 aria-[current=page]:text-foreground aria-[current=page]:after:bg-gold"
                >
                  {page.label}
                </NavLink>
              ))}
            </nav>
          )}
          <div className="ml-auto flex items-center gap-2">
            <span className="text-sm text-muted-foreground max-sm:hidden">
              {user?.name ?? 'Administrator'}
            </span>
            <Button
              variant="ghost"
              size="sm"
              className="-mr-3.5"
              onClick={() => logout.mutate()}
              disabled={logout.isPending}
            >
              <LogOutIcon />
              Log out
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-384 flex-1 px-4 pt-10 pb-20 sm:px-8">
        <Outlet />
      </main>
    </div>
  )
}
