import { Info } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export default function DemoBanner() {
  const { isDemoMode } = useAuth()
  if (!isDemoMode) return null

  return (
    <div className="mb-4 flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
      <Info className="mt-0.5 h-4 w-4 shrink-0" />
      <p>
        <strong>Demo mode</strong> — Supabase is not configured. Data is saved in your browser.
        Add <code className="text-amber-100">.env</code> keys to use real cloud auth & database.
      </p>
    </div>
  )
}
