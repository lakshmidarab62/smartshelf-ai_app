import { useMemo, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Plus, Filter, Search } from 'lucide-react'
import toast from 'react-hot-toast'
import { useProducts } from '../hooks/useProducts'
import ProductCard from '../components/products/ProductCard'
import ProductForm from '../components/products/ProductForm'
import ProductModal from '../components/products/ProductModal'
import AISuggestionsPanel from '../components/products/AISuggestionsPanel'
import EmptyState from '../components/ui/EmptyState'
import Button from '../components/ui/Button'
import Select from '../components/ui/Select'
import { ProductCardSkeleton } from '../components/ui/Skeleton'
import { CATEGORIES } from '../utils/constants'
import { sortByExpiry } from '../utils/expiry'
import { getProductSuggestions } from '../services/geminiService'
import {
  getProductAlertMessages,
  notifyProductImmediately,
  getNotificationPermission,
} from '../services/notificationService'

export default function Inventory() {
  const { search = '' } = useOutletContext() || {}
  const { products, loading, addProduct, editProduct, removeProduct } = useProducts()
  const [modalOpen, setModalOpen] = useState(false)
  const [aiModalOpen, setAiModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [sortExpiry, setSortExpiry] = useState(true)
  const [localSearch, setLocalSearch] = useState('')
  const [aiProduct, setAiProduct] = useState(null)
  const [aiSuggestions, setAiSuggestions] = useState(null)
  const [aiLoading, setAiLoading] = useState(false)

  const query = search || localSearch

  const filtered = useMemo(() => {
    let list = [...products]
    if (categoryFilter !== 'all') {
      list = list.filter((p) => p.category === categoryFilter)
    }
    if (query.trim()) {
      const q = query.toLowerCase()
      list = list.filter(
        (p) =>
          p.product_name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      )
    }
    if (sortExpiry) list = sortByExpiry(list, true)
    return list
  }, [products, categoryFilter, query, sortExpiry])

  const openAdd = () => {
    setEditing(null)
    setModalOpen(true)
  }

  const openEdit = (product) => {
    setEditing(product)
    setModalOpen(true)
  }

  const handleSubmit = async (form) => {
    setSaving(true)
    try {
      let saved
      if (editing) {
        saved = await editProduct(editing.id, form)
        toast.success('Product updated!')
      } else {
        saved = await addProduct(form)
        toast.success('Product added!')
      }

      const alerts = getProductAlertMessages(saved)
      if (alerts.length > 0) {
        alerts.forEach((msg) => toast(msg, { duration: 5000 }))
      } else {
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        const exp = new Date(saved.expiry_date)
        exp.setHours(0, 0, 0, 0)
        const days = Math.ceil((exp - today) / (1000 * 60 * 60 * 24))
        if (days > 1 && days !== 10 && days !== 3) {
          toast(`Alerts will notify at 10, 3 & 1 day(s) before expiry (currently ${days} days left)`, {
            duration: 5000,
          })
        }
      }

      notifyProductImmediately(saved)
      if (getNotificationPermission() !== 'granted') {
        toast('Enable Alerts + Install app on home screen for background notifications', {
          duration: 6000,
        })
      }
      setModalOpen(false)
      setEditing(null)
    } catch (err) {
      toast.error(err.message || 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.product_name}"?`)) return
    try {
      await removeProduct(product.id)
      toast.success('Product deleted')
    } catch (err) {
      toast.error(err.message || 'Delete failed')
    }
  }

  const handleAISuggest = async (product) => {
    setAiProduct(product)
    setAiSuggestions(null)
    setAiLoading(true)
    setAiModalOpen(true)
    try {
      const tips = await getProductSuggestions(product)
      setAiSuggestions(tips)
    } catch {
      toast.error('Could not load AI suggestions')
    } finally {
      setAiLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <h1 className="text-2xl font-bold text-white lg:text-3xl">Inventory</h1>
          <p className="text-slate-400">Manage products, expiry & stock</p>
        </motion.div>
        <Button icon={Plus} onClick={openAdd}>
          Add Product
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="relative flex-1 sm:hidden">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            placeholder="Search products..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            className="w-full rounded-xl border border-purple-500/20 bg-[#1A1A2E]/80 py-2 pl-10 pr-4 text-sm text-white outline-none focus:border-purple-500/40"
          />
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <Filter className="h-4 w-4" />
          Filters
        </div>
        <Select
          className="w-full sm:w-48"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          options={[
            { value: 'all', label: 'All Categories' },
            ...CATEGORIES.map((c) => ({ value: c, label: c })),
          ]}
        />
        <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-300">
          <input
            type="checkbox"
            checked={sortExpiry}
            onChange={(e) => setSortExpiry(e.target.checked)}
            className="rounded border-purple-500/40 bg-[#0F0F1A] text-purple-500 focus:ring-purple-500/30"
          />
          Sort by expiry (soonest first)
        </label>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title={products.length === 0 ? 'Your shelf is empty' : 'No matches found'}
          description={
            products.length === 0
              ? 'Add medicines, groceries, snacks and more to start tracking.'
              : 'Try a different search or filter.'
          }
          actionLabel={products.length === 0 ? 'Add First Product' : undefined}
          onAction={products.length === 0 ? openAdd : undefined}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((p, i) => (
            <ProductCard
              key={p.id}
              product={p}
              index={i}
              onEdit={openEdit}
              onDelete={handleDelete}
              onAISuggest={handleAISuggest}
            />
          ))}
        </div>
      )}

      <ProductModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false)
          setEditing(null)
        }}
        title={editing ? 'Edit Product' : 'Add Product'}
      >
        <ProductForm
          initial={
            editing
              ? {
                  product_name: editing.product_name,
                  category: editing.category,
                  quantity: editing.quantity,
                  expiry_date: editing.expiry_date,
                }
              : undefined
          }
          onSubmit={handleSubmit}
          onCancel={() => {
            setModalOpen(false)
            setEditing(null)
          }}
          loading={saving}
        />
      </ProductModal>

      <ProductModal
        open={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
        title="AI Suggestions"
      >
        <AISuggestionsPanel
          product={aiProduct}
          suggestions={aiSuggestions}
          loading={aiLoading}
        />
      </ProductModal>
    </div>
  )
}
