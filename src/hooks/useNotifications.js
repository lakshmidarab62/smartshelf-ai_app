import { useCallback, useEffect, useState } from 'react'
import {
  requestNotificationPermission,
  processProductNotifications,
  getNotificationPermission,
  syncAlertsWithProducts,
  setupBackgroundAlerts,
} from '../services/notificationService'
import { listenForNotifiedSync } from '../services/backgroundAlerts'

export function useNotifications(products) {
  const [permission, setPermission] = useState(getNotificationPermission())
  const [backgroundReady, setBackgroundReady] = useState(false)

  const runChecks = useCallback(() => {
    if (products.length > 0 && permission === 'granted') {
      processProductNotifications(products)
    }
  }, [products, permission])

  const enable = async () => {
    const result = await requestNotificationPermission()
    setPermission(result)
    if (result === 'granted') {
      const { periodic } = await setupBackgroundAlerts()
      setBackgroundReady(true)
      if (products.length > 0) {
        processProductNotifications(products)
      }
      return { result, periodic }
    }
    return { result, periodic: false }
  }

  useEffect(() => {
    if (permission === 'granted') {
      setupBackgroundAlerts().then(() => setBackgroundReady(true))
    }
  }, [permission])

  useEffect(() => {
    runChecks()
    syncAlertsWithProducts(products)
  }, [runChecks, products])

  useEffect(() => {
    return listenForNotifiedSync(() => {})
  }, [])

  return { permission, enable, runChecks, backgroundReady }
}
