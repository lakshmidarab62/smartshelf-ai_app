import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Sparkles, Brain } from 'lucide-react'
import GlassCard from '../ui/GlassCard'
import Badge from '../ui/Badge'
import { Skeleton } from '../ui/Skeleton'
import { getDashboardInsights } from '../../services/geminiService'

export default function AIRecommendations({ products }) {
  const [insights, setInsights] = useState([])
  const [loading, setLoading] = useState(true)
  const [fromAI, setFromAI] = useState(false)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    getDashboardInsights(products).then((res) => {
      if (!cancelled) {
        setInsights(res.insights || [])
        setFromAI(res.fromAI)
        setLoading(false)
      }
    })
    return () => {
      cancelled = true
    }
  }, [products])

  return (
    <GlassCard>
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="rounded-lg bg-purple-500/20 p-2">
            <Brain className="h-5 w-5 text-purple-400" />
          </div>
          <div>
            <h3 className="font-semibold text-white">Smart Insights</h3>
            <p className="text-xs text-slate-500">AI-powered recommendations</p>
          </div>
        </div>
        {fromAI && (
          <Badge variant="purple">
            <Sparkles className="mr-1 inline h-3 w-3" />
            Gemini
          </Badge>
        )}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : (
        <ul className="space-y-3">
          {insights.map((tip, i) => (
            <motion.li
              key={i}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              className="flex gap-3 rounded-xl bg-purple-500/5 px-3 py-2.5 text-sm text-slate-300 ring-1 ring-purple-500/10"
            >
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-purple-400" />
              {tip}
            </motion.li>
          ))}
        </ul>
      )}
    </GlassCard>
  )
}
