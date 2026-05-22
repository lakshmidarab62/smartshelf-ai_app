import { useState } from 'react'
import Input from '../ui/Input'
import Select from '../ui/Select'
import Button from '../ui/Button'
import { CATEGORIES } from '../../utils/constants'

const empty = {
  product_name: '',
  category: CATEGORIES[0],
  quantity: 1,
  expiry_date: '',
}

export default function ProductForm({ initial, onSubmit, onCancel, loading }) {
  const [form, setForm] = useState(initial || empty)
  const [errors, setErrors] = useState({})

  const validate = () => {
    const e = {}
    if (!form.product_name.trim()) e.product_name = 'Product name is required'
    if (!form.expiry_date) e.expiry_date = 'Expiry date is required'
    if (form.quantity < 0) e.quantity = 'Quantity must be 0 or more'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = (ev) => {
    ev.preventDefault()
    if (!validate()) return
    onSubmit({
      product_name: form.product_name.trim(),
      category: form.category,
      quantity: Number(form.quantity),
      expiry_date: form.expiry_date,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Product Name"
        placeholder="e.g. Milk, Paracetamol, Bananas"
        value={form.product_name}
        onChange={(e) => setForm({ ...form, product_name: e.target.value })}
        error={errors.product_name}
      />
      <Select
        label="Category"
        value={form.category}
        onChange={(e) => setForm({ ...form, category: e.target.value })}
        options={CATEGORIES.map((c) => ({ value: c, label: c }))}
      />
      <Input
        label="Quantity"
        type="number"
        min="0"
        value={form.quantity}
        onChange={(e) => setForm({ ...form, quantity: e.target.value })}
        error={errors.quantity}
      />
      <Input
        label="Expiry Date"
        type="date"
        value={form.expiry_date}
        onChange={(e) => setForm({ ...form, expiry_date: e.target.value })}
        error={errors.expiry_date}
      />
      <div className="flex gap-3 pt-2">
        <Button type="submit" loading={loading} className="flex-1">
          {initial ? 'Save Changes' : 'Add Product'}
        </Button>
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  )
}
