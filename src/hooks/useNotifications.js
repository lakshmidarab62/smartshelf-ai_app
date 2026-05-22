import { useEffect, useState } from 'react'
import {
  requestNotificationPermission,
  processProductNotifications,
} from '../services/notificationService'

export function useNotifications(products) {
  const [permission, setPermission] = useState(
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  )

  const enable = async () => {
    const result = await requestNotificationPermission()
    setPermission(result)
    return result
  }

  useEffect(() => {
    if (products.length > 0 && permission === 'granted') {
      processProductNotifications(products)
    }
  }, [products, permission])

  return { permission, enable }
}
