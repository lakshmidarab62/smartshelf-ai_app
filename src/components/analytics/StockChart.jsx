import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import GlassCard from '../ui/GlassCard'
import { LOW_STOCK_THRESHOLD } from '../../utils/constants'

export default function StockChart({ products }) {
  const low = products.filter((p) => p.quantity <= LOW_STOCK_THRESHOLD)
  const data = low.slice(0, 8).map((p) => ({
    name: p.product_name.length > 12 ? `${p.product_name.slice(0, 12)}…` : p.product_name,
    quantity: p.quantity,
  }))

  if (!data.length) {
    return (
      <GlassCard className="h-80 flex flex-col items-center justify-center">
        <h3 className="mb-2 font-semibold text-white">Low Stock Overview</h3>
        <p className="text-sm text-emerald-400">All items are well stocked!</p>
      </GlassCard>
    )
  }

  return (
    <GlassCard>
      <h3 className="mb-4 font-semibold text-white">Low Stock Overview</h3>
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id="stockGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.4} />
              <stop offset="100%" stopColor="#8B5CF6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(139,92,246,0.1)" />
          <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} />
          <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} allowDecimals={false} />
          <Tooltip
            contentStyle={{
              background: '#1A1A2E',
              border: '1px solid rgba(139,92,246,0.3)',
              borderRadius: '12px',
              color: '#fff',
            }}
          />
          <Area
            type="monotone"
            dataKey="quantity"
            stroke="#8B5CF6"
            fill="url(#stockGrad)"
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </GlassCard>
  )
}
