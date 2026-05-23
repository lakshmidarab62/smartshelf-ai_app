import { useId, useRef } from 'react'
import { Calendar } from 'lucide-react'
import { formatDateForInput } from '../../utils/dateFormat'

export default function DateInput({ label, value, onChange, error, className = '' }) {
  const id = useId()
  const inputRef = useRef(null)
  const normalized = formatDateForInput(value)

  const openPicker = () => {
    const el = inputRef.current
    if (el?.showPicker) {
      try {
        el.showPicker()
      } catch {
        el.focus()
      }
    } else {
      el?.focus()
    }
  }

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-300">
          {label}
        </label>
      )}
      <div className="relative">
        <input
          ref={inputRef}
          id={id}
          type="date"
          value={normalized}
          onChange={(e) => onChange(e.target.value)}
          className={`date-input w-full rounded-xl border border-purple-500/20 bg-[#1A1A2E] px-4 py-2.5 pr-12 text-white outline-none transition focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 ${error ? 'border-red-500/50' : ''} ${className}`}
        />
        <button
          type="button"
          onClick={openPicker}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-purple-400 hover:bg-purple-500/20"
          aria-label="Open calendar"
          tabIndex={-1}
        >
          <Calendar className="h-4 w-4" />
        </button>
      </div>
      <p className="mt-1 text-xs text-slate-500">
        Click the field or calendar icon — format: YYYY-MM-DD
      </p>
      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
    </div>
  )
}
