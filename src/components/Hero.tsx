import './Hero.css'

export default function Hero() {
  return (
    <section className="hero" id="top" aria-label="Urvashi Jewellers hero">
      <div className="hero-media" aria-hidden="true">
        <img
          src="https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=2000&q=85"
          alt=""
        />
        <div className="hero-veil" />
      </div>

      <div className="hero-content">
        <p className="hero-brand">Urvashi Jewellers</p>
        <h1>Jewellery for every moment you hold dear</h1>
        <p className="hero-support">
          Gold, diamonds and bridal designs crafted with purity you can trust.
        </p>
        <div className="hero-actions">
          <a href="#categories" className="btn btn-primary">
            Shop Collections
          </a>
          <a href="#experience" className="btn btn-ghost">
            Visit Store
          </a>
        </div>
      </div>
    </section>
  )
}
