export default function Select({ label, options, error, className = '', ...props }) {
  return (
    <div className="w-full">
      {label && (
        <label className="mb-1.5 block text-sm font-medium text-slate-300">{label}</label>
      )}
      <select
        className={`w-full rounded-xl border border-purple-500/20 bg-[#0F0F1A]/80 px-4 py-2.5 text-white outline-none transition focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 ${error ? 'border-red-500/50' : ''} ${className}`}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value ?? opt} value={opt.value ?? opt} className="bg-[#1A1A2E]">
            {opt.label ?? opt}
          </option>
        ))}
      </select>
      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
    </div>
  )
}
