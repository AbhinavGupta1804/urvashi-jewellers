import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { formatINR } from '../data/products'
import { mediaUrl } from '../lib/api'
import './CartPage.css'

export default function CartPage() {
  const { items, count, subtotal, updateQty, removeItem } = useCart()

  return (
    <main className="cart-page">
      <div className="container">
        <div className="cart-header">
          <p className="section-eyebrow">Your bag</p>
          <h1>Your Selection</h1>
          <p>{count} item{count === 1 ? '' : 's'} ready for consultation</p>
        </div>

        {items.length === 0 ? (
          <div className="cart-empty">
            <p>Your cart is empty.</p>
            <Link to="/category/earrings" className="btn btn-primary">
              Continue browsing
            </Link>
          </div>
        ) : (
          <div className="cart-layout">
            <section className="cart-list">
              {items.map((item) => (
                <article key={item.key} className="cart-item">
                  <Link to={`/product/${item.productId}`} className="cart-item-media">
                    <img src={mediaUrl(item.image)} alt={item.name} />
                  </Link>
                  <div className="cart-item-info">
                    <h2>{item.name}</h2>
                    <p>
                      Size: {item.size} · Material: {item.material}
                    </p>
                    <strong>{formatINR(item.price)}</strong>
                  </div>
                  <div className="cart-item-actions">
                    <div className="cart-qty">
                      <button type="button" onClick={() => updateQty(item.key, item.qty - 1)}>
                        −
                      </button>
                      <span>{item.qty}</span>
                      <button type="button" onClick={() => updateQty(item.key, item.qty + 1)}>
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className="cart-remove"
                      aria-label={`Remove ${item.name}`}
                      onClick={() => removeItem(item.key)}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                        <path
                          d="M5 7h14M10 11v6M14 11v6M9 7l1-2h4l1 2m-8 0l1 12h8l1-12"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                  </div>
                </article>
              ))}
            </section>

            <aside className="cart-summary">
              <h2>Selection Summary</h2>
              <div className="summary-row">
                <span>Items ({count})</span>
                <strong>{formatINR(subtotal)}</strong>
              </div>
              <div className="summary-total">
                <span>Total Value</span>
                <strong>{formatINR(subtotal)}</strong>
              </div>
              <Link to="/checkout" className="btn btn-primary summary-cta">
                Proceed to Checkout
              </Link>
              <Link to="/category/earrings" className="continue-link">
                Continue browsing
              </Link>
            </aside>
          </div>
        )}
      </div>
    </main>
  )
}
