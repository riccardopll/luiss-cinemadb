import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from 'recharts'
import { Card, CardContent } from '@/components/ui/card'
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart'
import type { MovieReport } from '@/lib/api'
import { plural } from '@/lib/format'
import { WidgetHeader } from '@/pages/admin/widget-header'

type MovieBarChartProps = {
  title: string
  about: string
  emptyMessage: string
  movies: MovieReport[]
  measure: (movie: MovieReport) => number
  ticks: number[]
  color: string
  formatTick: (amount: number) => string
  formatValue: (amount: number) => string
}

export function MovieBarChart({
  title,
  about,
  emptyMessage,
  movies,
  measure,
  ticks,
  color,
  formatTick,
  formatValue,
}: MovieBarChartProps) {
  const config = { amount: { label: title, color } } satisfies ChartConfig
  const bars = movies.map((movie) => ({ ...movie, amount: measure(movie) }))

  return (
    <Card className="h-full">
      <WidgetHeader title={title} about={about} />
      <CardContent className="flex flex-1 flex-col">
        {bars.length === 0 ? (
          <p className="text-muted-foreground">{emptyMessage}</p>
        ) : (
          <ChartContainer
            config={config}
            className="aspect-auto min-h-80 w-full flex-1 [&_.recharts-yAxis-tick-labels_.recharts-text]:fill-foreground"
          >
            <BarChart
              data={bars}
              layout="vertical"
              margin={{ top: 0, right: 44, bottom: 0, left: 0 }}
              barCategoryGap="24%"
              accessibilityLayer
            >
              <CartesianGrid horizontal={false} />
              <XAxis
                type="number"
                ticks={ticks}
                domain={[0, ticks.at(-1) ?? 0]}
                tickFormatter={formatTick}
                tickLine={false}
                axisLine={false}
                tickMargin={8}
              />
              <YAxis
                type="category"
                dataKey="title"
                width="auto"
                interval={0}
                tickLine={false}
                axisLine={false}
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    formatter={(amount, _name, bar) => (
                      <div className="grid gap-0.5">
                        <span className="font-medium tabular-nums">
                          {formatValue(Number(amount))}
                        </span>
                        <span className="text-muted-foreground">
                          {plural(bar.payload.tickets_sold, 'ticket')},{' '}
                          {plural(bar.payload.screenings, 'screening')}
                        </span>
                      </div>
                    )}
                  />
                }
              />
              <Bar dataKey="amount" fill="var(--color-amount)" radius={[0, 6, 6, 0]}>
                <LabelList
                  dataKey="amount"
                  position="right"
                  offset={8}
                  className="fill-foreground font-medium"
                  formatter={(amount) => formatTick(Math.round(Number(amount)))}
                />
              </Bar>
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  )
}
