import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import * as productService from '../services/productService'
import { getDaysUntilExpiry, isExpiringSoon } from '../utils/expiry'
import { LOW_STOCK_THRESHOLD, EXPIRY_THRESHOLDS } from '../utils/constants'

export function useProducts() {
  const { user } = useAuth()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    if (!user?.id) {
      setProducts([])
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    try {
      const data = await productService.fetchProducts(user.id)
      setProducts(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [user?.id])

  useEffect(() => {
    load()
  }, [load])

  const addProduct = async (form) => {
    const created = await productService.addProduct({
      ...form,
      user_id: user.id,
    })
    setProducts((prev) => [created, ...prev])
    return created
  }

  const editProduct = async (id, updates) => {
    const updated = await productService.updateProduct(id, updates, user.id)
    setProducts((prev) => prev.map((p) => (p.id === id ? updated : p)))
    return updated
  }

  const removeProduct = async (id) => {
    await productService.deleteProduct(id, user.id)
    setProducts((prev) => prev.filter((p) => p.id !== id))
  }

  const stats = {
    total: products.length,
    expiringSoon: products.filter((p) => {
      const d = getDaysUntilExpiry(p.expiry_date)
      return isExpiringSoon(d, EXPIRY_THRESHOLDS.warning)
    }).length,
    lowStock: products.filter((p) => p.quantity <= LOW_STOCK_THRESHOLD).length,
    expired: products.filter((p) => getDaysUntilExpiry(p.expiry_date) < 0).length,
  }

  const recent = [...products]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 5)

  return {
    products,
    loading,
    error,
    stats,
    recent,
    reload: load,
    addProduct,
    editProduct,
    removeProduct,
  }
}
