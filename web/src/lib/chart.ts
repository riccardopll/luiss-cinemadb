const TICK_STEPS = [50, 100, 200, 250, 500, 1000, 2000, 2500, 5000, 10000]

export function euroTick(amount: number) {
  return `€${amount.toLocaleString('en-GB')}`
}

export function roundTicks(highest: number, mostIntervals = 5) {
  const step =
    TICK_STEPS.find((candidate) => highest / candidate <= mostIntervals) ?? highest / mostIntervals
  const intervals = Math.max(1, Math.ceil(highest / step))
  return Array.from({ length: intervals + 1 }, (_, index) => index * step)
}
