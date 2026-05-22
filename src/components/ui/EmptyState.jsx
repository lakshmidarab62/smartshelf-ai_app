import { motion } from 'framer-motion'
import { PackageOpen } from 'lucide-react'
import Button from './Button'

export default function EmptyState({
  title = 'Nothing here yet',
  description = 'Add your first product to get started.',
  actionLabel,
  onAction,
  icon: Icon = PackageOpen,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-16 text-center"
    >
      <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-3xl bg-purple-500/10 ring-1 ring-purple-500/20">
        <Icon className="h-12 w-12 text-purple-400" strokeWidth={1.5} />
      </div>
      <h3 className="mb-2 text-xl font-semibold text-white">{title}</h3>
      <p className="mb-6 max-w-sm text-slate-400">{description}</p>
      {actionLabel && onAction && (
        <Button onClick={onAction}>{actionLabel}</Button>
      )}
    </motion.div>
  )
}
