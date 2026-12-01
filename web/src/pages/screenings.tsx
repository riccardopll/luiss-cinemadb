import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { EmptyState } from '@/components/empty-state'
import { ErrorAlert } from '@/components/error-alert'
import { PageHeader } from '@/components/page-header'
import { SectionHeader } from '@/components/section-header'
import type { Screening, ScreeningFilters } from '@/lib/api'
import { plural } from '@/lib/format'
import { queries } from '@/lib/queries'
import { BuyTicketsDialog } from '@/pages/buy-tickets-dialog'
import { MOVIE_GRID, MovieCard, MovieGridSkeleton } from '@/pages/movie-card'
import { FilterBar, MoodBar } from '@/pages/screening-search'

const FILTER_NAMES = ['title', 'genre', 'language', 'day', 'start_time'] as const
const MOOD = 'mood'
const RECOMMENDATION_COUNT = 3

function filtersFrom(searchParams: URLSearchParams): ScreeningFilters {
  const filters: ScreeningFilters = {}
  for (const name of FILTER_NAMES) {
    const value = searchParams.get(name)
    if (value) filters[name] = value
  }
  return filters
}

function groupByMovie(screenings: Screening[]) {
  const showtimesByTitle = new Map<string, Screening[]>()
  for (const screening of screenings) {
    const showtimes = showtimesByTitle.get(screening.title) ?? []
    showtimes.push(screening)
    showtimesByTitle.set(screening.title, showtimes)
  }
  return showtimesByTitle
}

export function ScreeningsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = filtersFrom(searchParams)
  const screenings = useQuery(queries.screenings(filters))
  const allScreenings = useQuery(queries.screenings({}))
  const mood = searchParams.get(MOOD)?.trim() ?? ''
  const recommendations = useQuery({
    ...queries.recommendations(mood),
    enabled: mood !== '',
  })
  const [selectedId, setSelectedId] = useState<number | null>(null)

  const allShowtimes = groupByMovie(allScreenings.data ?? [])
  const selected = [...(allScreenings.data ?? []), ...(screenings.data ?? [])].find(
    (screening) => screening.id === selectedId,
  )
  const select = (screening: Screening) => setSelectedId(screening.id)

  return (
    <>
      <PageHeader title="Screenings" />
      <div className="grid grid-cols-1 gap-4">
        <MoodBar
          mood={mood}
          onRecommend={(description) => setSearchParams({ ...filters, [MOOD]: description })}
          onClear={() => setSearchParams(filters)}
          isPending={mood !== '' && recommendations.isPending}
        />
        <FilterBar
          filters={filters}
          onChange={(next) =>
            setSearchParams(mood ? { ...next, [MOOD]: mood } : next, { replace: true })
          }
        />
      </div>

      {mood !== '' && (
        <section className="mt-10" aria-live="polite">
          <SectionHeader title={`Recommended for “${mood}”`} />
          {recommendations.isPending ? (
            <MovieGridSkeleton cards={RECOMMENDATION_COUNT} />
          ) : recommendations.isError ? (
            <ErrorAlert message={recommendations.error.message} />
          ) : recommendations.data.length === 0 ? (
            <EmptyState>
              No movie has an embedding yet. Run{' '}
              <code className="rounded-md bg-muted px-1.5 py-0.5 text-foreground">
                uv run cinema embed
              </code>{' '}
              and search again.
            </EmptyState>
          ) : (
            <div className={MOVIE_GRID}>
              {recommendations.data.map((movie) => (
                <MovieCard
                  key={movie.id}
                  title={movie.title}
                  movieId={movie.id}
                  showtimes={allShowtimes.get(movie.title) ?? []}
                  onSelect={select}
                  score={movie.score}
                />
              ))}
            </div>
          )}
        </section>
      )}

      <section className="mt-10">
        {screenings.isPending ? (
          <MovieGridSkeleton cards={4} />
        ) : screenings.isError ? (
          <ErrorAlert message={screenings.error.message} />
        ) : screenings.data.length === 0 ? (
          <EmptyState>No upcoming screenings match these filters.</EmptyState>
        ) : (
          <>
            <SectionHeader title={plural(screenings.data.length, 'upcoming screening')} />
            <div className={MOVIE_GRID}>
              {[...groupByMovie(screenings.data)].map(([title, showtimes]) => (
                <MovieCard key={title} title={title} showtimes={showtimes} onSelect={select} />
              ))}
            </div>
          </>
        )}
      </section>

      {selected && (
        <BuyTicketsDialog
          key={selected.id}
          screening={selected}
          onClose={() => setSelectedId(null)}
        />
      )}
    </>
  )
}
