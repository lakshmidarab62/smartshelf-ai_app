import { motion } from 'framer-motion'
import { Sparkles, Lightbulb, Box, ShoppingCart } from 'lucide-react'
import GlassCard from '../ui/GlassCard'
import Badge from '../ui/Badge'
import { Skeleton } from '../ui/Skeleton'

function TipList({ icon: Icon, title, items, color }) {
  if (!items?.length) return null
  return (
    <div>
      <div className={`mb-2 flex items-center gap-2 text-sm font-semibold ${color}`}>
        <Icon className="h-4 w-4" />
        {title}
      </div>
      <ul className="space-y-1.5">
        {items.map((tip, i) => (
          <li key={i} className="flex gap-2 text-sm text-slate-300">
            <span className="text-purple-500">•</span>
            {tip}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function AISuggestionsPanel({ product, suggestions, loading }) {
  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-20 w-full" />
      </div>
    )
  }

  if (!suggestions) return null

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
      <div className="flex items-center gap-2">
        <Sparkles className="h-5 w-5 text-purple-400" />
        <h3 className="font-semibold text-white">AI Tips for {product?.product_name}</h3>
        {suggestions.fromAI ? (
          <Badge variant="purple">Gemini AI</Badge>
        ) : (
          <Badge variant="neutral">Smart tips</Badge>
        )}
      </div>

      <GlassCard className="space-y-5 !p-4">
        <TipList
          icon={Box}
          title="Storage Tips"
          items={suggestions.storageTips}
          color="text-cyan-400"
        />
        <TipList
          icon={Lightbulb}
          title="Usage Ideas"
          items={suggestions.usageIdeas}
          color="text-amber-400"
        />
        <TipList
          icon={Sparkles}
          title="Expiry Prevention"
          items={suggestions.preventionTips}
          color="text-emerald-400"
        />
        {suggestions.refillReminder && (
          <p className="rounded-xl bg-amber-500/10 px-3 py-2 text-sm text-amber-300">
            🔔 {suggestions.refillReminder}
          </p>
        )}
        {suggestions.relatedProducts?.length > 0 && (
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-purple-400">
              <ShoppingCart className="h-4 w-4" />
              Related Products
            </div>
            <div className="flex flex-wrap gap-2">
              {suggestions.relatedProducts.map((item, i) => (
                <Badge key={i} variant="purple">
                  {item}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </GlassCard>
    </motion.div>
  )
}
