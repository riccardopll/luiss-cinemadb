import { CircleCheckIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Alert, AlertDescription } from '@/components/ui/alert'

export function SuccessAlert({ children }: { children: ReactNode }) {
  return (
    <Alert variant="success">
      <CircleCheckIcon />
      <AlertDescription>{children}</AlertDescription>
    </Alert>
  )
}
