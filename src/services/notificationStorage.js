const STORAGE_KEY = 'smartshelf_notified'

export function getNotifiedSet() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return new Set(raw ? JSON.parse(raw) : [])
  } catch {
    return new Set()
  }
}

export function saveNotifiedSet(set) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...set]))
}
