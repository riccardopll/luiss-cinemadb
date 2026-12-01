import type { FormEvent } from 'react'
import { Navigate } from 'react-router'
import { ErrorAlert } from '@/components/error-alert'
import { Field } from '@/components/field'
import { Logo } from '@/components/logo'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { homeFor, useLogin, useSession } from '@/lib/session'

export function LoginPage() {
  const { user, expired } = useSession()
  const login = useLogin()

  if (user) return <Navigate to={homeFor(user)} replace />

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    login.mutate({
      email: String(fields.get('email')),
      password: String(fields.get('password')),
    })
  }

  return (
    <main className="relative flex min-h-svh flex-col items-center justify-center gap-12 overflow-hidden px-4 py-12">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[75svh] bg-[radial-gradient(ellipse_55%_100%_at_50%_0%,color-mix(in_oklab,var(--primary)_22%,transparent),transparent_75%)]"
      />
      <div className="relative">
        <Logo large />
      </div>
      <form
        className="relative grid w-full max-w-sm gap-5 rounded-2xl bg-card p-7 shadow-2xl shadow-black/50 ring-1 ring-border"
        aria-label="Sign in"
        onSubmit={handleSubmit}
      >
        {expired && !login.isError && (
          <p className="text-muted-foreground">Your session expired. Sign in again.</p>
        )}
        <Field label="Email" htmlFor="email">
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            className="h-12"
            required
            autoFocus
          />
        </Field>
        <Field label="Password" htmlFor="password">
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            className="h-12"
            required
          />
        </Field>
        <ErrorAlert message={login.error?.message} />
        <Button type="submit" size="lg" className="mt-1" disabled={login.isPending}>
          {login.isPending ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
    </main>
  )
}
