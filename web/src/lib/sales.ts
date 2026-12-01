import type { DailySales } from '@/lib/api'

export type SalesDay = {
  day: string
  revenue: number
  tickets: number
  totalRevenue: number
}

const DAYS_PER_WEEK = 7

function isoDay(date: Date) {
  return date.toLocaleDateString('en-CA')
}

function cents(amount: number) {
  return Math.round(amount * 100) / 100
}

export function salesByDay(sales: DailySales[], today: Date): SalesDay[] {
  const firstSale = sales[0]
  if (!firstSale) return []

  const salesOn = new Map(sales.map((row) => [row.day, row]))
  const lastDay = isoDay(today)
  const cursor = new Date(`${firstSale.day}T00:00:00`)
  const days: SalesDay[] = []
  let totalRevenue = 0

  while (isoDay(cursor) <= lastDay) {
    const day = isoDay(cursor)
    const revenue = salesOn.get(day)?.revenue ?? 0
    totalRevenue = cents(totalRevenue + revenue)
    days.push({ day, revenue, tickets: salesOn.get(day)?.tickets_sold ?? 0, totalRevenue })
    cursor.setDate(cursor.getDate() + 1)
  }
  return days
}

export function weeklyChange(days: SalesDay[], amount: (day: SalesDay) => number) {
  const total = (week: SalesDay[]) => week.reduce((sum, day) => sum + amount(day), 0)
  const previousWeek = total(days.slice(-2 * DAYS_PER_WEEK, -DAYS_PER_WEEK))
  if (previousWeek === 0) return null
  return (total(days.slice(-DAYS_PER_WEEK)) - previousWeek) / previousWeek
}
