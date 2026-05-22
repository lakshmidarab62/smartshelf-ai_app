import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from 'recharts'
import GlassCard from '../ui/GlassCard'
import { CATEGORY_COLORS } from '../../utils/constants'

export default function CategoryChart({ products }) {
  const counts = {}
  products.forEach((p) => {
    counts[p.category] = (counts[p.category] || 0) + 1
  })

  const data = Object.entries(counts).map(([name, value]) => ({
    name,
    value,
    color: CATEGORY_COLORS[name] || '#8B5CF6',
  }))

  if (!data.length) {
    return (
      <GlassCard className="h-80 flex items-center justify-center">
        <p className="text-slate-500">No data to display</p>
      </GlassCard>
    )
  }

  return (
    <GlassCard>
      <h3 className="mb-4 font-semibold text-white">Products by Category</h3>
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={100}
            paddingAngle={3}
            dataKey="value"
          >
            {data.map((entry, i) => (
              <Cell key={i} fill={entry.color} stroke="transparent" />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              background: '#1A1A2E',
              border: '1px solid rgba(139,92,246,0.3)',
              borderRadius: '12px',
              color: '#fff',
            }}
          />
          <Legend wrapperStyle={{ color: '#94a3b8', fontSize: '12px' }} />
        </PieChart>
      </ResponsiveContainer>
    </GlassCard>
  )
}
