import { useState } from 'react'
import { posterFor } from '@/lib/posters'
import { cn } from '@/lib/utils'

type PosterProps = {
  title: string
  movieId?: number
  className?: string
}

export function Poster({ title, movieId, className }: PosterProps) {
  const [failed, setFailed] = useState(false)
  const source = posterFor(movieId ?? title)
  const frame = cn('aspect-2/3 w-full rounded-lg bg-muted ring-1 ring-foreground/10', className)

  if (!source || failed) {
    return (
      <div className={cn(frame, 'flex items-center justify-center p-3 text-center')}>
        <span className="font-display text-sm tracking-wide text-gold">{title}</span>
      </div>
    )
  }
  return (
    <img
      className={cn(frame, 'object-cover')}
      src={source}
      alt={`${title} poster`}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  )
}
