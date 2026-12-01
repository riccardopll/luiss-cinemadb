import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { MovieReport } from '@/lib/api'
import { formatMoney, formatPercent } from '@/lib/format'
import { WidgetHeader } from '@/pages/admin/widget-header'

export function MovieTable({ analytics }: { analytics: MovieReport[] }) {
  return (
    <Card className="gap-0 pb-0 *:data-[slot=table-container]:max-h-99">
      <WidgetHeader
        title="Movie performance"
        about="Screenings, tickets sold, average occupancy of started screenings and revenue for every movie."
        className="border-b"
      />
      <Table>
        <TableHeader className="sticky top-0 z-10 bg-card shadow-[0_1px_0_var(--border)]">
          <TableRow>
            <TableHead>Movie</TableHead>
            <TableHead className="text-right">Screenings</TableHead>
            <TableHead className="text-right">Tickets sold</TableHead>
            <TableHead>Average occupancy</TableHead>
            <TableHead className="text-right">Revenue</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {analytics.map((movie) => (
            <TableRow key={movie.title}>
              <TableCell className="font-semibold">{movie.title}</TableCell>
              <TableCell className="text-right tabular-nums">{movie.screenings}</TableCell>
              <TableCell className="text-right tabular-nums">{movie.tickets_sold}</TableCell>
              <TableCell>
                {movie.average_occupancy_percent === null ? (
                  <span className="text-muted-foreground">Not started yet</span>
                ) : (
                  <div className="flex items-center gap-3">
                    <Progress
                      value={movie.average_occupancy_percent}
                      aria-label={`${formatPercent(movie.average_occupancy_percent)} average occupancy`}
                      className="w-24"
                    />
                    <span className="tabular-nums">
                      {formatPercent(movie.average_occupancy_percent)}
                    </span>
                  </div>
                )}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {formatMoney(movie.revenue)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  )
}
