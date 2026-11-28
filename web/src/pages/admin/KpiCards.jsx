import { formatMoney } from '../../format.js'

function sum(rows, field) {
  return rows.reduce((total, row) => total + Number(row[field]), 0)
}

export default function KpiCards({ analytics, schedule, capacity }) {
  const today = new Date().toLocaleDateString('en-CA')
  const startingToday = schedule.filter((screening) => screening.starts_at.startsWith(today))
  const seatsSold = sum(capacity, 'tickets_sold')
  const seats = sum(capacity, 'max_occupancy')
  const percentSold = seats ? (100 * seatsSold) / seats : 0

  const cards = [
    {
      label: 'Total revenue',
      value: formatMoney(sum(analytics, 'revenue')),
      note: `from ${sum(analytics, 'screenings')} screenings`,
    },
    {
      label: 'Tickets sold',
      value: sum(analytics, 'tickets_sold'),
      note: 'all screenings, including advance sales',
    },
    {
      label: 'Upcoming screenings',
      value: schedule.length,
      note: `${startingToday.length} still to start today`,
    },
    {
      label: 'Upcoming seats sold',
      value: `${percentSold.toFixed(1)}%`,
      note: `${seatsSold} of ${seats} seats`,
    },
  ]

  return (
    <div className="kpi-grid">
      {cards.map((card) => (
        <div key={card.label} className="card kpi">
          <span className="kpi-label">{card.label}</span>
          <span className="kpi-value">{card.value}</span>
          <span className="muted kpi-note">{card.note}</span>
        </div>
      ))}
    </div>
  )
}
