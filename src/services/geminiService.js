import { GoogleGenerativeAI } from '@google/generative-ai'

const apiKey = import.meta.env.VITE_GEMINI_API_KEY

let model = null

function getModel() {
  if (!apiKey) return null
  if (!model) {
    const genAI = new GoogleGenerativeAI(apiKey)
    model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })
  }
  return model
}

const FALLBACK_TIPS = {
  default: [
    'Store in a cool, dry place away from direct sunlight.',
    'Check expiry dates weekly and rotate stock (FIFO).',
    'Keep similar items grouped for easier inventory checks.',
  ],
}

export async function getProductSuggestions(product) {
  const gemini = getModel()
  const { product_name, category, quantity, expiry_date } = product

  if (!gemini) {
    return {
      storageTips: FALLBACK_TIPS.default,
      usageIdeas: [`Use ${product_name} before expiry for best quality.`],
      preventionTips: ['Set a reminder 3 days before expiry.'],
      refillReminder: quantity <= 3 ? `Consider restocking ${product_name} soon.` : null,
      relatedProducts: [`Other ${category} items you might need`],
      fromAI: false,
    }
  }

  const prompt = `You are SmartShelf AI, an inventory assistant. For this product, provide concise practical advice in JSON only (no markdown):
Product: ${product_name}
Category: ${category}
Quantity: ${quantity}
Expiry: ${expiry_date}

Return exactly this JSON shape:
{
  "storageTips": ["tip1", "tip2"],
  "usageIdeas": ["idea1", "idea2"],
  "preventionTips": ["tip1", "tip2"],
  "refillReminder": "string or null if stock is fine",
  "relatedProducts": ["item1", "item2"]
}`

  try {
    const result = await gemini.generateContent(prompt)
    const text = result.response.text()
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0])
      return { ...parsed, fromAI: true }
    }
  } catch (err) {
    console.warn('Gemini API error:', err.message)
  }

  return {
    storageTips: FALLBACK_TIPS.default,
    usageIdeas: [`Use ${product_name} in meals or recipes before it expires.`],
    preventionTips: ['Label with purchase date and use oldest items first.'],
    refillReminder: quantity <= 3 ? `Low stock: reorder ${product_name}.` : null,
    relatedProducts: [`Complementary ${category} products`],
    fromAI: false,
  }
}

export async function getDashboardInsights(products) {
  const gemini = getModel()
  const summary = products.slice(0, 8).map((p) => ({
    name: p.product_name,
    category: p.category,
    qty: p.quantity,
    expiry: p.expiry_date,
  }))

  if (!gemini || products.length === 0) {
    return {
      insights: [
        'Add products to unlock personalized AI insights.',
        'Enable notifications to never miss an expiry.',
        'Sort inventory by expiry to use items in time.',
      ],
      fromAI: false,
    }
  }

  const prompt = `As SmartShelf AI inventory expert, analyze this shelf data and give 4 short actionable insights (one sentence each). Return JSON only: {"insights": ["...", "..."]}
Data: ${JSON.stringify(summary)}`

  try {
    const result = await gemini.generateContent(prompt)
    const text = result.response.text()
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0])
      return { insights: parsed.insights || [], fromAI: true }
    }
  } catch (err) {
    console.warn('Gemini insights error:', err.message)
  }

  return {
    insights: [
      'Review items expiring within 10 days first.',
      'Group products by category for faster restocking.',
      'Keep medicines in original packaging in a dry place.',
    ],
    fromAI: false,
  }
}
