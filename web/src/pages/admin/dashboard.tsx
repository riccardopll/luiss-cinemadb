import { useQuery } from '@tanstack/react-query'
import { PlusIcon } from 'lucide-react'
import { useState } from 'react'
import { ErrorAlert } from '@/components/error-alert'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { euroTick, roundTicks } from '@/lib/chart'
import { formatLongDate, formatMoney, formatPercent, plural } from '@/lib/format'
import { queries } from '@/lib/queries'
import { salesByDay } from '@/lib/sales'
import { AddScreeningDialog } from '@/pages/admin/add-screening-dialog'
import { KpiCards } from '@/pages/admin/kpi-cards'
import { MovieBarChart } from '@/pages/admin/movie-bar-chart'
import { MovieTable } from '@/pages/admin/movie-table'
import { RevenueChart } from '@/pages/admin/revenue-chart'
import { ScheduleTable } from '@/pages/admin/schedule-table'

const BARS_PER_CHART = 10
const MOST_BAR_TICK_INTERVALS = 3
const OCCUPANCY_TICKS = [0, 25, 50, 75, 100]

export function DashboardPage() {
  const analytics = useQuery(queries.analytics)
  const sales = useQuery(queries.sales)
  const schedule = useQuery(queries.schedule)
  const capacity = useQuery(queries.capacity)
  const [adding, setAdding] = useState(false)
  const [today] = useState(() => new Date())
  const error = analytics.error ?? sales.error ?? schedule.error ?? capacity.error

  const days = salesByDay(sales.data ?? [], today)
  const selling = (analytics.data ?? [])
    .filter((movie) => movie.revenue > 0)
    .toSorted((first, second) => second.revenue - first.revenue)
  const topSelling = selling.slice(0, BARS_PER_CHART)
  const started = (analytics.data ?? [])
    .filter((movie) => movie.average_occupancy_percent !== null)
    .toSorted(
      (first, second) =>
        (second.average_occupancy_percent ?? 0) - (first.average_occupancy_percent ?? 0),
    )
    .slice(0, BARS_PER_CHART)

  return (
    <>
      <PageHeader
        title="Dashboard"
        description={formatLongDate(today)}
        action={
          <Button onClick={() => setAdding(true)}>
            <PlusIcon />
            Add screening
          </Button>
        }
      />
      {error ? (
        <ErrorAlert message={error.message} />
      ) : !analytics.data || !sales.data || !schedule.data || !capacity.data ? (
        <DashboardSkeleton />
      ) : (
        <div className="grid grid-cols-1 gap-5 *:min-w-0 lg:grid-cols-3">
          <div className="lg:col-span-3">
            <KpiCards
              days={days}
              schedule={schedule.data}
              capacity={capacity.data}
              today={today}
            />
          </div>
          <div className="lg:col-span-2">
            <RevenueChart days={days} />
          </div>
          <MovieBarChart
            title="Top movies by revenue"
            about={`The ${topSelling.length} best sellers of ${plural(selling.length, 'movie')} with ticket sales, including tickets for upcoming screenings.`}
            emptyMessage="No tickets have been sold yet."
            movies={topSelling}
            measure={(movie) => movie.revenue}
            ticks={roundTicks(topSelling[0]?.revenue ?? 0, MOST_BAR_TICK_INTERVALS)}
            color="var(--chart-revenue)"
            formatTick={euroTick}
            formatValue={formatMoney}
          />
          <div className="lg:col-span-2">
            <ScheduleTable schedule={schedule.data} capacity={capacity.data} />
          </div>
          <MovieBarChart
            title="Average occupancy by movie"
            about="Share of seats filled, averaged over each movie's screenings that have already started."
            emptyMessage="No screening has started yet."
            movies={started}
            measure={(movie) => movie.average_occupancy_percent ?? 0}
            ticks={OCCUPANCY_TICKS}
            color="var(--chart-seats)"
            formatTick={(percent) => `${percent}%`}
            formatValue={formatPercent}
          />
          <div className="lg:col-span-3">
            <MovieTable analytics={analytics.data} />
          </div>
        </div>
      )}
      {adding && <AddScreeningDialog onClose={() => setAdding(false)} />}
    </>
  )
}

function DashboardSkeleton() {
  return (
    <div className="grid gap-5">
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((placeholder) => (
          <Skeleton key={placeholder} className="h-36" />
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-3">
        <Skeleton className="h-128 lg:col-span-2" />
        <Skeleton className="h-128" />
      </div>
    </div>
  )
}
