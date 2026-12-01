import { Area, AreaChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts'
import { Card, CardContent } from '@/components/ui/card'
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart'
import { euroTick, roundTicks } from '@/lib/chart'
import { formatDay, formatMoney } from '@/lib/format'
import type { SalesDay } from '@/lib/sales'
import { WidgetHeader } from '@/pages/admin/widget-header'

const SYNC_ID = 'revenue'
const AREA_FILL = 'running-total-fill'
const Y_AXIS_WIDTH = 56
const MARGIN = { top: 8, right: 12, bottom: 8, left: 0 }

const config = {
  totalRevenue: { label: 'Running total', color: 'var(--chart-revenue)' },
  revenue: { label: 'That day', color: 'var(--chart-revenue)' },
} satisfies ChartConfig

function tooltip() {
  return (
    <ChartTooltip
      content={
        <ChartTooltipContent
          labelFormatter={(day) => formatDay(String(day))}
          formatter={(amount, name) => (
            <div className="flex w-full items-center justify-between gap-6">
              <span className="text-muted-foreground">
                {config[name as keyof typeof config].label}
              </span>
              <span className="font-medium tabular-nums">{formatMoney(Number(amount))}</span>
            </div>
          )}
        />
      }
    />
  )
}

export function RevenueChart({ days }: { days: SalesDay[] }) {
  const totalTicks = roundTicks(days.at(-1)?.totalRevenue ?? 0)
  const dailyTicks = roundTicks(Math.max(...days.map((day) => day.revenue), 0))

  return (
    <Card className="h-full">
      <WidgetHeader
        title="Revenue over time"
        about="Ticket sales by purchase date, including tickets for upcoming screenings."
      />
      <CardContent className="grid gap-8">
        {days.length === 0 ? (
          <p className="text-muted-foreground">No tickets have been sold yet.</p>
        ) : (
          <>
            <figure className="grid gap-2">
              <figcaption className="text-sm font-medium text-muted-foreground">
                Running total
              </figcaption>
              <ChartContainer config={config} className="aspect-auto h-56 w-full">
                <AreaChart data={days} syncId={SYNC_ID} margin={MARGIN} accessibilityLayer>
                  <defs>
                    <linearGradient id={AREA_FILL} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--color-totalRevenue)" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="var(--color-totalRevenue)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="day" hide />
                  <YAxis
                    width={Y_AXIS_WIDTH}
                    ticks={totalTicks}
                    domain={[0, totalTicks.at(-1) ?? 0]}
                    tickFormatter={euroTick}
                    tickLine={false}
                    axisLine={false}
                  />
                  {tooltip()}
                  <Area
                    dataKey="totalRevenue"
                    type="linear"
                    stroke="var(--color-totalRevenue)"
                    strokeWidth={2}
                    fill={`url(#${AREA_FILL})`}
                    fillOpacity={1}
                    activeDot={{ r: 4, stroke: 'var(--card)', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ChartContainer>
            </figure>
            <figure className="grid gap-2">
              <figcaption className="text-sm font-medium text-muted-foreground">Per day</figcaption>
              <ChartContainer config={config} className="aspect-auto h-40 w-full">
                <LineChart data={days} syncId={SYNC_ID} margin={MARGIN} accessibilityLayer>
                  <CartesianGrid vertical={false} />
                  <XAxis
                    dataKey="day"
                    tickFormatter={formatDay}
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    minTickGap={24}
                  />
                  <YAxis
                    width={Y_AXIS_WIDTH}
                    ticks={dailyTicks}
                    domain={[0, dailyTicks.at(-1) ?? 0]}
                    tickFormatter={euroTick}
                    tickLine={false}
                    axisLine={false}
                  />
                  {tooltip()}
                  <Line
                    dataKey="revenue"
                    type="linear"
                    stroke="var(--color-revenue)"
                    strokeWidth={2}
                    dot={{ r: 2.5, fill: 'var(--color-revenue)', strokeWidth: 0 }}
                    activeDot={{ r: 4, stroke: 'var(--card)', strokeWidth: 2 }}
                  />
                </LineChart>
              </ChartContainer>
            </figure>
          </>
        )}
      </CardContent>
    </Card>
  )
}
