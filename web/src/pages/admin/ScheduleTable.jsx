import { formatDate, formatTime } from '../../format.js'

function status(percent) {
  if (percent >= 100) return { label: 'Sold out', className: 'sold-out' }
  if (percent >= 80) return { label: 'Nearly full', className: 'nearly-full' }
  return { label: '', className: '' }
}

export default function ScheduleTable({ schedule, capacity }) {
  if (schedule.length === 0) return <p className="muted">No upcoming screenings.</p>

  const capacityById = Object.fromEntries(capacity.map((row) => [row.id, row]))

  return (
    <div className="table-wrap">
      <table className="schedule">
        <thead>
          <tr>
            <th>Date</th>
            <th>Time</th>
            <th>Movie</th>
            <th>Theater</th>
            <th>Language</th>
            <th>Tickets sold</th>
            <th>Remaining</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {schedule.map((screening) => {
            const seats = capacityById[screening.id]
            const percent = Number(seats.occupancy_percent)
            const { label, className } = status(percent)
            return (
              <tr key={screening.id} className={className}>
                <td>{formatDate(screening.starts_at)}</td>
                <td>
                  {formatTime(screening.starts_at)}–{formatTime(screening.ends_at)}
                </td>
                <td className="schedule-title">{screening.title}</td>
                <td>{screening.theater_id}</td>
                <td>{screening.language}</td>
                <td>
                  <div className="occupancy">
                    <div className="bar">
                      <div className="bar-fill" style={{ width: `${Math.min(percent, 100)}%` }} />
                    </div>
                    <span>
                      {seats.tickets_sold} / {seats.max_occupancy}
                    </span>
                  </div>
                </td>
                <td>{seats.remaining_seats}</td>
                <td>{label && <span className="status">{label}</span>}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
