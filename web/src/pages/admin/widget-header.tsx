import { InfoTooltip } from '@/components/info-tooltip'
import { CardHeader, CardTitle } from '@/components/ui/card'

type WidgetHeaderProps = {
  title: string
  about: string
  className?: string
}

export function WidgetHeader({ title, about, className }: WidgetHeaderProps) {
  return (
    <CardHeader className={className}>
      <CardTitle className="flex items-center gap-2">
        <h2>{title}</h2>
        <InfoTooltip label={`About ${title.toLowerCase()}`}>{about}</InfoTooltip>
      </CardTitle>
    </CardHeader>
  )
}
