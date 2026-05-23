import { getDaysUntilExpiry } from './expiry'
import { LOW_STOCK_THRESHOLD } from './constants'

/** Product-name keyword overrides (checked first) */
const KEYWORD_TIPS = [
  {
    match: (n) => /\bmilk\b/.test(n),
    tips: {
      storageTips: [
        'Keep milk refrigerated at 2–4°C, never on the door shelf.',
        'Store upright and away from strong-smelling foods.',
        'Check seal integrity before each use.',
      ],
      usageIdeas: [
        'Use for tea, coffee, cereals, or smoothies before expiry.',
        'Make paneer, curd, or milkshake if quantity is high.',
        'Freeze small portions if expiry is within 2 days (for cooking only).',
      ],
      preventionTips: [
        'Buy smaller packs if you finish milk slowly.',
        'Boil only what you need; do not re-refrigerate leftover boiled milk long-term.',
      ],
      relatedProducts: ['Bread', 'Cornflakes', 'Tea', 'Sugar'],
    },
  },
  {
    match: (n) => /facewash|face wash|cleanser/.test(n),
    tips: {
      storageTips: [
        'Keep tube/pump sealed and store in a dry bathroom cabinet.',
        'Avoid direct sunlight — heat breaks active ingredients.',
        'Wipe the cap clean to prevent bacterial growth.',
      ],
      usageIdeas: [
        'Use twice daily (AM/PM) with lukewarm water — pea-sized amount.',
        'Pair with moisturizer; patch-test if skin feels irritated.',
        'Do not mix with harsh scrubs on the same day.',
      ],
      preventionTips: [
        'Note opening date on the tube; replace after PAO period on pack.',
        'Keep away from children — not for ingestion.',
      ],
      relatedProducts: ['Moisturizer', 'Sunscreen', 'Face towel', 'Toner'],
    },
  },
  {
    match: (n) => /paracetamol|acetaminophen|dolo|calpol/.test(n),
    tips: {
      storageTips: [
        'Store in original blister pack in a cool, dry place.',
        'Keep away from humidity and bathroom steam.',
        'Do not transfer to unlabeled containers.',
      ],
      usageIdeas: [
        'Use only as directed on packaging for fever or mild pain.',
        'Check adult/child dosage before giving to family members.',
        'Avoid alcohol while taking paracetamol.',
      ],
      preventionTips: [
        'Track strip count; discard if tablets look discolored.',
        'Keep out of reach of children.',
      ],
      relatedProducts: ['Electrolyte sachets', 'Thermometer', 'First aid kit'],
    },
  },
  {
    match: (n) => /\bbread\b/.test(n),
    tips: {
      storageTips: [
        'Keep in a bread box or sealed bag at room temperature.',
        'Refrigerate in humid climates to delay mold.',
        'Freeze slices if not finishing within 2 days.',
      ],
      usageIdeas: ['Toast for breakfast', 'Sandwiches', 'Bread pudding before expiry'],
      preventionTips: ['Check for mold spots daily', 'Store away from moisture'],
      relatedProducts: ['Butter', 'Jam', 'Eggs', 'Milk'],
    },
  },
  {
    match: (n) => /\bbanana/.test(n),
    tips: {
      storageTips: [
        'Ripen at room temperature; refrigerate only when ripe.',
        'Separate from other fruits to slow over-ripening.',
        'Hang or use a banana hook to avoid bruising.',
      ],
      usageIdeas: ['Smoothies', 'Banana bread', 'Oatmeal topping'],
      preventionTips: ['Use brown bananas for baking', 'Freeze peeled slices for smoothies'],
      relatedProducts: ['Oats', 'Honey', 'Peanut butter', 'Yogurt'],
    },
  },
  {
    match: (n) => /shampoo|conditioner/.test(n),
    tips: {
      storageTips: [
        'Keep bottle upright with cap tight; avoid shower floor water pooling.',
        'Store away from direct heat and sun.',
      ],
      usageIdeas: [
        'Use coin-sized amount; focus shampoo on scalp, conditioner on ends.',
        'Rinse thoroughly to prevent residue buildup.',
      ],
      preventionTips: ['Replace if smell or color changes', 'Do not dilute with tap water unnecessarily'],
      relatedProducts: ['Hair oil', 'Comb', 'Towel', 'Serum'],
    },
  },
  {
    match: (n) => /rice|atta|flour|dal|lentil/.test(n),
    tips: {
      storageTips: [
        'Store in airtight containers in a cool, dry pantry.',
        'Protect from insects with bay leaves or sealed bins.',
        'Keep away from moisture and direct floor contact.',
      ],
      usageIdeas: [
        'Plan weekly meals to rotate stock (FIFO).',
        'Label container with purchase month.',
      ],
      preventionTips: ['Check for weevils or clumping monthly', 'Buy smaller bags if usage is slow'],
      relatedProducts: ['Cooking oil', 'Spices', 'Vegetables', 'Salt'],
    },
  },
]

const CATEGORY_TIPS = {
  Medicines: {
    storageTips: [
      'Store in original packaging per label instructions.',
      'Keep in a dry place below 25°C unless refrigeration is stated.',
      'Separate from food items in your shelf.',
    ],
    usageIdeas: [
      'Follow dosage on the pack; do not self-medicate beyond label advice.',
      'Check with a pharmacist if combining with other medicines.',
    ],
    preventionTips: [
      'Set expiry reminders 30 days before for tablets and syrups.',
      'Dispose expired medicines at a pharmacy take-back point.',
    ],
    relatedProducts: ['Bandages', 'Antiseptic', 'Thermometer', 'Vitamins'],
  },
  Grocery: {
    storageTips: [
      'Use airtight containers for dry goods.',
      'Refrigerate perishables immediately after purchase.',
      'Follow FIFO — oldest items at the front.',
    ],
    usageIdeas: [
      'Plan 2–3 meals this week that use this item first.',
      'Check recipes that match this ingredient.',
    ],
    preventionTips: [
      'Label opened packs with opening date.',
      'Do not store open cans in the fridge — transfer to a container.',
    ],
    relatedProducts: ['Cooking oil', 'Spices', 'Vegetables', 'Salt'],
  },
  'Daily Essentials': {
    storageTips: [
      'Keep sealed in original pack in a dry cupboard.',
      'Away from moisture and pests for paper/plastic goods.',
      'Stack heavy items at the bottom to avoid crushing.',
    ],
    usageIdeas: [
      'Track household weekly usage to avoid overbuying.',
      'Share bulk packs across rooms if quantity is high.',
    ],
    preventionTips: [
      'Buy refill packs before the main pack runs out.',
      'Store cleaning items away from food shelves.',
    ],
    relatedProducts: ['Soap', 'Tissues', 'Trash bags', 'Detergent'],
  },
  Cosmetics: {
    storageTips: [
      'Store with cap closed in a cool, dry place.',
      'Avoid bathroom steam unless product is in a sealed pump bottle.',
      'Keep away from direct sunlight to preserve actives.',
    ],
    usageIdeas: [
      'Apply as directed on packaging — patch-test new products.',
      'Use within PAO (Period After Opening) symbol on pack.',
      'Do not ingest — for external use only.',
    ],
    preventionTips: [
      'Write opening date on the product with a marker.',
      'Discard if smell, color, or texture changes.',
    ],
    relatedProducts: ['Moisturizer', 'Sunscreen', 'Cotton pads', 'Lip balm'],
  },
  Snacks: {
    storageTips: [
      'Reseal bag tightly or transfer to airtight jar after opening.',
      'Store in a cool pantry away from humidity.',
      'Keep away from ants — use sealed containers.',
    ],
    usageIdeas: [
      'Portion into small bowls instead of eating from the pack.',
      'Pack as school/work snacks before expiry week.',
    ],
    preventionTips: [
      'Check for stale smell or soft texture before eating.',
      'Do not mix old and new batches in one container.',
    ],
    relatedProducts: ['Juice', 'Napkins', 'Tea', 'Cookies'],
  },
  Beverages: {
    storageTips: [
      'Refrigerate after opening unless label says shelf-stable.',
      'Store bottles upright; keep cans away from denting.',
      'Chill before serving if recommended on label.',
    ],
    usageIdeas: [
      'Serve chilled; mix with ice for juices and soft drinks.',
      'Use in smoothies or mocktails before expiry.',
    ],
    preventionTips: [
      'Recap tightly after each pour to preserve carbonation/freshness.',
      'Discard if fizz, taste, or smell is off after opening.',
    ],
    relatedProducts: ['Ice', 'Snacks', 'Cups', 'Straws'],
  },
}

function personalize(tips, product) {
  const name = product.product_name
  const days = getDaysUntilExpiry(product.expiry_date)
  const refillReminder =
    product.quantity <= LOW_STOCK_THRESHOLD
      ? `Low stock: reorder ${name} soon (${product.quantity} left).`
      : days <= 3 && days >= 0
        ? `${name} expires in ${days} day(s) — use or restock urgently.`
        : null

  return {
    storageTips: tips.storageTips,
    usageIdeas: tips.usageIdeas,
    preventionTips: tips.preventionTips,
    refillReminder,
    relatedProducts: tips.relatedProducts,
    fromAI: false,
  }
}

export function getLocalProductSuggestions(product) {
  const normalized = product.product_name.toLowerCase()

  for (const { match, tips } of KEYWORD_TIPS) {
    if (match(normalized)) {
      return personalize(tips, product)
    }
  }

  const categoryTips = CATEGORY_TIPS[product.category] || CATEGORY_TIPS.Grocery
  return personalize(categoryTips, product)
}
