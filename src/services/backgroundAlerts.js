import { getNotifiedSet, saveNotifiedSet } from './notificationStorage'

const PERIODIC_TAG = 'check-expiry'

export async function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return null
  try {
    await navigator.serviceWorker.ready
    return await navigator.serviceWorker.ready
  } catch (err) {
    console.warn('Service worker not ready:', err)
    return null
  }
}

export async function syncProductsToBackground(products) {
  if (!('serviceWorker' in navigator)) return

  const reg = await navigator.serviceWorker.ready
  const notified = [...getNotifiedSet()]

  reg.active?.postMessage({
    type: 'SYNC_PRODUCTS',
    products,
    notified,
  })
}

export async function registerPeriodicExpiryCheck() {
  if (!('serviceWorker' in navigator)) return false

  try {
    const reg = await navigator.serviceWorker.ready

    if ('periodicSync' in reg) {
      const perm = await navigator.permissions.query({
        name: 'periodic-background-sync',
      })
      if (perm.state !== 'denied') {
        await reg.periodicSync.register(PERIODIC_TAG, {
          minInterval: 60 * 60 * 1000,
        })
        return true
      }
    }
  } catch (err) {
    console.warn('Periodic sync not available:', err.message)
  }
  return false
}

export function listenForNotifiedSync(callback) {
  if (!('serviceWorker' in navigator)) return () => {}

  const handler = (event) => {
    if (event.data?.type === 'NOTIFIED_SYNC') {
      saveNotifiedSet(new Set(event.data.keys))
      callback?.()
    }
  }
  navigator.serviceWorker.addEventListener('message', handler)
  return () => navigator.serviceWorker.removeEventListener('message', handler)
}

export async function triggerBackgroundCheck() {
  const reg = await navigator.serviceWorker.ready
  reg.active?.postMessage({ type: 'CHECK_EXPIRY' })
}
