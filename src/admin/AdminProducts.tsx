import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { categories } from '../data/content'
import { discountPercent, formatINR, productImage } from '../data/products'
import { api, mediaUrl } from '../lib/api'
import type { Product } from '../types/product'

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All Categories')

  async function load() {
    setLoading(true)
    setError('')
    try {
      const list = await api.listProducts({ all: true })
      setProducts(list)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load products')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return products.filter((product) => {
      const categoryMatch = category === 'All Categories' || product.category === category
      const searchMatch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.sku.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q)
      return categoryMatch && searchMatch
    })
  }, [products, query, category])

  async function removeProduct(product: Product) {
    const ok = window.confirm(`Delete “${product.name}”? This cannot be undone.`)
    if (!ok) return
    try {
      await api.deleteProduct(product.id)
      setProducts((prev) => prev.filter((item) => item.id !== product.id))
    } catch (err) {
      window.alert(err instanceof Error ? err.message : 'Delete failed')
    }
  }

  return (
    <section className="admin-panel">
      <div className="admin-panel-head">
        <div>
          <h2>Products</h2>
          <p>{products.length} items in catalogue</p>
        </div>
        <Link to="/admin/products/new" className="admin-btn">
          Add product
        </Link>
      </div>

      <div className="admin-toolbar">
        <input
          type="search"
          placeholder="Search name, SKU, category..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option>All Categories</option>
          {categories.map((item) => (
            <option key={item.name} value={item.name}>
              {item.name}
            </option>
          ))}
        </select>
        <button type="button" className="admin-btn ghost" onClick={() => void load()}>
          Refresh
        </button>
      </div>

      {loading && <p className="admin-help">Loading products…</p>}
      {error && <p className="admin-error">{error}</p>}

      {!loading && !error && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Type</th>
                <th>Net weight</th>
                <th>Gross weight</th>
                <th>Price</th>
                <th>Discount</th>
                <th>Status</th>
                <th>Trending</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filtered.map((product) => {
                const discount = discountPercent(product.price, product.originalPrice)
                return (
                  <tr key={product.id}>
                    <td>
                      <div className="admin-product-cell">
                        <img src={mediaUrl(productImage(product))} alt="" />
                        <div>
                          <strong>{product.name}</strong>
                          <span>{product.sku || 'No SKU'}</span>
                        </div>
                      </div>
                    </td>
                    <td>{product.category}</td>
                    <td>{product.metalType || '—'}</td>
                    <td>{product.netWeight || '—'}</td>
                    <td>{product.grossWeight || '—'}</td>
                    <td>
                      <strong>{formatINR(product.price)}</strong>
                      {product.originalPrice > product.price && (
                        <span className="admin-muted strike">{formatINR(product.originalPrice)}</span>
                      )}
                    </td>
                    <td>{discount > 0 ? `${discount}%` : '—'}</td>
                    <td>
                      <span className={`admin-pill ${product.published ? 'on' : 'off'}`}>
                        {product.published ? 'Live' : 'Draft'}
                      </span>
                    </td>
                    <td>
                      <span className={`admin-pill ${product.trending ? 'on' : 'off'}`}>
                        {product.trending ? 'Yes' : 'No'}
                      </span>
                    </td>
                    <td>
                      <div className="admin-row-actions">
                        <Link to={`/admin/products/${product.id}`}>Edit</Link>
                        <button type="button" onClick={() => void removeProduct(product)}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {filtered.length === 0 && <p className="admin-help">No products match your filters.</p>}
        </div>
      )}
    </section>
  )
}
