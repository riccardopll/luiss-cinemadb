import { Logo } from '@/components/logo'

export function LoadingScreen() {
  return (
    <div role="status" aria-label="Loading" className="flex min-h-svh items-center justify-center">
      <div className="animate-pulse">
        <Logo large />
      </div>
    </div>
  )
}
