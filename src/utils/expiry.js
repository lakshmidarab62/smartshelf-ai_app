import { EXPIRY_THRESHOLDS } from './constants'

export function getDaysUntilExpiry(expiryDate) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const expiry = new Date(expiryDate)
  expiry.setHours(0, 0, 0, 0)
  const diff = expiry.getTime() - today.getTime()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

export function getExpiryStatus(days) {
  if (days < 0) return 'expired'
  if (days < EXPIRY_THRESHOLDS.danger) return 'danger'
  if (days < EXPIRY_THRESHOLDS.warning) return 'warning'
  return 'safe'
}

export function getExpiryLabel(days) {
  if (days < 0) {
    const abs = Math.abs(days)
    return abs === 1 ? 'Expired yesterday' : `Expired ${abs} days ago`
  }
  if (days === 0) return 'Expires today'
  if (days === 1) return 'Expires tomorrow'
  return `Expires in ${days} days`
}

export function getBadgeVariant(status) {
  switch (status) {
    case 'expired':
    case 'danger':
      return 'danger'
    case 'warning':
      return 'warning'
    default:
      return 'safe'
  }
}

export function isExpiringSoon(days, within = EXPIRY_THRESHOLDS.warning) {
  return days >= 0 && days < within
}

export function sortByExpiry(products, ascending = true) {
  return [...products].sort((a, b) => {
    const daysA = getDaysUntilExpiry(a.expiry_date)
    const daysB = getDaysUntilExpiry(b.expiry_date)
    return ascending ? daysA - daysB : daysB - daysA
  })
}

export function getExpiryStats(products) {
  let expired = 0
  let danger = 0
  let warning = 0
  let safe = 0

  products.forEach((p) => {
    const days = getDaysUntilExpiry(p.expiry_date)
    const status = getExpiryStatus(days)
    if (status === 'expired') expired++
    else if (status === 'danger') danger++
    else if (status === 'warning') warning++
    else safe++
  })

  return { expired, danger, warning, safe, total: products.length }
}
