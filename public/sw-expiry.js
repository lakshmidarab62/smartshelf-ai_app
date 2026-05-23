/* SmartShelf AI — background expiry checks (runs in service worker) */
const NOTIFICATION_DAYS = [10, 3, 1]
const LOW_STOCK_THRESHOLD = 3
const DATA_CACHE = 'smartshelf-data-v1'

function getDaysUntilExpiry(expiryDate) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const expiry = new Date(expiryDate)
  expiry.setHours(0, 0, 0, 0)
  return Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
}

function getExpiryLabel(days) {
  if (days < 0) return 'has expired'
  if (days === 0) return 'expires today'
  if (days === 1) return 'expires tomorrow'
  return `expires in ${days} days`
}

async function readCache(key, fallback) {
  try {
    const cache = await caches.open(DATA_CACHE)
    const res = await cache.match(key)
    if (!res) return fallback
    return await res.json()
  } catch {
    return fallback
  }
}

async function writeCache(key, data) {
  const cache = await caches.open(DATA_CACHE)
  await cache.put(key, new Response(JSON.stringify(data)))
}

async function checkAndNotify() {
  const products = await readCache('/products', [])
  const notifiedList = await readCache('/notified', [])
  const notified = new Set(notifiedList)
  let changed = false

  for (const product of products) {
    const days = getDaysUntilExpiry(product.expiry_date)
    const name = product.product_name

    if (NOTIFICATION_DAYS.includes(days)) {
      const key = `${product.id}-expiry-${days}`
      if (!notified.has(key)) {
        await self.registration.showNotification('⚠ Expiry Alert', {
          body: `${name} ${getExpiryLabel(days)}`,
          icon: '/favicon.svg',
          badge: '/favicon.svg',
          tag: key,
        })
        notified.add(key)
        changed = true
      }
    }

    if (days < 0) {
      const key = `${product.id}-expired`
      if (!notified.has(key)) {
        await self.registration.showNotification('⚠ Expired', {
          body: `${name} has expired`,
          icon: '/favicon.svg',
          tag: key,
        })
        notified.add(key)
        changed = true
      }
    }

    if (product.quantity <= LOW_STOCK_THRESHOLD) {
      const key = `${product.id}-lowstock-${product.quantity}`
      if (!notified.has(key)) {
        await self.registration.showNotification('⚠ Low Stock', {
          body: `${name} stock is low (${product.quantity} left)`,
          icon: '/favicon.svg',
          tag: key,
        })
        notified.add(key)
        changed = true
      }
    }
  }

  if (changed) {
    await writeCache('/notified', [...notified])
  }

  const clients = await self.clients.matchAll({ type: 'window' })
  clients.forEach((client) => {
    client.postMessage({ type: 'NOTIFIED_SYNC', keys: [...notified] })
  })
}

self.addEventListener('message', (event) => {
  const { type, products, notified } = event.data || {}
  if (type === 'SYNC_PRODUCTS') {
    event.waitUntil(
      Promise.all([
        writeCache('/products', products || []),
        notified ? writeCache('/notified', notified) : Promise.resolve(),
      ]).then(() => checkAndNotify())
    )
  }
  if (type === 'CHECK_EXPIRY') {
    event.waitUntil(checkAndNotify())
  }
})

self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'check-expiry') {
    event.waitUntil(checkAndNotify())
  }
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      if (list.length > 0) return list[0].focus()
      return self.clients.openWindow('/')
    })
  )
})
