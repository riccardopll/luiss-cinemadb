import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatMoney } from '../../format.js'

const BAR_COLOR = '#C2412D'
const GRID_COLOR = '#3D312B'
const AXIS_TEXT = '#A6978A'
const ROW_HEIGHT = 24

function ChartTooltip({ active, payload, format }) {
  if (!active || !payload?.length) return null
  const row = payload[0].payload
  return (
    <div className="chart-tooltip">
      <strong>{row.title}</strong>
      <span>{format(row.value)}</span>
    </div>
  )
}

function MovieBarChart({ rows, format, tickFormat }) {
  return (
    <ResponsiveContainer width="100%" height={rows.length * ROW_HEIGHT + 40}>
      <BarChart data={rows} layout="vertical" margin={{ top: 4, right: 24, bottom: 4, left: 0 }}>
        <CartesianGrid horizontal={false} stroke={GRID_COLOR} />
        <XAxis
          type="number"
          tickFormatter={tickFormat}
          stroke={GRID_COLOR}
          tick={{ fill: AXIS_TEXT, fontSize: 12 }}
        />
        <YAxis
          type="category"
          dataKey="title"
          width={170}
          interval={0}
          stroke={GRID_COLOR}
          tick={{ fill: AXIS_TEXT, fontSize: 12 }}
        />
        <Tooltip
          cursor={{ fill: 'rgba(243, 234, 223, 0.06)' }}
          content={<ChartTooltip format={format} />}
        />
        <Bar dataKey="value" fill={BAR_COLOR} barSize={14} radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}

export default function Charts({ analytics }) {
  const revenue = analytics
    .map((row) => ({ title: row.title, value: Number(row.revenue) }))
    .filter((row) => row.value > 0)
    .sort((a, b) => b.value - a.value)
  const noSales = analytics.length - revenue.length

  const occupancy = analytics
    .filter((row) => row.average_occupancy_percent !== null)
    .map((row) => ({ title: row.title, value: Number(row.average_occupancy_percent) }))
    .sort((a, b) => b.value - a.value)
  const notStarted = analytics.length - occupancy.length

  return (
    <div className="chart-grid">
      <div className="card">
        <h3 className="chart-title">Revenue by movie</h3>
        <p className="muted chart-note">
          All ticket sales, including upcoming screenings
          {noSales > 0 && ` · ${noSales} movie${noSales === 1 ? '' : 's'} with no sales not shown`}
        </p>
        <MovieBarChart
          rows={revenue}
          format={formatMoney}
          tickFormat={(value) => `€${value.toLocaleString('en-GB')}`}
        />
      </div>
      <div className="card">
        <h3 className="chart-title">Average occupancy by movie</h3>
        <p className="muted chart-note">
          Screenings that have already started
          {notStarted > 0 &&
            ` · ${notStarted} movie${notStarted === 1 ? '' : 's'} with no started screening not shown`}
        </p>
        <MovieBarChart
          rows={occupancy}
          format={(value) => `${value.toFixed(1)}%`}
          tickFormat={(value) => `${value}%`}
        />
      </div>
    </div>
  )
}
