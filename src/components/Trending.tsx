import { Link } from 'react-router-dom'
import { useProducts } from '../context/ProductsContext'
import { formatINR, productImage } from '../data/products'
import { mediaUrl } from '../lib/api'
import './Trending.css'

export default function Trending() {
  const { products, loading } = useProducts()
  const trending = products.filter((product) => product.trending)

  return (
    <section className="section trending" id="trending">
      <div className="container">
        <div className="section-head reveal">
          <p className="section-eyebrow">Trending now</p>
          <h2 className="section-title">Jewellery everyone’s eyeing</h2>
          <p className="section-sub">
            New arrivals and bestsellers chosen for craft, purity and everyday elegance.
          </p>
        </div>

        <div className="product-grid">
          {loading && <p>Loading products…</p>}
          {!loading && trending.length === 0 && (
            <p className="section-sub">Mark products as Trending in Admin to show them here.</p>
          )}
          {!loading &&
            trending.map((product, index) => (
              <article
                key={product.id}
                className="product-card"
                style={{ animationDelay: `${index * 80}ms` }}
              >
                <Link to={`/product/${product.id}`} className="product-media">
                  <img
                    src={mediaUrl(productImage(product))}
                    alt={product.name}
                    loading="lazy"
                  />
                </Link>
                <div className="product-body">
                  <h3>{product.name}</h3>
                  <p>
                    {product.metal}
                    {product.netWeight ? ` · Net ${product.netWeight}` : ''}
                    {product.grossWeight ? ` · Gross ${product.grossWeight}` : ''}
                  </p>
                  <div className="product-meta">
                    <strong>{formatINR(product.price)}</strong>
                    <Link to={`/product/${product.id}`}>View</Link>
                  </div>
                </div>
              </article>
            ))}
        </div>

        <div className="trending-cta reveal">
          <Link to="/category/earrings" className="btn btn-outline">
            View All Jewellery
          </Link>
        </div>
      </div>
    </section>
  )
}
