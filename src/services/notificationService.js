import { getDaysUntilExpiry, getExpiryLabel } from '../utils/expiry'
import { LOW_STOCK_THRESHOLD, NOTIFICATION_DAYS } from '../utils/constants'
import {
  registerServiceWorker,
  syncProductsToBackground,
  registerPeriodicExpiryCheck,
  triggerBackgroundCheck,
} from './backgroundAlerts'
import { getNotifiedSet, saveNotifiedSet } from './notificationStorage'

export { getNotifiedSet, saveNotifiedSet }

function notificationKey(productId, type, day) {
  return `${productId}-${type}-${day}`
}

export function isNotificationSupported() {
  return typeof Notification !== 'undefined'
}

export function getNotificationPermission() {
  if (!isNotificationSupported()) return 'unsupported'
  return Notification.permission
}

async function showViaServiceWorker(title, body, tag) {
  if (!('serviceWorker' in navigator) || Notification.permission !== 'granted') {
    return false
  }
  try {
    const reg = await navigator.serviceWorker.ready
    await reg.showNotification(title, {
      body,
      icon: '/favicon.svg',
      badge: '/favicon.svg',
      tag: tag || title,
    })
    return true
  } catch {
    return false
  }
}

export function showNotification(title, body, tag) {
  if (!isNotificationSupported() || Notification.permission !== 'granted') return false

  showViaServiceWorker(title, body, tag).then((ok) => {
    if (!ok) {
      try {
        new Notification(title, { body, icon: '/favicon.svg', tag: tag || title })
      } catch (err) {
        console.warn('Notification failed:', err)
      }
    }
  })
  return true
}

export function shouldNotifyExpiry(days) {
  return NOTIFICATION_DAYS.includes(days)
}

/** In-app toasts — only on 10, 3, 1 day expiry (+ low stock / expired) */
export function getProductAlertMessages(product) {
  const messages = []
  const days = getDaysUntilExpiry(product.expiry_date)
  const name = product.product_name

  if (shouldNotifyExpiry(days)) {
    messages.push(`⚠ ${name} ${getExpiryLabel(days).toLowerCase()}`)
  } else if (days < 0) {
    messages.push(`⚠ ${name} has expired`)
  }

  if (product.quantity <= LOW_STOCK_THRESHOLD) {
    messages.push(`⚠ ${name} stock is low (${product.quantity} left)`)
  }

  return messages
}

export function notifyProductImmediately(product) {
  const days = getDaysUntilExpiry(product.expiry_date)
  const name = product.product_name
  let sent = 0

  if (shouldNotifyExpiry(days)) {
    if (
      showNotification(
        '⚠ Expiry Alert',
        `${name} ${getExpiryLabel(days).toLowerCase()}`,
        `now-expiry-${product.id}-${days}`
      )
    ) {
      sent++
    }
  }

  if (product.quantity <= LOW_STOCK_THRESHOLD) {
    if (
      showNotification(
        '⚠ Low Stock',
        `${name} stock is low (${product.quantity} left)`,
        `now-lowstock-${product.id}`
      )
    ) {
      sent++
    }
  }

  return { messages: getProductAlertMessages(product), sent }
}

export function processProductNotifications(products) {
  if (Notification.permission !== 'granted') return 0

  const notified = getNotifiedSet()
  let count = 0

  products.forEach((product) => {
    const days = getDaysUntilExpiry(product.expiry_date)
    const name = product.product_name

    if (shouldNotifyExpiry(days)) {
      const key = notificationKey(product.id, 'expiry', days)
      if (!notified.has(key)) {
        showNotification(
          '⚠ Expiry Alert',
          `${name} ${getExpiryLabel(days).toLowerCase()}`,
          key
        )
        notified.add(key)
        count++
      }
    }

    if (days < 0) {
      const key = notificationKey(product.id, 'expired', 0)
      if (!notified.has(key)) {
        showNotification('⚠ Expired', `${name} has expired`, key)
        notified.add(key)
        count++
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
        count++
      }
    }
  })

  saveNotifiedSet(notified)
  syncProductsToBackground(products)
  triggerBackgroundCheck()
  return count
}

export async function requestNotificationPermission() {
  if (!isNotificationSupported()) return 'unsupported'
  if (Notification.permission === 'granted') {
    await setupBackgroundAlerts()
    return 'granted'
  }
  if (Notification.permission === 'denied') return 'denied'

  const result = await Notification.requestPermission()
  if (result === 'granted') {
    await setupBackgroundAlerts()
  }
  return result
}

export async function setupBackgroundAlerts() {
  await registerServiceWorker()
  const periodic = await registerPeriodicExpiryCheck()
  return { periodic }
}

export function syncAlertsWithProducts(products) {
  if (Notification.permission === 'granted' && products.length > 0) {
    syncProductsToBackground(products)
    triggerBackgroundCheck()
  }
}
