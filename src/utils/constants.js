export const CATEGORIES = [
  'Medicines',
  'Grocery',
  'Daily Essentials',
  'Cosmetics',
  'Snacks',
  'Beverages',
]

export const LOW_STOCK_THRESHOLD = 3

export const EXPIRY_THRESHOLDS = {
  danger: 3,
  warning: 10,
}

export const NOTIFICATION_DAYS = [10, 5, 1]

export const NAV_ITEMS = [
  { path: '/dashboard', label: 'Dashboard', icon: 'LayoutDashboard' },
  { path: '/inventory', label: 'Inventory', icon: 'Package' },
  { path: '/analytics', label: 'Analytics', icon: 'BarChart3' },
]

export const CATEGORY_COLORS = {
  Medicines: '#ef4444',
  Grocery: '#22c55e',
  'Daily Essentials': '#3b82f6',
  Cosmetics: '#ec4899',
  Snacks: '#f59e0b',
  Beverages: '#06b6d4',
}
