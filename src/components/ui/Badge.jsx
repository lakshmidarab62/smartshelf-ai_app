const styles = {
  danger: 'bg-red-500/20 text-red-300 border-red-500/40',
  warning: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  safe: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  expired: 'bg-red-600/30 text-red-200 border-red-600/50',
  purple: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
  neutral: 'bg-slate-500/20 text-slate-300 border-slate-500/40',
}

export default function Badge({ children, variant = 'neutral', className = '' }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles[variant] || styles.neutral} ${className}`}
    >
      {children}
    </span>
  )
}
