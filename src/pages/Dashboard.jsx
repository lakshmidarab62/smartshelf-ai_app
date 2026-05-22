import { motion } from 'framer-motion'
import { Package, AlertTriangle, TrendingDown, Clock } from 'lucide-react'
import { useProducts } from '../hooks/useProducts'
import StatCard from '../components/ui/StatCard'
import { StatCardSkeleton } from '../components/ui/Skeleton'
import AIRecommendations from '../components/dashboard/AIRecommendations'
import RecentProducts from '../components/dashboard/RecentProducts'
import { sortByExpiry } from '../utils/expiry'
import Badge from '../components/ui/Badge'
import GlassCard from '../components/ui/GlassCard'
import { getDaysUntilExpiry, getExpiryLabel, getExpiryStatus, getBadgeVariant } from '../utils/expiry'

export default function Dashboard() {
  const { products, loading, stats, recent } = useProducts()

  const urgent = sortByExpiry(products).filter((p) => {
    const d = getDaysUntilExpiry(p.expiry_date)
    return d < 10
  }).slice(0, 4)

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="text-2xl font-bold text-white lg:text-3xl">Smart Dashboard</h1>
        <p className="text-slate-400">Your intelligent inventory overview</p>
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {loading ? (
          <>
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </>
        ) : (
          <>
            <StatCard
              icon={Package}
              label="Total Products"
              value={stats.total}
              color="purple"
              delay={0}
            />
            <StatCard
              icon={Clock}
              label="Expiring Soon"
              value={stats.expiringSoon}
              sub="Within 10 days"
              color="amber"
              delay={0.05}
            />
            <StatCard
              icon={TrendingDown}
              label="Low Stock"
              value={stats.lowStock}
              sub="3 or fewer items"
              color="red"
              delay={0.1}
            />
            <StatCard
              icon={AlertTriangle}
              label="Expired"
              value={stats.expired}
              color="red"
              delay={0.15}
            />
          </>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <AIRecommendations products={products} />
        <RecentProducts products={recent} />
      </div>

      {urgent.length > 0 && (
        <GlassCard>
          <h3 className="mb-4 font-semibold text-white">⚠ Attention Needed</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {urgent.map((p) => {
              const days = getDaysUntilExpiry(p.expiry_date)
              const status = getExpiryStatus(days)
              const variant = status === 'expired' ? 'expired' : getBadgeVariant(status)
              return (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-xl bg-red-500/5 px-4 py-3 ring-1 ring-red-500/20"
                >
                  <div>
                    <p className="font-medium text-white">{p.product_name}</p>
                    <p className="text-xs text-slate-500">{p.category}</p>
                  </div>
                  <Badge variant={variant}>{getExpiryLabel(days)}</Badge>
                </div>
              )
            })}
          </div>
        </GlassCard>
      )}
    </div>
  )
}
