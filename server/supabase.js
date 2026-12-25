import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.resolve(__dirname, '../.env') })

const url = process.env.SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!url || !serviceKey) {
  throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env')
}

export const supabase = createClient(url, serviceKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
})

export const BUCKET = 'product-images'

export function mapProduct(row) {
  if (!row) return null
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    description: row.description || '',
    sku: row.sku || '',
    metal: row.metal || '',
    metalType: row.metal_type || 'Gold',
    netWeight: row.net_weight || '',
    grossWeight: row.gross_weight || '',
    chainDetails: row.chain_details || '',
    pendantDetails: row.pendant_details || '',
    materials: row.materials || [],
    sizes: row.sizes || [],
    price: Number(row.price) || 0,
    originalPrice: Number(row.original_price) || 0,
    images: row.images || [],
    published: row.published !== false,
    trending: row.trending === true,
    createdAt: new Date(row.created_at).getTime(),
    updatedAt: new Date(row.updated_at).getTime(),
  }
}

export function toRow(input) {
  return {
    name: input.name,
    category: input.category,
    description: input.description || '',
    sku: input.sku || '',
    metal: input.metal || '',
    metal_type: input.metalType || 'Gold',
    net_weight: input.netWeight || '',
    gross_weight: input.grossWeight || '',
    chain_details: input.chainDetails || '',
    pendant_details: input.pendantDetails || '',
    materials: input.materials || [],
    sizes: input.sizes || [],
    price: input.price,
    original_price: input.originalPrice,
    images: input.images || [],
    published: input.published !== false,
    trending: input.trending === true,
    updated_at: new Date().toISOString(),
  }
}
