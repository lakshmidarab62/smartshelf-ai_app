import { supabase } from '../supabase/client'
import { isDemoMode } from '../utils/config'
import {
  demoFetchProducts,
  demoAddProduct,
  demoUpdateProduct,
  demoDeleteProduct,
} from './demoService'

export async function fetchProducts(userId) {
  if (isDemoMode()) return demoFetchProducts(userId)

  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data || []
}

export async function addProduct(product) {
  if (isDemoMode()) return demoAddProduct(product)

  const { data, error } = await supabase
    .from('products')
    .insert([product])
    .select()
    .single()

  if (error) throw error
  return data
}

export async function updateProduct(id, updates, userId) {
  if (isDemoMode()) return demoUpdateProduct(id, { ...updates, user_id: userId })

  const { data, error } = await supabase
    .from('products')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function deleteProduct(id, userId) {
  if (isDemoMode()) return demoDeleteProduct(id, userId)

  const { error } = await supabase.from('products').delete().eq('id', id)
  if (error) throw error
}
