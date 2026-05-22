import { Link } from 'react-router-dom'
import { ArrowRight, Package } from 'lucide-react'
import GlassCard from '../ui/GlassCard'
import Badge from '../ui/Badge'
import { getDaysUntilExpiry, getExpiryLabel, getExpiryStatus, getBadgeVariant } from '../../utils/expiry'

export default function RecentProducts({ products }) {
  if (!products.length) {
    return (
      <GlassCard>
        <h3 className="mb-2 font-semibold text-white">Recently Added</h3>
        <p className="text-sm text-slate-500">No products yet. Add your first item!</p>
      </GlassCard>
    )
  }

  return (
    <GlassCard>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-semibold text-white">Recently Added</h3>
        <Link
          to="/inventory"
          className="flex items-center gap-1 text-sm text-purple-400 hover:text-purple-300"
        >
          View all <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      <ul className="space-y-3">
        {products.map((p) => {
          const days = getDaysUntilExpiry(p.expiry_date)
          const status = getExpiryStatus(days)
          const variant = status === 'expired' ? 'expired' : getBadgeVariant(status)
          return (
            <li
              key={p.id}
              className="flex items-center justify-between gap-3 rounded-xl bg-[#0F0F1A]/50 px-3 py-2.5"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="rounded-lg bg-purple-500/20 p-2">
                  <Package className="h-4 w-4 text-purple-400" />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-medium text-white">{p.product_name}</p>
                  <p className="text-xs text-slate-500">{p.category}</p>
                </div>
              </div>
              <Badge variant={variant} className="shrink-0">
                {getExpiryLabel(days)}
              </Badge>
            </li>
          )
        })}
      </ul>
    </GlassCard>
  )
}
