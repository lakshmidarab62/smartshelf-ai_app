import { motion } from 'framer-motion'

const variants = {
  primary: 'gradient-bg text-white shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40',
  secondary:
    'bg-[#1A1A2E] border border-purple-500/30 text-purple-200 hover:border-purple-500/60 hover:bg-purple-500/10',
  ghost: 'text-purple-300 hover:bg-purple-500/10 hover:text-white',
  danger: 'bg-red-500/20 border border-red-500/40 text-red-300 hover:bg-red-500/30',
}

const sizes = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-6 py-3 text-base',
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  loading = false,
  disabled,
  icon: Icon,
  ...props
}) {
  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
      ) : Icon ? (
        <Icon className="h-4 w-4" />
      ) : null}
      {children}
    </motion.button>
  )
}
