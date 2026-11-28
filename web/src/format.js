const euros = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' })

export function formatMoney(value) {
  return euros.format(Number(value))
}

export function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function formatDate(isoDateTime) {
  return new Date(isoDateTime).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
}

export function formatTime(isoDateTime) {
  return isoDateTime.slice(11, 16)
}

export function formatDateTime(isoDateTime) {
  return `${formatDate(isoDateTime)} · ${formatTime(isoDateTime)}`
}
