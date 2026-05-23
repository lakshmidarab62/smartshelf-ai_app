import { useEffect, useState } from 'react'
import { Download, X } from 'lucide-react'
import Button from '../ui/Button'

export default function InstallPWA() {
  const [prompt, setPrompt] = useState(null)
  const [dismissed, setDismissed] = useState(
    () => localStorage.getItem('smartshelf_pwa_dismissed') === '1'
  )
  const [isStandalone, setIsStandalone] = useState(false)

  useEffect(() => {
    setIsStandalone(
      window.matchMedia('(display-mode: standalone)').matches ||
        window.navigator.standalone === true
    )

    const handler = (e) => {
      e.preventDefault()
      setPrompt(e)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  if (dismissed || isStandalone || !prompt) return null

  const install = async () => {
    await prompt.prompt()
    setPrompt(null)
  }

  const dismiss = () => {
    localStorage.setItem('smartshelf_pwa_dismissed', '1')
    setDismissed(true)
  }

  return (
    <div className="mb-4 flex flex-col gap-3 rounded-xl border border-purple-500/30 bg-purple-500/10 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-medium text-white">Install SmartShelf on your phone</p>
        <p className="text-sm text-slate-400">
          Add to Home Screen for app-like alerts (10, 3 & 1 days before expiry) even when
          the browser is closed (Android Chrome).
        </p>
      </div>
      <div className="flex shrink-0 gap-2">
        <Button size="sm" icon={Download} onClick={install}>
          Install
        </Button>
        <button
          type="button"
          onClick={dismiss}
          className="rounded-lg p-2 text-slate-400 hover:bg-purple-500/10"
          aria-label="Dismiss"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
