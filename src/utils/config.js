export const isSupabaseConfigured = () => {
  const url = import.meta.env.VITE_SUPABASE_URL
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY
  return Boolean(
    url &&
      key &&
      !url.includes('placeholder') &&
      url.startsWith('https://') &&
      key !== 'placeholder-key'
  )
}

export const isDemoMode = () => !isSupabaseConfigured()
