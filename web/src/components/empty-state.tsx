import type { ReactNode } from 'react'

type EmptyStateProps = {
  children: ReactNode
  action?: ReactNode
}

export function EmptyState({ children, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-input px-6 py-12 text-center">
      <p className="max-w-md text-pretty text-muted-foreground">{children}</p>
      {action}
    </div>
  )
}
