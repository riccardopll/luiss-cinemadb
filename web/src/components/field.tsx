import type { ReactNode } from 'react'
import { Label } from '@/components/ui/label'
import { fieldLabelId } from '@/lib/field'
import { cn } from '@/lib/utils'

type FieldProps = {
  label: string
  htmlFor: string
  hint?: ReactNode
  className?: string
  children: ReactNode
}

export function Field({ label, htmlFor, hint, className, children }: FieldProps) {
  return (
    <div className={cn('grid content-start gap-2', className)}>
      <Label id={fieldLabelId(htmlFor)} htmlFor={htmlFor}>
        {label}
      </Label>
      {children}
      {hint && <div className="px-1 text-xs text-muted-foreground">{hint}</div>}
    </div>
  )
}
