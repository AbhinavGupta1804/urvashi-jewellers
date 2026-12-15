import { categories } from './content'
import type { Product } from '../types/product'

export type { Product }

export function slugify(name: string) {
  return name.toLowerCase().replace(/\s+/g, '-')
}

export function categoryFromSlug(slug: string | undefined) {
  if (!slug) return null
  return categories.find((category) => slugify(category.name) === slug) ?? null
}

export const metalNavSlugs = ['gold', 'diamond', 'silver'] as const

export function metalFromSlug(slug: string | undefined) {
  if (!slug) return null
  const value = slug.toLowerCase()
  if (value === 'gold' || value === 'diamond' || value === 'silver') return value
  return null
}

export function matchesMetal(product: Product, metal: string) {
  const selected = metal.toLowerCase()
  const typed = (product.metalType || '').toLowerCase()
  if (typed) return typed === selected

  // Fallback for older products without metalType set
  const haystack = `${product.metal} ${product.materials.join(' ')} ${product.name} ${product.description}`.toLowerCase()
  if (selected === 'gold') return haystack.includes('gold')
  if (selected === 'diamond') return haystack.includes('diamond')
  if (selected === 'silver') return haystack.includes('silver') || haystack.includes('platinum')
  return true
}

export function getCategoryCounts(products: Product[]) {
  const counts = new Map<string, number>()
  for (const product of products) {
    counts.set(product.category, (counts.get(product.category) ?? 0) + 1)
  }
  return counts
}

export function formatINR(value: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value)
}

export function discountPercent(price: number, originalPrice: number) {
  if (originalPrice <= price) return 0
  return Math.round(((originalPrice - price) / originalPrice) * 100)
}

export function productImage(product: Product) {
  return product.images?.[0] || ''
}
