const USERS_KEY = 'smartshelf_demo_users'
const SESSION_KEY = 'smartshelf_demo_session'
const productsKey = (userId) => `smartshelf_demo_products_${userId}`

function loadUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '{}')
  } catch {
    return {}
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

function uid(email) {
  return `demo_${email.trim().toLowerCase().replace(/[^a-z0-9]/g, '_')}`
}

export function getDemoSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function setDemoSession(user) {
  if (user) localStorage.setItem(SESSION_KEY, JSON.stringify(user))
  else localStorage.removeItem(SESSION_KEY)
}

export async function demoSignUp(email, password) {
  await delay()
  const users = loadUsers()
  const id = uid(email)
  if (users[id]) throw new Error('Account already exists. Try signing in.')
  users[id] = { id, email: email.trim(), password }
  saveUsers(users)
  const user = { id, email: email.trim() }
  setDemoSession(user)
  return { user }
}

export async function demoSignIn(email, password) {
  await delay()
  const users = loadUsers()
  const id = uid(email)
  const account = users[id]
  if (!account || account.password !== password) {
    throw new Error('Invalid email or password')
  }
  const user = { id, email: account.email }
  setDemoSession(user)
  return { user }
}

export async function demoSignOut() {
  setDemoSession(null)
}

function delay(ms = 200) {
  return new Promise((r) => setTimeout(r, ms))
}

function loadProducts(userId) {
  try {
    return JSON.parse(localStorage.getItem(productsKey(userId)) || '[]')
  } catch {
    return []
  }
}

function saveProducts(userId, products) {
  localStorage.setItem(productsKey(userId), JSON.stringify(products))
}

export async function demoFetchProducts(userId) {
  await delay()
  return loadProducts(userId).sort(
    (a, b) => new Date(b.created_at) - new Date(a.created_at)
  )
}

export async function demoAddProduct(product) {
  await delay()
  const item = {
    id: crypto.randomUUID(),
    created_at: new Date().toISOString(),
    ...product,
  }
  const list = loadProducts(product.user_id)
  list.unshift(item)
  saveProducts(product.user_id, list)
  return item
}

export async function demoUpdateProduct(id, updates) {
  await delay()
  const userId = updates.user_id
  const list = loadProducts(userId)
  const idx = list.findIndex((p) => p.id === id)
  if (idx === -1) throw new Error('Product not found')
  const updated = { ...list[idx], ...updates, id }
  list[idx] = updated
  saveProducts(userId, list)
  return updated
}

export async function demoDeleteProduct(id, userId) {
  await delay()
  const list = loadProducts(userId).filter((p) => p.id !== id)
  saveProducts(userId, list)
}

export function seedDemoProducts(userId) {
  const existing = loadProducts(userId)
  if (existing.length > 0) return

  const today = new Date()
  const addDays = (n) => {
    const d = new Date(today)
    d.setDate(d.getDate() + n)
    return d.toISOString().split('T')[0]
  }

  const samples = [
    { product_name: 'Milk', category: 'Grocery', quantity: 2, expiry_date: addDays(2) },
    { product_name: 'Paracetamol', category: 'Medicines', quantity: 10, expiry_date: addDays(90) },
    { product_name: 'Bananas', category: 'Grocery', quantity: 5, expiry_date: addDays(5) },
    { product_name: 'Bread', category: 'Grocery', quantity: 1, expiry_date: addDays(1) },
    { product_name: 'Face Cream', category: 'Cosmetics', quantity: 2, expiry_date: addDays(180) },
  ]

  const seeded = samples.map((s) => ({
    id: crypto.randomUUID(),
    user_id: userId,
    created_at: new Date().toISOString(),
    ...s,
  }))
  saveProducts(userId, seeded)
}
