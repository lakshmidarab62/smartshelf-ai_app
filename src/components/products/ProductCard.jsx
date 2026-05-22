import { motion } from 'framer-motion'
import { Calendar, Edit2, Package, Trash2 } from 'lucide-react'
import GlassCard from '../ui/GlassCard'
import Badge from '../ui/Badge'
import Button from '../ui/Button'
import {
  getDaysUntilExpiry,
  getExpiryLabel,
  getExpiryStatus,
  getBadgeVariant,
} from '../../utils/expiry'
import { LOW_STOCK_THRESHOLD } from '../../utils/constants'

export default function ProductCard({ product, onEdit, onDelete, onAISuggest, index = 0 }) {
  const days = getDaysUntilExpiry(product.expiry_date)
  const status = getExpiryStatus(days)
  const variant = status === 'expired' ? 'expired' : getBadgeVariant(status)

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <GlassCard hover className="h-full">
        <div className="mb-3 flex items-start justify-between gap-2">
          <div>
            <h3 className="font-semibold text-white">{product.product_name}</h3>
            <Badge variant="purple" className="mt-1">
              {product.category}
            </Badge>
          </div>
          <Badge variant={variant}>{getExpiryLabel(days)}</Badge>
        </div>

        <div className="mb-4 space-y-2 text-sm text-slate-400">
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 text-purple-400" />
            <span>
              Qty: <span className="text-white">{product.quantity}</span>
              {product.quantity <= LOW_STOCK_THRESHOLD && (
                <span className="ml-2 text-amber-400">Low stock</span>
              )}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-purple-400" />
            <span>{new Date(product.expiry_date).toLocaleDateString()}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {onAISuggest && (
            <Button variant="secondary" size="sm" onClick={() => onAISuggest(product)}>
              AI Tips
            </Button>
          )}
          <Button variant="ghost" size="sm" icon={Edit2} onClick={() => onEdit(product)}>
            Edit
          </Button>
          <Button variant="danger" size="sm" icon={Trash2} onClick={() => onDelete(product)}>
            Delete
          </Button>
        </div>
      </GlassCard>
    </motion.div>
  )
}
