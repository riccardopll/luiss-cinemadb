import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { ScheduledScreening, ScreeningCapacity } from '@/lib/api'
import { formatDate, formatTimeRange } from '@/lib/format'
import { WidgetHeader } from '@/pages/admin/widget-header'

type ScheduleTableProps = {
  schedule: ScheduledScreening[]
  capacity: ScreeningCapacity[]
}

export function ScheduleTable({ schedule, capacity }: ScheduleTableProps) {
  const capacityById = new Map(capacity.map((screening) => [screening.id, screening]))

  return (
    <Card className="h-full gap-0 pb-0 *:data-[slot=table-container]:max-h-108">
      <WidgetHeader
        title="Upcoming schedule"
        about="Screenings that have not started yet, with the seats sold so far."
        className="border-b"
      />
      {schedule.length === 0 ? (
        <CardContent className="py-5 text-muted-foreground">
          No upcoming screenings.
        </CardContent>
      ) : (
        <Table>
          <TableHeader className="sticky top-0 z-10 bg-card shadow-[0_1px_0_var(--border)]">
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Time</TableHead>
              <TableHead>Movie</TableHead>
              <TableHead>Tickets sold</TableHead>
              <TableHead className="text-right">Remaining</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {schedule.map((screening) => {
              const seats = capacityById.get(screening.id)
              return (
                <TableRow key={screening.id}>
                  <TableCell>{formatDate(screening.starts_at)}</TableCell>
                  <TableCell>{formatTimeRange(screening.starts_at, screening.ends_at)}</TableCell>
                  <TableCell>
                    <div className="font-semibold">{screening.title}</div>
                    <div className="mt-0.5 text-xs text-muted-foreground">
                      Theater {screening.theater_id}, {screening.language}
                    </div>
                  </TableCell>
                  <TableCell>
                    {seats && (
                      <div className="flex items-center gap-3">
                        <Progress
                          value={Math.min(seats.occupancy_percent, 100)}
                          aria-label={`${seats.occupancy_percent}% sold`}
                          className="w-20"
                        />
                        <span className="tabular-nums">
                          {seats.tickets_sold} / {seats.max_occupancy}
                        </span>
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {seats?.remaining_seats}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      )}
    </Card>
  )
}
