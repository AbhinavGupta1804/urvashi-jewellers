import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import fs from 'fs'
import multer from 'multer'
import path from 'path'
import { createHmac, randomBytes, timingSafeEqual } from 'crypto'
import { fileURLToPath } from 'url'
import { BUCKET, mapProduct, supabase, toRow } from './supabase.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.resolve(__dirname, '../.env') })

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'urvashi2026'
const ADMIN_SECRET = process.env.ADMIN_SECRET || ADMIN_PASSWORD || 'urvashi-admin-secret'
const GOOGLE_SHEETS_WEBHOOK_URL = process.env.GOOGLE_SHEETS_WEBHOOK_URL || ''
const ORDERS_FILE = process.env.VERCEL
  ? path.join('/tmp', 'urvashi-orders.json')
  : path.join(__dirname, 'data', 'orders.json')
const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000

function ensureOrdersFile() {
  try {
    if (!fs.existsSync(path.dirname(ORDERS_FILE))) {
      fs.mkdirSync(path.dirname(ORDERS_FILE), { recursive: true })
    }
    if (!fs.existsSync(ORDERS_FILE)) {
      fs.writeFileSync(ORDERS_FILE, '[]')
    }
  } catch (error) {
    console.error('Could not prepare orders file:', error)
  }
}

ensureOrdersFile()

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      cb(new Error('Only image uploads are allowed'))
      return
    }
    cb(null, true)
  },
})

function issueAdminToken() {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      exp: Date.now() + TOKEN_TTL_MS,
      nonce: randomBytes(8).toString('hex'),
    }),
  ).toString('base64url')
  const signature = createHmac('sha256', ADMIN_SECRET).update(payload).digest('base64url')
  return `${payload}.${signature}`
}

function verifyAdminToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return false
  const [payload, signature] = token.split('.')
  if (!payload || !signature) return false

  const expected = createHmac('sha256', ADMIN_SECRET).update(payload).digest('base64url')
  const left = Buffer.from(signature)
  const right = Buffer.from(expected)
  if (left.length !== right.length || !timingSafeEqual(left, right)) return false

  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
    return data.role === 'admin' && Number(data.exp) > Date.now()
  } catch {
    return false
  }
}

function authRequired(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : ''
  if (!verifyAdminToken(token)) {
    return res.status(401).json({ error: 'Unauthorized' })
  }
  return next()
}

function parseList(value, fallback = []) {
  if (Array.isArray(value)) {
    return value.map(String).map((item) => item.trim()).filter(Boolean)
  }
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
  }
  return fallback
}

function normalizeProduct(input, existing = {}) {
  const price = Number(input.price)
  const originalPrice = Number(input.originalPrice ?? input.price)
  const images = parseList(input.images, existing.images || [])
  const materials = parseList(input.materials, existing.materials || [])
  const sizes = parseList(input.sizes, existing.sizes || [])

  return {
    name: String(input.name || existing.name || '').trim(),
    category: String(input.category || existing.category || '').trim(),
    description: String(input.description || existing.description || '').trim(),
    sku: String(input.sku || existing.sku || '').trim(),
    metal: String(input.metal || existing.metal || materials[0] || '').trim(),
    metalType: ['Gold', 'Silver', 'Diamond'].includes(String(input.metalType || existing.metalType))
      ? String(input.metalType || existing.metalType)
      : 'Gold',
    netWeight: String(input.netWeight || existing.netWeight || '').trim(),
    grossWeight: String(input.grossWeight || existing.grossWeight || '').trim(),
    chainDetails: String(input.chainDetails ?? existing.chainDetails ?? '').trim(),
    pendantDetails: String(input.pendantDetails ?? existing.pendantDetails ?? '').trim(),
    materials: materials.length ? materials : [String(input.metal || existing.metal || 'Yellow Gold')],
    sizes: sizes.length ? sizes : ['Free Size'],
    price: Number.isFinite(price) ? price : existing.price || 0,
    originalPrice: Number.isFinite(originalPrice) ? originalPrice : existing.originalPrice || 0,
    images,
    published:
      typeof input.published === 'boolean'
        ? input.published
        : String(input.published) === 'true'
          ? true
          : String(input.published) === 'false'
            ? false
            : existing.published !== false,
    trending:
      typeof input.trending === 'boolean'
        ? input.trending
        : String(input.trending) === 'true'
          ? true
          : String(input.trending) === 'false'
            ? false
            : existing.trending === true,
  }
}

function dbError(res, error, fallback = 'Database error') {
  console.error(error)
  const message = error?.message || fallback
  if (String(message).includes("Could not find the table")) {
    return res.status(503).json({
      error:
        'Supabase products table missing. Open Supabase → SQL Editor, run supabase/schema.sql, then restart the server.',
    })
  }
  return res.status(400).json({ error: message })
}

const app = express()
app.use(cors())
app.use(express.json({ limit: '2mb' }))

app.get('/api/health', async (_req, res) => {
  const { error } = await supabase.from('products').select('id').limit(1)
  res.json({
    ok: !error,
    supabase: !error,
    error: error?.message || null,
  })
})

app.post('/api/admin/login', (req, res) => {
  const password = String(req.body?.password || '')
  if (password !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Invalid password' })
  }
  return res.json({ token: issueAdminToken() })
})

app.post('/api/admin/logout', authRequired, (_req, res) => {
  res.json({ ok: true })
})

app.get('/api/admin/me', authRequired, (_req, res) => {
  res.json({ ok: true, role: 'admin' })
})

app.get('/api/products', async (req, res) => {
  const includeDrafts = req.query.all === '1'
  const category = req.query.category ? String(req.query.category) : ''

  let query = supabase.from('products').select('*').order('updated_at', { ascending: false })
  if (!includeDrafts) query = query.eq('published', true)
  if (category && category !== 'All Categories') query = query.eq('category', category)

  const { data, error } = await query
  if (error) return dbError(res, error)
  res.json((data || []).map(mapProduct))
})

app.get('/api/products/:id', async (req, res) => {
  const includeDrafts = req.query.all === '1'
  let query = supabase.from('products').select('*').eq('id', req.params.id).limit(1)
  if (!includeDrafts) query = query.eq('published', true)

  const { data, error } = await query.maybeSingle()
  if (error) return dbError(res, error)
  if (!data) return res.status(404).json({ error: 'Product not found' })
  return res.json(mapProduct(data))
})

app.post('/api/products', authRequired, async (req, res) => {
  const normalized = normalizeProduct(req.body)
  if (!normalized.name || !normalized.category) {
    return res.status(400).json({ error: 'Name and category are required' })
  }

  const { data, error } = await supabase
    .from('products')
    .insert(toRow(normalized))
    .select('*')
    .single()

  if (error) return dbError(res, error)
  return res.status(201).json(mapProduct(data))
})

app.put('/api/products/:id', authRequired, async (req, res) => {
  const { data: existingRow, error: existingError } = await supabase
    .from('products')
    .select('*')
    .eq('id', req.params.id)
    .maybeSingle()

  if (existingError) return dbError(res, existingError)
  if (!existingRow) return res.status(404).json({ error: 'Product not found' })

  const existing = mapProduct(existingRow)
  const normalized = normalizeProduct(req.body, existing)
  if (!normalized.name || !normalized.category) {
    return res.status(400).json({ error: 'Name and category are required' })
  }

  const { data, error } = await supabase
    .from('products')
    .update(toRow(normalized))
    .eq('id', req.params.id)
    .select('*')
    .single()

  if (error) return dbError(res, error)
  return res.json(mapProduct(data))
})

app.delete('/api/products/:id', authRequired, async (req, res) => {
  const { data, error } = await supabase
    .from('products')
    .delete()
    .eq('id', req.params.id)
    .select('*')
    .maybeSingle()

  if (error) return dbError(res, error)
  if (!data) return res.status(404).json({ error: 'Product not found' })
  return res.json({ ok: true, removed: mapProduct(data) })
})

app.post('/api/checkout', async (req, res) => {
  const customer = req.body?.customer || {}
  const items = Array.isArray(req.body?.items) ? req.body.items : []
  const totals = req.body?.totals || {}

  if (!customer.fullName || !customer.phone || !customer.address) {
    return res.status(400).json({ error: 'Name, phone and address are required' })
  }
  if (!items.length) {
    return res.status(400).json({ error: 'Cart is empty' })
  }

  const order = {
    id: `UJ-${Date.now()}`,
    createdAt: new Date().toISOString(),
    customer,
    items,
    totals,
  }

  let savedLocally = false
  try {
    ensureOrdersFile()
    const existing = JSON.parse(fs.readFileSync(ORDERS_FILE, 'utf8'))
    existing.unshift(order)
    fs.writeFileSync(ORDERS_FILE, JSON.stringify(existing, null, 2))
    savedLocally = true
  } catch (error) {
    console.error(error)
  }

  let sheetsSynced = false
  if (GOOGLE_SHEETS_WEBHOOK_URL) {
    try {
      const sheetRes = await fetch(GOOGLE_SHEETS_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order),
      })
      const sheetText = await sheetRes.text()
      if (!sheetRes.ok) {
        console.error('Google Sheets webhook failed:', sheetText)
        if (!savedLocally) {
          return res.status(502).json({ error: 'Could not save order. Check Google Sheets webhook.' })
        }
        return res.status(502).json({
          error: 'Order saved locally, but Google Sheets sync failed. Check webhook URL.',
        })
      }
      sheetsSynced = true
    } catch (error) {
      console.error(error)
      if (!savedLocally) {
        return res.status(502).json({ error: 'Could not save order. Check Google Sheets webhook.' })
      }
      return res.status(502).json({
        error: 'Order saved locally, but Google Sheets sync failed. Check webhook URL.',
      })
    }
  } else if (!savedLocally) {
    return res.status(500).json({
      error: 'Could not save order. Configure GOOGLE_SHEETS_WEBHOOK_URL for production.',
    })
  }

  return res.status(201).json({
    ok: true,
    orderId: order.id,
    sheetsSynced,
    warning: sheetsSynced
      ? null
      : 'Google Sheets webhook not configured yet. Order saved on server.',
  })
})

app.post('/api/upload', authRequired, upload.array('images', 8), async (req, res) => {
  const files = req.files || []
  if (!files.length) return res.status(400).json({ error: 'No images uploaded' })

  const urls = []
  for (const file of files) {
    const ext = path.extname(file.originalname || '') || '.jpg'
    const filename = `${Date.now()}-${randomBytes(6).toString('hex')}${ext.toLowerCase()}`
    const { error } = await supabase.storage.from(BUCKET).upload(filename, file.buffer, {
      contentType: file.mimetype,
      upsert: false,
    })
    if (error) return dbError(res, error, 'Upload failed')

    const { data } = supabase.storage.from(BUCKET).getPublicUrl(filename)
    urls.push(data.publicUrl)
  }

  res.status(201).json({ urls })
})

app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(400).json({ error: err.message || 'Upload failed' })
})

export default app
