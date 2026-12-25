import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { categories } from '../data/content'
import { api, mediaUrl } from '../lib/api'
import { metalTypes, type ProductInput } from '../types/product'

const emptyForm: ProductInput = {
  name: '',
  category: categories[0]?.name || 'Earrings',
  description: '',
  sku: '',
  metal: '22K Gold',
  metalType: 'Gold',
  netWeight: '',
  grossWeight: '',
  chainDetails: '',
  pendantDetails: '',
  materials: ['Yellow Gold'],
  sizes: ['Free Size'],
  price: 0,
  originalPrice: 0,
  images: [],
  published: true,
  trending: false,
}

export default function AdminProductForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const [form, setForm] = useState<ProductInput>(emptyForm)
  const [materialsText, setMaterialsText] = useState('Yellow Gold')
  const [sizesText, setSizesText] = useState('Free Size')
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) return
    setLoading(true)
    api
      .getProduct(id, true)
      .then((product) => {
        setForm({
          name: product.name,
          category: product.category,
          description: product.description,
          sku: product.sku,
          metal: product.metal,
          metalType: product.metalType || 'Gold',
          netWeight: product.netWeight || '',
          grossWeight: product.grossWeight || '',
          chainDetails: product.chainDetails || '',
          pendantDetails: product.pendantDetails || '',
          materials: product.materials,
          sizes: product.sizes,
          price: product.price,
          originalPrice: product.originalPrice,
          images: product.images,
          published: product.published,
          trending: product.trending === true,
        })
        setMaterialsText(product.materials.join(', '))
        setSizesText(product.sizes.join(', '))
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load product'))
      .finally(() => setLoading(false))
  }, [id])

  function updateField<K extends keyof ProductInput>(key: K, value: ProductInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function onUpload(files: FileList | null) {
    if (!files?.length) return
    setUploading(true)
    setError('')
    try {
      const { urls } = await api.uploadImages(files)
      setForm((prev) => ({ ...prev, images: [...prev.images, ...urls] }))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  function removeImage(url: string) {
    setForm((prev) => ({ ...prev, images: prev.images.filter((item) => item !== url) }))
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setSaving(true)
    setError('')
    const payload: ProductInput = {
      ...form,
      materials: materialsText.split(',').map((item) => item.trim()).filter(Boolean),
      sizes: sizesText.split(',').map((item) => item.trim()).filter(Boolean),
      price: Number(form.price),
      originalPrice: Number(form.originalPrice || form.price),
    }

    try {
      if (isEdit && id) {
        await api.updateProduct(Number(id), payload)
      } else {
        await api.createProduct(payload)
      }
      navigate('/admin')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <p className="admin-help">Loading product…</p>
  }

  return (
    <section className="admin-panel">
      <div className="admin-panel-head">
        <div>
          <Link to="/admin" className="admin-back">
            ← Back to products
          </Link>
          <h2>{isEdit ? 'Edit product' : 'Add product'}</h2>
          <p>Upload photos, set price, discount, size and material.</p>
        </div>
      </div>

      <form className="admin-form" onSubmit={onSubmit}>
        <div className="admin-form-grid">
          <label>
            Product name
            <input
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
              required
            />
          </label>
          <label>
            SKU / product code
            <input value={form.sku} onChange={(e) => updateField('sku', e.target.value)} />
          </label>
          <label>
            Category
            <select
              value={form.category}
              onChange={(e) => updateField('category', e.target.value)}
              required
            >
              {categories.map((item) => (
                <option key={item.name} value={item.name}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Jewellery type
            <select
              value={form.metalType}
              onChange={(e) =>
                updateField('metalType', e.target.value as ProductInput['metalType'])
              }
              required
            >
              {metalTypes.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label>
            Metal details
            <input
              value={form.metal}
              onChange={(e) => updateField('metal', e.target.value)}
              placeholder="e.g. 22K Yellow Gold"
            />
          </label>
          <label>
            Net weight
            <input
              value={form.netWeight}
              onChange={(e) => updateField('netWeight', e.target.value)}
              placeholder="e.g. 4.25 g"
              required
            />
          </label>
          <label>
            Gross weight
            <input
              value={form.grossWeight}
              onChange={(e) => updateField('grossWeight', e.target.value)}
              placeholder="e.g. 5.10 g"
              required
            />
          </label>
          <label>
            Chain details (optional)
            <input
              value={form.chainDetails || ''}
              onChange={(e) => updateField('chainDetails', e.target.value)}
              placeholder="e.g. 22K Gold · 5.200 g"
            />
          </label>
          <label>
            Pendant details (optional)
            <input
              value={form.pendantDetails || ''}
              onChange={(e) => updateField('pendantDetails', e.target.value)}
              placeholder="e.g. 18K Gold · 3.110 g"
            />
          </label>
          <label>
            Selling price (₹)
            <input
              type="number"
              min={0}
              value={form.price}
              onChange={(e) => updateField('price', Number(e.target.value))}
              required
            />
          </label>
          <label>
            Original price (₹)
            <input
              type="number"
              min={0}
              value={form.originalPrice}
              onChange={(e) => updateField('originalPrice', Number(e.target.value))}
            />
          </label>
          <label>
            Materials (comma separated)
            <input value={materialsText} onChange={(e) => setMaterialsText(e.target.value)} />
          </label>
          <label>
            Sizes (comma separated)
            <input value={sizesText} onChange={(e) => setSizesText(e.target.value)} />
          </label>
        </div>

        <label>
          Description
          <textarea
            rows={4}
            value={form.description}
            onChange={(e) => updateField('description', e.target.value)}
          />
        </label>

        <div className="admin-upload-block">
          <div className="admin-upload-head">
            <h3>Photos</h3>
            <label className="admin-btn ghost file-btn">
              {uploading ? 'Uploading…' : 'Upload images'}
              <input
                type="file"
                accept="image/*"
                multiple
                hidden
                disabled={uploading}
                onChange={(e) => void onUpload(e.target.files)}
              />
            </label>
          </div>
          <div className="admin-image-grid">
            {form.images.map((url) => (
              <div key={url} className="admin-image-card">
                <img src={mediaUrl(url)} alt="" />
                <button type="button" onClick={() => removeImage(url)}>
                  Remove
                </button>
              </div>
            ))}
            {form.images.length === 0 && <p className="admin-help">No photos yet.</p>}
          </div>
        </div>

        <label className="admin-check">
          <input
            type="checkbox"
            checked={form.published}
            onChange={(e) => updateField('published', e.target.checked)}
          />
          Published on website
        </label>

        <label className="admin-check">
          <input
            type="checkbox"
            checked={form.trending}
            onChange={(e) => updateField('trending', e.target.checked)}
          />
          Show in Trending on homepage
        </label>

        {error && <p className="admin-error">{error}</p>}

        <div className="admin-form-actions">
          <button className="admin-btn" type="submit" disabled={saving}>
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create product'}
          </button>
          <Link to="/admin" className="admin-btn ghost">
            Cancel
          </Link>
        </div>
      </form>
    </section>
  )
}
