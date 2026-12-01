import { Poster } from '@/components/poster'
import { Skeleton } from '@/components/ui/skeleton'
import type { Screening } from '@/lib/api'
import { formatDate, formatMoney, formatTime, plural, theaterFeatures } from '@/lib/format'
import { cn } from '@/lib/utils'

const STANDARD_PROJECTION = '2D'

export const MOVIE_GRID =
  'grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5'

type MovieCardProps = {
  title: string
  movieId?: number
  showtimes: Screening[]
  onSelect: (screening: Screening) => void
  score?: number
}

export function MovieCard({ title, movieId, showtimes, onSelect, score }: MovieCardProps) {
  const nextAvailable = showtimes.find((screening) => screening.available_seats > 0)

  return (
    <article className="group/card relative flex overflow-hidden rounded-xl bg-card ring-1 ring-border sm:flex-col">
      {nextAvailable && (
        <button
          type="button"
          data-whole-card
          aria-hidden
          tabIndex={-1}
          className="absolute inset-0 cursor-pointer"
          onClick={() => onSelect(nextAvailable)}
        />
      )}
      <div className="w-28 shrink-0 self-start sm:w-full">
        <Poster title={title} movieId={movieId} className="rounded-none ring-0" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="grid gap-3 px-4 pt-4 pb-4">
          <h3 className="text-lg leading-snug font-semibold tracking-tight text-balance">
            {title}
          </h3>
          {score !== undefined && (
            <p className="flex items-baseline justify-between gap-2">
              <span className="text-sm text-muted-foreground">Similarity</span>
              <span className="flex items-baseline gap-1">
                <span className="text-3xl leading-none font-bold text-gold">{score}</span>
                <span className="text-sm text-muted-foreground">pt</span>
              </span>
            </p>
          )}
        </div>
        <div className="mt-auto divide-y border-t">
          {showtimes.length === 0 ? (
            <p className="px-4 py-4 text-sm text-muted-foreground">No upcoming screenings</p>
          ) : (
            showtimes.map((screening) => (
              <Showtime
                key={screening.id}
                screening={screening}
                isCardTarget={screening === nextAvailable}
                onSelect={() => onSelect(screening)}
              />
            ))
          )}
        </div>
      </div>
    </article>
  )
}

type ShowtimeProps = {
  screening: Screening
  isCardTarget: boolean
  onSelect: () => void
}

function Showtime({ screening, isCardTarget, onSelect }: ShowtimeProps) {
  const soldOut = screening.available_seats === 0
  const features = theaterFeatures(screening)
  const format = features.length > 0 ? features : [STANDARD_PROJECTION]

  return (
    <button
      type="button"
      className={cn(
        'relative grid w-full cursor-pointer grid-cols-1 gap-2 px-4 py-3.5 text-left outline-none transition-colors enabled:hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset disabled:cursor-default',
        isCardTarget && 'group-has-[[data-whole-card]:hover]/card:bg-muted/50',
      )}
      onClick={onSelect}
      disabled={soldOut}
    >
      <span className="flex items-center justify-between gap-3">
        <span
          className={cn(
            'flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1.5',
            soldOut && 'opacity-50',
          )}
        >
          <span className="text-xl leading-none font-bold text-gold">
            {formatTime(screening.starts_at)}
          </span>
          <span className="text-sm leading-none whitespace-nowrap">
            {formatDate(screening.starts_at)}
          </span>
        </span>
        {soldOut ? (
          <span className="shrink-0 text-sm leading-none font-medium text-muted-foreground">
            Sold out
          </span>
        ) : (
          <span className="shrink-0 text-sm leading-none font-semibold tabular-nums">
            {formatMoney(screening.ticket_price)}
          </span>
        )}
      </span>
      <span
        className={cn(
          'flex justify-between gap-3 text-xs text-muted-foreground',
          soldOut && 'opacity-50',
        )}
      >
        <span className="min-w-0 truncate">{[screening.language, ...format].join(', ')}</span>
        {!soldOut && (
          <span className="shrink-0 whitespace-nowrap">
            {plural(screening.available_seats, 'seat')} left
          </span>
        )}
      </span>
    </button>
  )
}

export function MovieGridSkeleton({ cards }: { cards: number }) {
  return (
    <div className={MOVIE_GRID}>
      {Array.from({ length: cards }, (_, index) => (
        <Skeleton key={index} className="aspect-3/1 w-full sm:aspect-1/2" />
      ))}
    </div>
  )
}
