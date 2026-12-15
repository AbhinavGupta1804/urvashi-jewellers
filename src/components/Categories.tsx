import { Link } from 'react-router-dom'
import { categories } from '../data/content'
import { slugify } from '../data/products'
import './Categories.css'

export default function Categories() {
  return (
    <section className="section categories" id="categories">
      <div className="container">
        <div className="section-head reveal">
          <p className="section-eyebrow">Find your perfect match</p>
          <h2 className="section-title">Shop by Categories</h2>
          <p className="section-sub">
            From everyday gold to bridal diamonds — explore jewellery made for every occasion.
          </p>
        </div>

        <div className="category-rail reveal">
          {categories.map((category) => (
            <Link
              key={category.name}
              to={`/category/${slugify(category.name)}`}
              className="category-item"
            >
              <div className="category-image">
                <img src={category.image} alt={category.name} loading="lazy" />
              </div>
              <span>{category.name}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
