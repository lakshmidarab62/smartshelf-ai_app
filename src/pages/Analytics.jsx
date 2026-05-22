import { motion } from 'framer-motion'
import { BarChart3, Package, AlertCircle } from 'lucide-react'
import { useProducts } from '../hooks/useProducts'
import CategoryChart from '../components/analytics/CategoryChart'
import ExpiryChart from '../components/analytics/ExpiryChart'
import StockChart from '../components/analytics/StockChart'
import GlassCard from '../components/ui/GlassCard'
import { getExpiryStats } from '../utils/expiry'
import { LOW_STOCK_THRESHOLD } from '../utils/constants'

export default function Analytics() {
  const { products, stats } = useProducts()
  const expiryStats = getExpiryStats(products)

  const insights = [
    {
      label: 'Most common category',
      value:
        Object.entries(
          products.reduce((acc, p) => {
            acc[p.category] = (acc[p.category] || 0) + 1
            return acc
          }, {})
        ).sort((a, b) => b[1] - a[1])[0]?.[0] || '—',
    },
    {
      label: 'Items needing attention',
      value: stats.expiringSoon + stats.expired,
    },
    {
      label: 'Average quantity',
      value: products.length
        ? (products.reduce((s, p) => s + p.quantity, 0) / products.length).toFixed(1)
        : '0',
    },
  ]

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="text-2xl font-bold text-white lg:text-3xl">Analytics</h1>
        <p className="text-slate-400">Visual insights into your inventory health</p>
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-3">
        {insights.map((item, i) => (
          <GlassCard key={i}>
            <p className="text-sm text-slate-500">{item.label}</p>
            <p className="mt-1 text-2xl font-bold text-white">{item.value}</p>
          </GlassCard>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <CategoryChart products={products} />
        <ExpiryChart products={products} />
      </div>

      <StockChart products={products} />

      <GlassCard>
        <div className="mb-4 flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-purple-400" />
          <h3 className="font-semibold text-white">Product Insights Summary</h3>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl bg-emerald-500/10 p-4 ring-1 ring-emerald-500/20">
            <Package className="mb-2 h-5 w-5 text-emerald-400" />
            <p className="text-2xl font-bold text-white">{expiryStats.safe}</p>
            <p className="text-sm text-slate-400">Safe products</p>
          </div>
          <div className="rounded-xl bg-amber-500/10 p-4 ring-1 ring-amber-500/20">
            <AlertCircle className="mb-2 h-5 w-5 text-amber-400" />
            <p className="text-2xl font-bold text-white">{expiryStats.warning}</p>
            <p className="text-sm text-slate-400">Expiring (&lt;10 days)</p>
          </div>
          <div className="rounded-xl bg-red-500/10 p-4 ring-1 ring-red-500/20">
            <AlertCircle className="mb-2 h-5 w-5 text-red-400" />
            <p className="text-2xl font-bold text-white">{expiryStats.danger}</p>
            <p className="text-sm text-slate-400">Critical (&lt;3 days)</p>
          </div>
          <div className="rounded-xl bg-purple-500/10 p-4 ring-1 ring-purple-500/20">
            <p className="text-2xl font-bold text-white">
              {products.filter((p) => p.quantity <= LOW_STOCK_THRESHOLD).length}
            </p>
            <p className="text-sm text-slate-400">Low stock items</p>
          </div>
        </div>
      </GlassCard>
    </div>
  )
}
