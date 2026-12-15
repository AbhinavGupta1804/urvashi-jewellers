import { collections, occasions } from '../data/content'
import './Collections.css'

export default function Collections() {
  return (
    <section className="section collections" id="collections">
      <div className="container">
        <div className="section-head reveal">
          <p className="section-eyebrow">Urvashi world</p>
          <h2 className="section-title">A companion for every occasion</h2>
          <p className="section-sub">
            Explore curated edits for weddings, daily wear, gold classics and diamond sparkle.
          </p>
        </div>

        <div className="occasion-row reveal">
          {occasions.map((item) => (
            <a key={item.name} href="#trending" className="occasion-card">
              <img src={item.image} alt={item.name} loading="lazy" />
              <span>{item.name}</span>
            </a>
          ))}
        </div>

        <div className="collection-spotlight">
          {collections.map((item, index) => (
            <article
              key={item.title}
              className={`spotlight-card reveal ${index === 0 ? 'is-featured' : ''}`}
              style={{ transitionDelay: `${index * 90}ms` }}
            >
              <img src={item.image} alt={item.title} loading="lazy" />
              <div className="spotlight-copy">
                <h3>{item.title}</h3>
                <p>{item.subtitle}</p>
                <a href="#experience" className="btn btn-ghost">
                  Explore
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
