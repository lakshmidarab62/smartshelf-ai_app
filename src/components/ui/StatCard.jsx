import { motion } from 'framer-motion'
import GlassCard from './GlassCard'

export default function StatCard({ icon: Icon, label, value, sub, color = 'purple', delay = 0 }) {
  const iconBg = {
    purple: 'bg-purple-500/20 text-purple-400',
    red: 'bg-red-500/20 text-red-400',
    amber: 'bg-amber-500/20 text-amber-400',
    green: 'bg-emerald-500/20 text-emerald-400',
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.35 }}
    >
      <GlassCard hover className="h-full">
        <div className={`mb-4 inline-flex rounded-xl p-3 ${iconBg[color]}`}>
          <Icon className="h-6 w-6" />
        </div>
        <p className="text-sm text-slate-400">{label}</p>
        <p className="mt-1 text-3xl font-bold text-white">{value}</p>
        {sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}
      </GlassCard>
    </motion.div>
  )
}
