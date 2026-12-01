const euros = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' })

export function formatMoney(amount: number) {
  return euros.format(amount)
}

export function formatDate(isoDateTime: string) {
  return new Date(isoDateTime).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
}

export function formatDay(isoDate: string) {
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
  })
}

export function formatPercent(percent: number) {
  return `${percent.toFixed(1)}%`
}

export function formatTime(isoDateTime: string) {
  return isoDateTime.slice(11, 16)
}

export function formatDateTime(isoDateTime: string) {
  return `${formatDate(isoDateTime)}, ${formatTime(isoDateTime)}`
}

export function formatLongDate(date: Date) {
  return date.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function formatTimeRange(startIsoDateTime: string, endIsoDateTime: string) {
  return `${formatTime(startIsoDateTime)}–${formatTime(endIsoDateTime)}`
}

export function formatCardNumber(maskedCardNumber: string) {
  return maskedCardNumber.replaceAll('*', '•')
}

export function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function plural(count: number, noun: string) {
  return `${count} ${noun}${count === 1 ? '' : 's'}`
}

type TheaterFeatures = {
  supports_3d: number
  has_enhanced_sound: number
}

export function theaterFeatures(theater: TheaterFeatures) {
  const features = []
  if (theater.supports_3d) features.push('3D')
  if (theater.has_enhanced_sound) features.push('Enhanced sound')
  return features
}
