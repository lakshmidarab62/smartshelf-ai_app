import { useState, useEffect } from 'react'
import Input from '../ui/Input'
import Select from '../ui/Select'
import Button from '../ui/Button'
import DateInput from '../ui/DateInput'
import { CATEGORIES } from '../../utils/constants'
import { formatDateForInput, isValidDateInput } from '../../utils/dateFormat'

const empty = {
  product_name: '',
  category: CATEGORIES[0],
  quantity: 1,
  expiry_date: '',
}

function toFormState(initial) {
  if (!initial) return { ...empty }
  return {
    product_name: initial.product_name || '',
    category: initial.category || CATEGORIES[0],
    quantity: initial.quantity ?? 1,
    expiry_date: formatDateForInput(initial.expiry_date),
  }
}

export default function ProductForm({ initial, onSubmit, onCancel, loading }) {
  const [form, setForm] = useState(() => toFormState(initial))
  const [errors, setErrors] = useState({})

  useEffect(() => {
    setForm(toFormState(initial))
    setErrors({})
  }, [initial])

  const validate = () => {
    const e = {}
    if (!form.product_name.trim()) e.product_name = 'Product name is required'
    if (!form.expiry_date) e.expiry_date = 'Expiry date is required'
    else if (!isValidDateInput(form.expiry_date)) e.expiry_date = 'Use a valid date (YYYY-MM-DD)'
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
      <DateInput
        label="Expiry Date"
        value={form.expiry_date}
        onChange={(expiry_date) => setForm({ ...form, expiry_date })}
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
