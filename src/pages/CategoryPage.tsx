import { useEffect, useMemo, useState, type MouseEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { categories } from '../data/content'
import { useCart } from '../context/CartContext'
import { useProducts } from '../context/ProductsContext'
import {
  categoryFromSlug,
  discountPercent,
  formatINR,
  getCategoryCounts,
  matchesMetal,
  metalFromSlug,
  productImage,
} from '../data/products'
import { mediaUrl } from '../lib/api'
import type { Product } from '../types/product'
import './CategoryPage.css'

type SortOption = 'newest' | 'price-asc' | 'price-desc' | 'name'

const PRICE_MAX = 400000

export default function CategoryPage() {
  const { slug } = useParams()
  const activeCategory = categoryFromSlug(slug)
  const activeMetal = metalFromSlug(slug)
  const { products, loading, error } = useProducts()
  const { addItem } = useCart()
  const [addedId, setAddedId] = useState<number | null>(null)
  const counts = useMemo(() => getCategoryCounts(products), [products])

  function handleAddToCart(product: Product, event: MouseEvent) {
    event.preventDefault()
    event.stopPropagation()
    addItem({
      productId: product.id,
      name: product.name,
      category: product.category,
      image: productImage(product),
      price: product.price,
      size: product.sizes?.[0] || 'Free Size',
      material: product.materials?.[0] || product.metal || 'Yellow Gold',
      qty: 1,
    })
    setAddedId(product.id)
    window.setTimeout(() => setAddedId((current) => (current === product.id ? null : current)), 1600)
  }

  const [selectedCategory, setSelectedCategory] = useState(
    activeCategory?.name ?? 'All Categories',
  )
  const [sidebarQuery, setSidebarQuery] = useState('')
  const [mainQuery, setMainQuery] = useState('')
  const [priceMax, setPriceMax] = useState(PRICE_MAX)
  const [sortBy, setSortBy] = useState<SortOption>('newest')
  const [filtersOpen, setFiltersOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth > 900 : false,
  )

  function handleCategorySelect(categoryName: string) {
    setSelectedCategory(categoryName)
    if (typeof window !== 'undefined' && window.innerWidth <= 900) {
      setFiltersOpen(false)
      if (window.scrollY > 100) {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    }
  }

  useEffect(() => {
    setSelectedCategory(activeCategory?.name ?? 'All Categories')
    if (typeof window !== 'undefined' && window.innerWidth <= 900) {
      setFiltersOpen(false)
    }
  }, [activeCategory?.name])

  const filtered = useMemo(() => {
    const query = (mainQuery || sidebarQuery).trim().toLowerCase()

    let list: Product[] = products.filter((product) => {
      const categoryMatch =
        selectedCategory === 'All Categories' || product.category === selectedCategory
      const metalMatch = !activeMetal || matchesMetal(product, activeMetal)
      const priceMatch = product.price <= priceMax
      const searchMatch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        product.metal.toLowerCase().includes(query)

      return categoryMatch && metalMatch && priceMatch && searchMatch
    })

    list = [...list].sort((a, b) => {
      switch (sortBy) {
        case 'price-asc':
          return a.price - b.price
        case 'price-desc':
          return b.price - a.price
        case 'name':
          return a.name.localeCompare(b.name)
        case 'newest':
        default:
          return (b.updatedAt || b.createdAt) - (a.updatedAt || a.createdAt)
      }
    })

    return list
  }, [products, selectedCategory, activeMetal, sidebarQuery, mainQuery, priceMax, sortBy])

  const title = activeMetal
    ? `${activeMetal[0].toUpperCase()}${activeMetal.slice(1)} Collection`
    : selectedCategory === 'All Categories'
      ? 'All Jewellery Collection'
      : `${selectedCategory} Collection`

  return (
    <main className="category-page">
      <div className="container category-page-inner">
        <div className="category-page-header">
          <Link to="/" className="back-link">
            ← Back to home
          </Link>
          <h1>{title}</h1>
          <p>Browse our exclusive catalog</p>
        </div>

        <div className="category-layout">
          <aside className={`filter-panel${filtersOpen ? '' : ' is-collapsed'}`}>
            <button
              type="button"
              className="filter-heading"
              aria-expanded={filtersOpen}
              onClick={() => setFiltersOpen((open) => !open)}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path
                  d="M4 6h16M7 12h10M10 18h4"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
              <h2>Filters</h2>
              <svg
                className="filter-chevron"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden
              >
                <path
                  d="M6 9l6 6 6-6"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            <div className="filter-body" aria-hidden={!filtersOpen}>
              <div className="filter-body-inner">
                <div className="filter-block">
              <h3>Categories</h3>
              <ul className="filter-categories">
                <li>
                  <label>
                    <input
                      type="radio"
                      name="category"
                      checked={selectedCategory === 'All Categories'}
                      onChange={() => handleCategorySelect('All Categories')}
                    />
                    <span>All Categories</span>
                    <em>{products.length}</em>
                  </label>
                </li>
                {categories.map((category) => (
                  <li key={category.name}>
                    <label>
                      <input
                        type="radio"
                        name="category"
                        checked={selectedCategory === category.name}
                        onChange={() => handleCategorySelect(category.name)}
                      />
                      <span>{category.name}</span>
                      <em>{counts.get(category.name) ?? 0}</em>
                    </label>
                  </li>
                ))}
              </ul>
            </div>

            <div className="filter-block">
              <h3>Search</h3>
              <div className="filter-search">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.5" />
                  <path
                    d="M20 20l-3.5-3.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
                <input
                  type="search"
                  placeholder="Search products..."
                  value={sidebarQuery}
                  onChange={(e) => setSidebarQuery(e.target.value)}
                  aria-label="Filter search"
                />
              </div>
            </div>

            <div className="filter-block">
              <h3>Price Range</h3>
              <div className="price-range">
                <input
                  type="range"
                  min={10000}
                  max={PRICE_MAX}
                  step={5000}
                  value={priceMax}
                  onChange={(e) => setPriceMax(Number(e.target.value))}
                  aria-label="Maximum price"
                />
                <div className="price-range-labels">
                  <span>₹10,000</span>
                  <strong>Up to {formatINR(priceMax)}</strong>
                </div>
              </div>
            </div>
              </div>
            </div>
          </aside>

          <section className="catalog-panel">
            <div className="catalog-search">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.5" />
                <path
                  d="M20 20l-3.5-3.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
              <input
                type="search"
                placeholder="Search by name, category, or description..."
                value={mainQuery}
                onChange={(e) => setMainQuery(e.target.value)}
                aria-label="Search catalogue"
              />
            </div>

            <div className="catalog-toolbar">
              <p>
                <strong>{filtered.length}</strong> products found
              </p>
              <label className="sort-control">
                <span>Sort by:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                >
                  <option value="newest">Newest First</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="name">Name A–Z</option>
                </select>
              </label>
            </div>

            {loading && <p className="catalog-empty">Loading products…</p>}
            {error && <p className="catalog-empty">{error}</p>}

            {!loading && !error && filtered.length === 0 ? (
              <div className="catalog-empty">
                <p>No products match your filters.</p>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => {
                    setSelectedCategory(activeCategory?.name ?? 'All Categories')
                    setSidebarQuery('')
                    setMainQuery('')
                    setPriceMax(PRICE_MAX)
                  }}
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="catalog-grid">
                {filtered.map((product) => {
                  const discount = discountPercent(product.price, product.originalPrice)
                  const justAdded = addedId === product.id
                  return (
                    <article key={product.id} className="catalog-card">
                      <div className="catalog-card-media">
                        <Link to={`/product/${product.id}`} className="catalog-card-image">
                          {discount > 0 && <span className="discount-badge">-{discount}%</span>}
                          <img
                            src={mediaUrl(productImage(product))}
                            alt={product.name}
                            loading="lazy"
                          />
                        </Link>
                        <button
                          type="button"
                          className={`catalog-add-btn ${justAdded ? 'is-added' : ''}`}
                          onClick={(event) => handleAddToCart(product, event)}
                        >
                          {justAdded ? 'Added' : 'Add to cart'}
                        </button>
                      </div>
                      <div className="catalog-card-body">
                        <p className="catalog-card-category">{product.category}</p>
                        <h3>
                          <Link to={`/product/${product.id}`}>{product.name}</Link>
                        </h3>
                        <p className="catalog-card-metal">
                          {product.metal}
                          {product.netWeight ? ` · Net ${product.netWeight}` : ''}
                          {product.grossWeight ? ` · Gross ${product.grossWeight}` : ''}
                        </p>
                        <div className="catalog-card-price">
                          <strong>{formatINR(product.price)}</strong>
                          {discount > 0 && <span>{formatINR(product.originalPrice)}</span>}
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  )
}
