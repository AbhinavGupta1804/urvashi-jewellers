import { assurance } from '../data/content'
import './Assurance.css'

export default function Assurance() {
  return (
    <section className="section assurance" id="assurance">
      <div className="assurance-shell">
        <div className="container assurance-grid">
          <div className="assurance-intro reveal">
            <p className="section-eyebrow">Urvashi assurance</p>
            <h2 className="section-title">Crafted by experts, cherished by you</h2>
            <p className="section-sub assurance-copy">
              Trusted for precious moments — jewellery with purity, transparency and care that lasts
              a lifetime.
            </p>
            <a href="#experience" className="btn btn-primary">
              Explore Now
            </a>
          </div>

          <div className="assurance-list">
            {assurance.map((item, index) => (
              <article
                key={item.title}
                className="assurance-item reveal"
                style={{ transitionDelay: `${index * 70}ms` }}
              >
                <span>{String(index + 1).padStart(2, '0')}</span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
