import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { discountPercent, formatINR, productImage, slugify } from '../data/products'
import { api, mediaUrl } from '../lib/api'
import type { Product } from '../types/product'
import './ProductPage.css'

export default function ProductPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addItem } = useCart()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeImage, setActiveImage] = useState(0)
  const [size, setSize] = useState('')
  const [material, setMaterial] = useState('')
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    api
      .getProduct(id)
      .then((item) => {
        setProduct(item)
        setActiveImage(0)
        setSize(item.sizes?.[0] || '')
        setMaterial(item.materials?.[0] || item.metal || '')
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Product not found'))
      .finally(() => setLoading(false))
  }, [id])

  const discount = useMemo(
    () => (product ? discountPercent(product.price, product.originalPrice) : 0),
    [product],
  )

  const images = product?.images?.length ? product.images : product ? [productImage(product)] : []

  if (loading) {
    return (
      <main className="product-page">
        <div className="container">
          <p>Loading product…</p>
        </div>
      </main>
    )
  }

  if (error || !product) {
    return (
      <main className="product-page">
        <div className="container">
          <p>{error || 'Product not found'}</p>
          <Link to="/" className="back-link">
            ← Back to home
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="product-page">
      <div className="container">
        <nav className="product-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to={`/category/${slugify(product.category)}`}>{product.category}</Link>
          <span>/</span>
          <span>{product.name}</span>
        </nav>

        <div className="product-layout">
          <div className="product-gallery">
            <div className="product-main-image">
              <img src={mediaUrl(images[activeImage] || '')} alt={product.name} />
            </div>
            {images.length > 1 && (
              <div className="product-thumbs">
                {images.map((image, index) => (
                  <button
                    key={image + index}
                    type="button"
                    className={index === activeImage ? 'is-active' : ''}
                    onClick={() => setActiveImage(index)}
                  >
                    <img src={mediaUrl(image)} alt="" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="product-info">
            <h1>{product.name}</h1>
            <p className="product-category-label">{product.category}</p>

            <div className="product-price-box">
              <div>
                <strong>{formatINR(product.price)}</strong>
                {discount > 0 && <span>{formatINR(product.originalPrice)}</span>}
              </div>
              {discount > 0 && <em>Save {discount}% off</em>}
            </div>

            <div className="product-sku">
              <p>Product details</p>
              <span>{product.sku || `UJ-${product.id}`}</span>
            </div>

            <div className="product-specs">
              <p>
                <span>Type</span>
                <strong>{product.metalType || '—'}</strong>
              </p>
              <p>
                <span>Metal</span>
                <strong>{product.metal}</strong>
              </p>
              <p>
                <span>Net weight</span>
                <strong>{product.netWeight || '—'}</strong>
              </p>
              <p>
                <span>Gross weight</span>
                <strong>{product.grossWeight || '—'}</strong>
              </p>
              {product.chainDetails && (
                <p>
                  <span>Chain</span>
                  <strong>{product.chainDetails}</strong>
                </p>
              )}
              {product.pendantDetails && (
                <p>
                  <span>Pendant</span>
                  <strong>{product.pendantDetails}</strong>
                </p>
              )}
              <p>
                <span>Exchange policy</span>
                <strong>3-day exchange</strong>
              </p>
            </div>

            {product.description && <p className="product-desc">{product.description}</p>}

            <label className="product-field">
              Select size
              <select value={size} onChange={(e) => setSize(e.target.value)}>
                {product.sizes.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <div className="product-field">
              <span>Select material</span>
              <div className="material-options">
                {product.materials.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={material === item ? 'is-active' : ''}
                    onClick={() => setMaterial(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="product-field">
              <span>Quantity</span>
              <div className="qty-control">
                <button type="button" onClick={() => setQty((v) => Math.max(1, v - 1))}>
                  −
                </button>
                <strong>{qty}</strong>
                <button type="button" onClick={() => setQty((v) => v + 1)}>
                  +
                </button>
              </div>
            </div>

            <div className="product-actions">
              <button
                type="button"
                className="btn btn-primary add-cart"
                onClick={() => {
                  addItem({
                    productId: product.id,
                    name: product.name,
                    category: product.category,
                    image: images[0] || '',
                    price: product.price,
                    size,
                    material,
                    qty,
                  })
                  setAdded(true)
                  window.setTimeout(() => setAdded(false), 1800)
                }}
              >
                {added ? 'Added' : 'Add to cart'}
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  addItem({
                    productId: product.id,
                    name: product.name,
                    category: product.category,
                    image: images[0] || '',
                    price: product.price,
                    size,
                    material,
                    qty,
                  })
                  navigate('/cart')
                }}
              >
                Buy now
              </button>
            </div>

            <ul className="product-assurances">
              <li>Complimentary insured shipping</li>
              <li>3-day exchange policy</li>
              <li>100% secure and certified</li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  )
}
