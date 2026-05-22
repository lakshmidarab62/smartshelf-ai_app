import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import GlassCard from '../ui/GlassCard'
import { getExpiryStats } from '../../utils/expiry'

export default function ExpiryChart({ products }) {
  const stats = getExpiryStats(products)
  const data = [
    { name: 'Safe', count: stats.safe, fill: '#22c55e' },
    { name: '< 10 days', count: stats.warning, fill: '#f59e0b' },
    { name: '< 3 days', count: stats.danger, fill: '#ef4444' },
    { name: 'Expired', count: stats.expired, fill: '#991b1b' },
  ]

  return (
    <GlassCard>
      <h3 className="mb-4 font-semibold text-white">Expiry Statistics</h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(139,92,246,0.1)" />
          <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} />
          <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} allowDecimals={false} />
          <Tooltip
            contentStyle={{
              background: '#1A1A2E',
              border: '1px solid rgba(139,92,246,0.3)',
              borderRadius: '12px',
              color: '#fff',
            }}
            cursor={{ fill: 'rgba(139,92,246,0.1)' }}
          />
          <Bar dataKey="count" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </GlassCard>
  )
}
