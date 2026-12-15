import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { formatINR } from '../data/products'
import './CheckoutPage.css'

type FormState = {
  fullName: string
  email: string
  phone: string
  address: string
  city: string
  zip: string
  paymentMethod: string
}

const initialForm: FormState = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  zip: '',
  paymentMethod: 'Pay directly to seller',
}

export default function CheckoutPage() {
  const navigate = useNavigate()
  const { items, count, subtotal, gst, total, clearCart } = useCart()
  const [form, setForm] = useState<FormState>(initialForm)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  if (!items.length && !success) {
    return <Navigate to="/cart" replace />
  }

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: form,
          items: items.map((item) => ({
            productId: item.productId,
            name: item.name,
            category: item.category,
            size: item.size,
            material: item.material,
            qty: item.qty,
            price: item.price,
            lineTotal: item.price * item.qty,
          })),
          totals: {
            itemCount: count,
            subtotal,
            shipping: 0,
            gst,
            total,
          },
        }),
      })

      const data = await response.json().catch(() => ({}))
      if (!response.ok) {
        throw new Error(data.error || 'Checkout failed')
      }

      clearCart()
      setSuccess(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout failed')
    } finally {
      setSubmitting(false)
    }
  }

  if (success) {
    return (
      <main className="checkout-page">
        <div className="container checkout-success">
          <p className="section-eyebrow">Order received</p>
          <h1>Thank you</h1>
          <p>
            Your consultation request has been saved. Our team will contact you on WhatsApp /
            phone shortly.
          </p>
          <div className="checkout-success-actions">
            <Link to="/" className="btn btn-primary">
              Back to home
            </Link>
            <button type="button" className="btn btn-outline" onClick={() => navigate('/category/earrings')}>
              Continue browsing
            </button>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="checkout-page">
      <div className="container">
        <div className="checkout-header">
          <p className="section-eyebrow">Secure checkout</p>
          <h1>Secure WhatsApp Consultation</h1>
        </div>

        <form className="checkout-layout" onSubmit={onSubmit}>
          <div className="checkout-main">
            <section className="checkout-card">
              <h2>
                <span>1</span> Delivery Details
              </h2>
              <div className="checkout-grid">
                <label className="full">
                  Full name *
                  <input
                    required
                    value={form.fullName}
                    onChange={(e) => updateField('fullName', e.target.value)}
                  />
                </label>
                <label>
                  Email *
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                  />
                </label>
                <label>
                  Phone *
                  <input
                    required
                    value={form.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                  />
                </label>
                <label className="full">
                  Shipping address *
                  <textarea
                    required
                    rows={4}
                    value={form.address}
                    onChange={(e) => updateField('address', e.target.value)}
                  />
                </label>
                <label>
                  City *
                  <input
                    required
                    value={form.city}
                    onChange={(e) => updateField('city', e.target.value)}
                  />
                </label>
                <label>
                  Zip code *
                  <input
                    required
                    value={form.zip}
                    onChange={(e) => updateField('zip', e.target.value)}
                  />
                </label>
              </div>
            </section>

            <section className="checkout-card">
              <h2>
                <span>2</span> Payment Method
              </h2>
              <label className="payment-option">
                <input
                  type="radio"
                  name="payment"
                  checked={form.paymentMethod === 'Pay directly to seller'}
                  onChange={() => updateField('paymentMethod', 'Pay directly to seller')}
                />
                <div>
                  <strong>Pay directly to seller</strong>
                  <p>Seller will contact you with details.</p>
                </div>
              </label>
            </section>
          </div>

          <aside className="checkout-summary">
            <h2>Order Summary</h2>
            <ul className="checkout-items">
              {items.map((item) => (
                <li key={item.key}>
                  <div>
                    <strong>{item.name}</strong>
                    <p>
                      Qty: {item.qty} · Size: {item.size} · Material: {item.material}
                    </p>
                  </div>
                  <span>{formatINR(item.price * item.qty)}</span>
                </li>
              ))}
            </ul>

            <div className="checkout-totals">
              <div>
                <span>Subtotal</span>
                <strong>{formatINR(subtotal)}</strong>
              </div>
              <div>
                <span>Shipping</span>
                <em>Free</em>
              </div>
              <div>
                <span>G.S.T (3%)</span>
                <strong>{formatINR(gst)}</strong>
              </div>
            </div>

            <div className="checkout-grand">
              <span>Total</span>
              <strong>{formatINR(total)}</strong>
            </div>

            {error && <p className="checkout-error">{error}</p>}

            <button className="btn btn-primary summary-cta" type="submit" disabled={submitting}>
              {submitting ? 'Saving…' : 'Checkout'}
            </button>
            <p className="checkout-secure">Your payment is 100% secure</p>
            <Link to="/cart" className="continue-link">
              Back to cart
            </Link>
          </aside>
        </form>
      </div>
    </main>
  )
}
