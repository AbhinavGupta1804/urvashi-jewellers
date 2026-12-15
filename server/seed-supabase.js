import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { mapProduct, supabase, toRow } from './supabase.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const seed = JSON.parse(fs.readFileSync(path.join(__dirname, 'seed.json'), 'utf8'))

const { count, error: countError } = await supabase
  .from('products')
  .select('*', { count: 'exact', head: true })

if (countError) {
  console.error('Cannot read products table:', countError.message)
  console.error('Run supabase/schema.sql in the Supabase SQL Editor first.')
  process.exit(1)
}

if ((count || 0) > 0) {
  console.log(`Products already seeded (${count}). Skipping.`)
  process.exit(0)
}

const rows = seed.map((item) =>
  toRow({
    name: item.name,
    category: item.category,
    description: item.description || '',
    sku: item.sku || '',
    metal: item.metal || '',
    metalType: item.metalType || 'Gold',
    netWeight: item.netWeight || '',
    grossWeight: item.grossWeight || '',
    materials: item.materials || [item.metal || 'Yellow Gold'],
    sizes: item.sizes || ['Free Size'],
    price: item.price,
    originalPrice: item.originalPrice,
    images: item.images || [],
    published: item.published !== false,
  }),
)

const { data, error } = await supabase.from('products').insert(rows).select('*')
if (error) {
  console.error('Seed failed:', error.message)
  process.exit(1)
}

console.log(`Seeded ${data.length} products into Supabase.`)
console.log('Example:', mapProduct(data[0])?.name)
