/**
 * Offline rule-based recommendation engine for the AI Shopping Assistant.
 *
 * This is a TypeScript port of `backend/src/services/recommender.js` and uses
 * the exact same keyword maps and scoring weights.
 *
 * WHY A SECOND COPY EXISTS
 * ------------------------
 * REA analysis of `frontend/dist` (Evidence
 * ev_ac1ae2099e694b5bfa284428549c6335b9c3bb46a8c0e576ca0032393019a845) confirmed
 * the shipped bundle contains zero occurrences of "/api/" or "localhost:5000" --
 * the storefront is a fully self-contained static site and is deployed to
 * Netlify as static files only (frontend/.netlify/netlify.toml).
 *
 * So the assistant tries the backend first, and transparently falls back to this
 * local engine when no backend is reachable. That keeps the chatbot working on
 * the static deployment, and the UI labels the mode honestly either way.
 *
 * There is NO machine learning here and NO network access. Pure string matching.
 */

export type AssistantProduct = {
  id: number | string
  name: string
  category: string
  price: number
  originalPrice: number
  image: string
  rating: number
  reviews: number
  stock: number
  description: string
}

export type Budget = {
  min: number | null
  max: number | null
  kind: 'under' | 'above' | 'between' | 'around'
  target?: number
}

export type Intent = {
  text: string
  budget: Budget | null
  category: string | null
  categories: string[]
  occasion: string | null
  sort: 'price-asc' | 'price-desc' | 'rating-desc' | null
  tokens: string[]
  type: 'greeting' | 'help' | 'search'
}

export type Recommendation = {
  reply: string
  products: AssistantProduct[]
  intent: Intent
  fallback: 'budget-too-low' | 'no-match' | null
}

const RUPEE = '₹'

export const formatINR = (n: number): string =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n)

/* ---------------------------------------------------------------- *
 * Keyword maps (kept identical to the backend)
 * ---------------------------------------------------------------- */

const CATEGORY_SYNONYMS: Record<string, string[]> = {
  'Sarees': ['saree', 'sarees', 'sari', 'saris', 'banarasi', 'chanderi'],
  'Jewellery': ['jewellery', 'jewelry', 'jewel', 'jewels', 'necklace', 'necklaces', 'bangle', 'bangles', 'kundan', 'earring', 'earrings', 'ornament', 'ornaments'],
  'Handbags': ['handbag', 'handbags', 'bag', 'bags', 'purse', 'purses', 'potli', 'sling', 'clutch'],
  'Home Decor': ['decor', 'decour', 'decoration', 'decorations', 'diya', 'diyas', 'vase', 'vases', 'tealight', 'candle', 'candles', 'interior'],
  'Accessories': ['accessory', 'accessories', 'belt', 'belts', 'kaleera', 'kaleere', 'pagdi', 'pagri', 'gota', 'hairband'],
  'Festive Collection': ['festive', 'festival', 'festivals', 'rangoli', 'toran', 'garland', 'thali', 'puja', 'pooja'],
  'Gifts': ['gift', 'gifts', 'gifting', 'hamper', 'hampers', 'present', 'presents', 'dryfruit'],
  'Ethnic Wear': ['ethnic', 'anarkali', 'suit', 'suits', 'kurta', 'kurti', 'dress', 'dresses', 'feta', 'turban', 'dulha', 'lehenga'],
}

type OccasionConfig = { label: string; triggers: string[]; categories: string[]; keywords: string[] }

const OCCASIONS: Record<string, OccasionConfig> = {
  wedding: {
    label: 'a wedding',
    triggers: ['wedding', 'weddings', 'shaadi', 'shadi', 'marriage', 'bride', 'bridal', 'groom', 'dulha', 'dulhan', 'sangeet', 'mehendi', 'mehndi', 'reception', 'baraat'],
    categories: ['Jewellery', 'Ethnic Wear', 'Sarees', 'Gifts'],
    keywords: ['wedding', 'kundan', 'necklace', 'bangle', 'saree', 'anarkali', 'feta', 'groom', 'silk', 'temple'],
  },
  festival: {
    label: 'the festive season',
    triggers: ['diwali', 'deepavali', 'navratri', 'dussehra', 'holi', 'rakhi', 'raksha', 'pongal', 'onam', 'celebration', 'celebrations', 'festive', 'festival'],
    categories: ['Festive Collection', 'Home Decor', 'Gifts'],
    keywords: ['diya', 'rangoli', 'toran', 'puja', 'thali', 'festive', 'hamper', 'tealight', 'garland'],
  },
  gifting: {
    label: 'gifting',
    triggers: ['gift', 'gifts', 'gifting', 'present', 'presents', 'hamper', 'souvenir'],
    categories: ['Gifts', 'Home Decor'],
    keywords: ['gift', 'hamper', 'box', 'dry fruit', 'keepsake', 'celebration'],
  },
  party: {
    label: 'a party',
    triggers: ['party', 'parties', 'function', 'event', 'outing', 'cocktail'],
    categories: ['Ethnic Wear', 'Jewellery', 'Handbags', 'Accessories'],
    keywords: ['sequin', 'potli', 'belt', 'necklace', 'dress', 'glitter'],
  },
  daily: {
    label: 'everyday wear',
    triggers: ['daily', 'everyday', 'casual', 'office', 'regular', 'comfortable'],
    categories: ['Accessories', 'Handbags', 'Ethnic Wear'],
    keywords: ['cotton', 'comfortable', 'sling', 'versatile'],
  },
  puja: {
    label: 'a puja at home',
    triggers: ['puja', 'pooja', 'prayer', 'mandir', 'temple', 'aarti'],
    categories: ['Festive Collection', 'Home Decor'],
    keywords: ['puja', 'thali', 'diya', 'brass', 'tealight'],
  },
}

const GREETINGS = ['hi', 'hii', 'hey', 'hello', 'namaste', 'namaskar', 'yo', 'hola', 'good morning', 'good evening', 'good afternoon']
const HELP_WORDS = ['help', 'what can you do', 'who are you', 'how does this work', 'options']

const STOPWORDS = new Set([
  'show', 'me', 'find', 'suggest', 'want', 'need', 'looking', 'look', 'for', 'under', 'below',
  'a', 'an', 'the', 'some', 'please', 'buy', 'get', 'i', 'am', 'is', 'are', 'to', 'in', 'of',
  'with', 'and', 'or', 'my', 'give', 'you', 'can', 'do', 'have', 'any', 'good', 'nice', 'best',
  'product', 'products', 'item', 'items', 'rs', 'rupees', 'inr', 'price', 'prices', 'budget',
  'between', 'around', 'about', 'near', 'less', 'than', 'more', 'over', 'above', 'upto', 'up',
  'max', 'min', 'what', 'which', 'how', 'something', 'anything', 'that', 'this', 'it', 'on',
  'your', 'we', 'us', 'at', 'be', 'from', 'would', 'like', 'could', 'should', 'there',
])

/* ---------------------------------------------------------------- *
 * Intent parsing
 * ---------------------------------------------------------------- */

const AMOUNT = String.raw`(?:₹|rs\.?|inr|rupees)?\s*(\d[\d,]*(?:\.\d+)?)\s*(k\b)?`

function toNumber(raw: string, kSuffix?: string): number | null {
  const n = parseFloat(String(raw).replace(/,/g, ''))
  if (!Number.isFinite(n)) return null
  return kSuffix ? n * 1000 : n
}

function parseBudget(text: string): Budget | null {
  let m = text.match(new RegExp(String.raw`between\s*${AMOUNT}\s*(?:and|to|-)\s*${AMOUNT}`, 'i'))
  if (m) {
    const lo = toNumber(m[1], m[2])
    const hi = toNumber(m[3], m[4])
    if (lo !== null && hi !== null) return { min: Math.min(lo, hi), max: Math.max(lo, hi), kind: 'between' }
  }

  m = text.match(new RegExp(String.raw`(?:under|below|less\s+than|lesser\s+than|within|upto|up\s+to|max(?:imum)?|cheaper\s+than|not\s+more\s+than|<=?)\s*${AMOUNT}`, 'i'))
  if (m) {
    const v = toNumber(m[1], m[2])
    if (v !== null) return { min: null, max: v, kind: 'under' }
  }

  m = text.match(new RegExp(String.raw`(?:above|over|more\s+than|at\s+least|starting\s+(?:from|at)|min(?:imum)?|>=?)\s*${AMOUNT}`, 'i'))
  if (m) {
    const v = toNumber(m[1], m[2])
    if (v !== null) return { min: v, max: null, kind: 'above' }
  }

  m = text.match(new RegExp(String.raw`(?:around|about|near|approx\w*|roughly|close\s+to)\s*${AMOUNT}`, 'i'))
  if (m) {
    const v = toNumber(m[1], m[2])
    if (v !== null) return { min: Math.round(v * 0.75), max: Math.round(v * 1.25), kind: 'around', target: v }
  }

  return null
}

/**
 * Returns EVERY category the sentence mentions, plus a "primary" one for
 * wording. "festive gifts" legitimately means two categories, so the search
 * pool is the union; "sarees" means exactly one, so the pool stays strict.
 */
function parseCategories(text: string): { all: string[]; primary: string | null } {
  const matched: string[] = []
  let primary: string | null = null
  let bestLen = 0

  for (const category of Object.keys(CATEGORY_SYNONYMS)) {
    let hit = false
    for (const w of CATEGORY_SYNONYMS[category]) {
      if (new RegExp(`\\b${w}\\b`, 'i').test(text)) {
        hit = true
        if (w.length > bestLen) {
          primary = category
          bestLen = w.length
        }
      }
    }
    if (hit) matched.push(category)
  }

  return { all: matched, primary }
}

function parseOccasion(text: string): string | null {
  for (const key of Object.keys(OCCASIONS)) {
    for (const t of OCCASIONS[key].triggers) {
      if (new RegExp(`\\b${t}\\b`, 'i').test(text)) return key
    }
  }
  return null
}

function parseSort(text: string): Intent['sort'] {
  if (/\b(cheap|cheapest|affordable|lowest|budget[- ]?friendly|economical|low\s+price)\b/i.test(text)) return 'price-asc'
  if (/\b(expensive|premium|luxury|costly|highest\s+price)\b/i.test(text)) return 'price-desc'
  if (/\b(best|top|popular|highest\s+rated|top\s+rated|trending|recommended)\b/i.test(text)) return 'rating-desc'
  return null
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 3 && !STOPWORDS.has(t) && !/^\d+$/.test(t))
}

export function parseIntent(message: string): Intent {
  const text = String(message || '').trim()
  const lower = text.toLowerCase()

  const isGreeting = GREETINGS.some((g) => lower === g || lower.startsWith(g + ' ') || lower.startsWith(g + '!'))
  const isHelp = HELP_WORDS.some((h) => lower.includes(h))
  const cats = parseCategories(lower)

  return {
    text,
    budget: parseBudget(lower),
    category: cats.primary,   // for wording
    categories: cats.all,     // for filtering
    occasion: parseOccasion(lower),
    sort: parseSort(lower),
    tokens: tokenize(lower),
    type: isGreeting ? 'greeting' : isHelp ? 'help' : 'search',
  }
}

/* ---------------------------------------------------------------- *
 * Scoring
 * ---------------------------------------------------------------- */

/**
 * Topical relevance ONLY. Deliberately excludes rating so that a score of 0
 * genuinely means "this product has nothing to do with the question".
 * Rating is applied separately as a tie-breaker when ordering.
 */
function relevance(product: AssistantProduct, intent: Intent): number {
  let score = 0
  const name = String(product.name || '').toLowerCase()
  const desc = String(product.description || '').toLowerCase()
  const cat = String(product.category || '').toLowerCase()

  if (intent.categories && intent.categories.includes(product.category)) score += 6

  if (intent.occasion) {
    const cfg = OCCASIONS[intent.occasion]
    if (cfg.categories.includes(product.category)) score += 3
    for (const kw of cfg.keywords) {
      if (name.includes(kw)) score += 2
      else if (desc.includes(kw)) score += 1
    }
  }

  for (const token of intent.tokens) {
    if (name.includes(token)) score += 4
    else if (cat.includes(token)) score += 1.5
    else if (desc.includes(token)) score += 1
  }

  return score
}

const tiebreak = (product: AssistantProduct): number => (Number(product.rating) || 0) * 0.4

function withinBudget(product: AssistantProduct, budget: Budget | null): boolean {
  if (!budget) return true
  const price = Number(product.price)
  if (budget.min !== null && budget.min !== undefined && price < budget.min) return false
  if (budget.max !== null && budget.max !== undefined && price > budget.max) return false
  return true
}

function applySort(list: AssistantProduct[], sort: Intent['sort']): AssistantProduct[] {
  const out = list.slice()
  if (sort === 'price-asc') out.sort((a, b) => a.price - b.price)
  else if (sort === 'price-desc') out.sort((a, b) => b.price - a.price)
  else if (sort === 'rating-desc') out.sort((a, b) => b.rating - a.rating)
  return out
}

/* ---------------------------------------------------------------- *
 * Reply wording
 * ---------------------------------------------------------------- */

function describeFilters(intent: Intent): string {
  const bits: string[] = []
  if (intent.category) bits.push(`in ${intent.category}`)
  if (intent.occasion) bits.push(`for ${OCCASIONS[intent.occasion].label}`)
  if (intent.budget) {
    const b = intent.budget
    if (b.kind === 'under' && b.max !== null) bits.push(`under ${formatINR(b.max)}`)
    else if (b.kind === 'above' && b.min !== null) bits.push(`above ${formatINR(b.min)}`)
    else if (b.kind === 'between' && b.min !== null && b.max !== null) bits.push(`between ${formatINR(b.min)} and ${formatINR(b.max)}`)
    else if (b.kind === 'around' && b.target !== undefined) bits.push(`around ${formatINR(b.target)}`)
  }
  return bits.join(' ')
}

function buildReply(intent: Intent, matches: AssistantProduct[], fallbackKind: Recommendation['fallback']): string {
  if (intent.type === 'greeting') {
    return `Namaste! I am the Sanskriti Fete shopping assistant. Tell me what you are looking for - for example "show sarees under ${RUPEE}2000", "suggest jewellery for a wedding", or "find festive gifts".`
  }
  if (intent.type === 'help') {
    return `I can help you search our catalogue by category, budget and occasion. Try: "sarees under ${RUPEE}2000", "jewellery for a wedding", "festive gifts under ${RUPEE}1000", or "cheapest handbags".`
  }

  const filters = describeFilters(intent)

  if (fallbackKind === 'budget-too-low' && matches.length) {
    const cheapest = matches[0]
    const target = intent.budget ? intent.budget.max : null
    return `I could not find anything ${filters || 'matching that'}. The closest option is ${cheapest.name} at ${formatINR(cheapest.price)}${target !== null && target !== undefined ? `, just above your ${formatINR(target)} budget` : ''}. Here are the nearest picks:`
  }

  if (fallbackKind === 'no-match') {
    return `I could not find a match for that just yet. Here are some of our most-loved festive pieces instead - or try a category like Sarees, Jewellery, Handbags or Gifts.`
  }

  if (!matches.length) {
    return `I could not find anything ${filters || 'for that search'}. Try widening the budget or asking for a different category.`
  }

  const n = matches.length
  const noun = n === 1 ? 'piece' : 'pieces'
  return `I found ${n} ${noun} ${filters || 'you might like'}. Take a look:`
}

/* ---------------------------------------------------------------- *
 * Public API
 * ---------------------------------------------------------------- */

export function recommend(
  message: string,
  catalogue: AssistantProduct[],
  options: { limit?: number } = {},
): Recommendation {
  const limit = options.limit || 4
  const intent = parseIntent(message)
  const all = Array.isArray(catalogue) ? catalogue.filter(Boolean) : []

  if (intent.type === 'greeting' || intent.type === 'help') {
    return { reply: buildReply(intent, [], null), products: [], intent, fallback: null }
  }

  // A named category is a HARD constraint: "cheapest handbags" must never
  // return a tea light holder. When several categories are named
  // ("festive gifts") the pool is their union.
  const hasCategory = Array.isArray(intent.categories) && intent.categories.length > 0
  const pool = hasCategory ? all.filter((p) => intent.categories.includes(p.category)) : all

  const rank = (list: AssistantProduct[]): AssistantProduct[] =>
    list
      .map((p) => ({ product: p, score: relevance(p, intent) }))
      // With no category named, a product must be topically relevant to appear.
      .filter((e) => (hasCategory ? true : e.score > 0))
      .sort((a, b) => b.score + tiebreak(b.product) - (a.score + tiebreak(a.product)))
      .map((e) => e.product)

  let matches = rank(pool.filter((p) => withinBudget(p, intent.budget)))
  if (intent.sort) matches = applySort(matches, intent.sort)

  let fallback: Recommendation['fallback'] = null

  // Fallback 1: the budget emptied the pool -> keep the topic, drop the budget,
  // and lead with the cheapest so the shopper sees how close they are.
  if (!matches.length && intent.budget) {
    const ignoringBudget = rank(pool).sort((a, b) => a.price - b.price)
    if (ignoringBudget.length) {
      matches = ignoringBudget
      fallback = 'budget-too-low'
    }
  }

  if (!matches.length) {
    matches = all.slice().sort((a, b) => b.rating - a.rating)
    fallback = 'no-match'
  }

  const products = matches.slice(0, limit)
  return { reply: buildReply(intent, products, fallback), products, intent, fallback }
}
