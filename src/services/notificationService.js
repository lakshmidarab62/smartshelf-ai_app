import { getDaysUntilExpiry, getExpiryLabel } from '../utils/expiry'
import { LOW_STOCK_THRESHOLD, NOTIFICATION_DAYS } from '../utils/constants'

const STORAGE_KEY = 'smartshelf_notified'

function getNotifiedSet() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return new Set(raw ? JSON.parse(raw) : [])
  } catch {
    return new Set()
  }
}

function saveNotifiedSet(set) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...set]))
}

function notificationKey(productId, type, day) {
  return `${productId}-${type}-${day}`
}

export async function requestNotificationPermission() {
  if (!('Notification' in window)) return 'unsupported'
  if (Notification.permission === 'granted') return 'granted'
  if (Notification.permission === 'denied') return 'denied'
  const result = await Notification.requestPermission()
  return result
}

export function showNotification(title, body, tag) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return

  try {
    new Notification(title, {
      body,
      icon: '/favicon.svg',
      tag: tag || title,
      badge: '/favicon.svg',
    })
  } catch (err) {
    console.warn('Notification failed:', err)
  }
}

export function processProductNotifications(products) {
  if (Notification.permission !== 'granted') return

  const notified = getNotifiedSet()

  products.forEach((product) => {
    const days = getDaysUntilExpiry(product.expiry_date)
    const name = product.product_name

    NOTIFICATION_DAYS.forEach((threshold) => {
      if (days === threshold) {
        const key = notificationKey(product.id, 'expiry', threshold)
        if (!notified.has(key)) {
          showNotification(
            '⚠ Expiry Alert',
            `${name} ${getExpiryLabel(days).toLowerCase()}`,
            key
          )
          notified.add(key)
        }
      }
    })

    if (days < 0) {
      const key = notificationKey(product.id, 'expired', 0)
      if (!notified.has(key)) {
        showNotification('⚠ Expired', `${name} has expired`, key)
        notified.add(key)
      }
    }

    if (product.quantity <= LOW_STOCK_THRESHOLD) {
      const key = notificationKey(product.id, 'lowstock', product.quantity)
      if (!notified.has(key)) {
        showNotification(
          '⚠ Low Stock',
          `${name} stock is low (${product.quantity} left)`,
          key
        )
        notified.add(key)
      }
    }
  })

  saveNotifiedSet(notified)
}
