import { TrendingDownIcon, TrendingUpIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import type { ScheduledScreening, ScreeningCapacity } from '@/lib/api'
import { formatMoney, formatPercent } from '@/lib/format'
import { type SalesDay, weeklyChange } from '@/lib/sales'

type KpiCardsProps = {
  days: SalesDay[]
  schedule: ScheduledScreening[]
  capacity: ScreeningCapacity[]
  today: Date
}

function sum<Row>(rows: Row[], amount: (row: Row) => number) {
  return rows.reduce((total, row) => total + amount(row), 0)
}

export function KpiCards({ days, schedule, capacity, today }: KpiCardsProps) {
  const isoToday = today.toLocaleDateString('en-CA')
  const startingToday = schedule.filter((screening) => screening.starts_at.startsWith(isoToday))
  const seatsSold = sum(capacity, (screening) => screening.tickets_sold)
  const seats = sum(capacity, (screening) => screening.max_occupancy)
  const percentSold = seats ? (100 * seatsSold) / seats : 0

  return (
    <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      <StatTile
        label="Total revenue"
        value={formatMoney(days.at(-1)?.totalRevenue ?? 0)}
        trend={days.map((day) => day.revenue)}
        trendColor="fill-chart-revenue"
      >
        <WeeklyChange change={weeklyChange(days, (day) => day.revenue)} />
      </StatTile>
      <StatTile
        label="Tickets sold"
        value={sum(days, (day) => day.tickets).toLocaleString('en-GB')}
        trend={days.map((day) => day.tickets)}
        trendColor="fill-chart-seats"
      >
        <WeeklyChange change={weeklyChange(days, (day) => day.tickets)} />
      </StatTile>
      <StatTile label="Upcoming screenings" value={schedule.length}>
        {startingToday.length} more today
      </StatTile>
      <StatTile label="Upcoming seats sold" value={formatPercent(percentSold)}>
        <Progress
          value={percentSold}
          aria-label={`${formatPercent(percentSold)} of upcoming seats sold`}
          className="mb-2"
        />
        {seatsSold.toLocaleString('en-GB')} of {seats.toLocaleString('en-GB')} seats
      </StatTile>
    </dl>
  )
}

type StatTileProps = {
  label: string
  value: ReactNode
  trend?: number[]
  trendColor?: string
  children: ReactNode
}

function StatTile({ label, value, trend, trendColor, children }: StatTileProps) {
  return (
    <Card className="h-full">
      <CardContent className="grid gap-3">
        <div className="flex h-6 items-center justify-between gap-3">
          <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
          {trend && <Sparkline values={trend} latestColor={trendColor} />}
        </div>
        <dd className="text-4xl leading-none font-semibold tracking-tight">{value}</dd>
        <dd className="text-xs text-muted-foreground">{children}</dd>
      </CardContent>
    </Card>
  )
}

function WeeklyChange({ change }: { change: number | null }) {
  if (change === null) return 'No sales in the previous 7 days'
  const Icon = change < 0 ? TrendingDownIcon : TrendingUpIcon
  return (
    <span className="flex items-center gap-1.5">
      <span
        className={`flex items-center gap-1 font-medium ${change < 0 ? 'text-destructive' : 'text-success'}`}
      >
        <Icon className="size-3.5" />
        {change > 0 && '+'}
        {Math.round(change * 100)}%
      </span>
      vs previous 7 days
    </span>
  )
}

const SPARKLINE_WIDTH = 88
const SPARKLINE_HEIGHT = 24
const SPARKLINE_PADDING = 4

type SparklineProps = {
  values: number[]
  latestColor?: string
}

function Sparkline({ values, latestColor }: SparklineProps) {
  if (values.length < 2) return null

  const highest = Math.max(...values, 1)
  const step = (SPARKLINE_WIDTH - 2 * SPARKLINE_PADDING) / (values.length - 1)
  const points = values.map((value, index) => ({
    x: SPARKLINE_PADDING + index * step,
    y:
      SPARKLINE_HEIGHT -
      SPARKLINE_PADDING -
      (value / highest) * (SPARKLINE_HEIGHT - 2 * SPARKLINE_PADDING),
  }))
  const latest = points[points.length - 1]

  return (
    <svg
      width={SPARKLINE_WIDTH}
      height={SPARKLINE_HEIGHT}
      viewBox={`0 0 ${SPARKLINE_WIDTH} ${SPARKLINE_HEIGHT}`}
      aria-hidden
      className="shrink-0"
    >
      <polyline
        points={points.map((point) => `${point.x},${point.y}`).join(' ')}
        fill="none"
        strokeWidth={1.5}
        strokeLinejoin="round"
        strokeLinecap="round"
        className="stroke-muted-foreground/70"
      />
      <circle cx={latest.x} cy={latest.y} r={3} className={latestColor} />
    </svg>
  )
}
