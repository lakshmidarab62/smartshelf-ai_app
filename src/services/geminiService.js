import { GoogleGenerativeAI } from '@google/generative-ai'
import { getDaysUntilExpiry } from '../utils/expiry'
import { getLocalProductSuggestions } from '../utils/productTips'

const apiKey = import.meta.env.VITE_GEMINI_API_KEY

let model = null

function getModel() {
  if (!apiKey || apiKey.length < 10) return null
  if (!model) {
    const genAI = new GoogleGenerativeAI(apiKey)
    model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      generationConfig: {
        temperature: 0.9,
        topP: 0.95,
      },
    })
  }
  return model
}

function parseJsonResponse(text) {
  const jsonMatch = text.match(/\{[\s\S]*\}/)
  if (!jsonMatch) return null
  try {
    return JSON.parse(jsonMatch[0])
  } catch {
    return null
  }
}

function validateSuggestions(parsed, product) {
  if (!parsed?.storageTips?.length || !parsed?.usageIdeas?.length) return false
  const blob = JSON.stringify(parsed).toLowerCase()
  const name = product.product_name.toLowerCase()
  const nonFood =
    product.category === 'Cosmetics' ||
    product.category === 'Medicines' ||
    /facewash|face wash|shampoo|moisturizer|lipstick|lotion|serum|tablet|syrup|medicine|cream/.test(
      name
    )

  if (nonFood && /meal|recipe|cook|smoothie|breakfast|eat |ingredient in/.test(blob)) {
    return false
  }
  return true
}

function buildPrompt(product) {
  const { product_name, category, quantity, expiry_date } = product
  const days = getDaysUntilExpiry(expiry_date)

  return `You are SmartShelf AI, a home inventory expert. Give UNIQUE advice for THIS product only.

PRODUCT (must tailor every tip to this):
- Name: "${product_name}"
- Category: ${category}
- Quantity in stock: ${quantity}
- Expiry date: ${expiry_date} (${days} days from today)

STRICT RULES:
1. storageTips: 3 tips specific to "${product_name}" and ${category} (e.g. milk → refrigerate; facewash → sealed bathroom cabinet; rice → airtight pantry).
2. usageIdeas: 2–3 realistic uses for THIS product only.
   - NEVER suggest meals, recipes, cooking, or eating for: cosmetics, facewash, shampoo, skincare, medicines, tablets, syrup.
   - Food/recipe ideas ONLY for Grocery, Snacks, Beverages.
3. preventionTips: 2 tips to reduce waste for this exact product.
4. refillReminder: string if low stock (qty ≤ 3) or urgent expiry (≤3 days), else null.
5. relatedProducts: 3–4 real complementary items (not generic "other category items").

Respond with ONLY valid JSON, no markdown:
{
  "storageTips": ["...", "...", "..."],
  "usageIdeas": ["...", "..."],
  "preventionTips": ["...", "..."],
  "refillReminder": null,
  "relatedProducts": ["...", "..."]
}`
}

export async function getProductSuggestions(product) {
  const local = getLocalProductSuggestions(product)
  const gemini = getModel()

  if (!gemini) {
    return local
  }

  try {
    const result = await gemini.generateContent(buildPrompt(product))
    const text = result.response.text()
    const parsed = parseJsonResponse(text)

    if (parsed && validateSuggestions(parsed, product)) {
      return {
        storageTips: parsed.storageTips?.slice(0, 4) || local.storageTips,
        usageIdeas: parsed.usageIdeas?.slice(0, 4) || local.usageIdeas,
        preventionTips: parsed.preventionTips?.slice(0, 3) || local.preventionTips,
        refillReminder: parsed.refillReminder ?? local.refillReminder,
        relatedProducts: parsed.relatedProducts?.slice(0, 5) || local.relatedProducts,
        fromAI: true,
      }
    }
  } catch (err) {
    console.warn('Gemini API error:', err.message)
  }

  return local
}

export async function getDashboardInsights(products) {
  const gemini = getModel()
  const summary = products.slice(0, 8).map((p) => ({
    name: p.product_name,
    category: p.category,
    qty: p.quantity,
    expiry: p.expiry_date,
    daysLeft: getDaysUntilExpiry(p.expiry_date),
  }))

  if (!gemini || products.length === 0) {
    return {
      insights: products.length
        ? summary.slice(0, 4).map((p) => {
            if (p.daysLeft < 0) return `${p.name} has expired — remove or replace it.`
            if (p.daysLeft <= 3) return `Use ${p.name} first — expires in ${p.daysLeft} day(s).`
            if (p.qty <= 3) return `Restock ${p.name} soon (${p.qty} left).`
            return `Track ${p.name} (${p.category}) before ${p.expiry}.`
          })
        : [
            'Add products to unlock personalized AI insights.',
            'Enable notifications for 10, 3 & 1 day expiry alerts.',
            'Sort inventory by expiry to use items in time.',
          ],
      fromAI: false,
    }
  }

  const prompt = `Analyze this home inventory. Give 4 unique one-sentence insights referencing specific product names. JSON only: {"insights":["..."]}
Data: ${JSON.stringify(summary)}`

  try {
    const result = await gemini.generateContent(prompt)
    const parsed = parseJsonResponse(result.response.text())
    if (parsed?.insights?.length) {
      return { insights: parsed.insights.slice(0, 5), fromAI: true }
    }
  } catch (err) {
    console.warn('Gemini insights error:', err.message)
  }

  return {
    insights: summary.slice(0, 4).map((p) => `Prioritize ${p.name} — ${p.daysLeft} days until expiry.`),
    fromAI: false,
  }
}
