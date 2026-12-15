import { Link } from 'react-router-dom'
import './Footer.css'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <p className="footer-logo">Urvashi Jewellers</p>
          <p>
            Timeless gold, diamond and bridal jewellery — crafted with purity, care and
            craftsmanship you can trust.
          </p>
        </div>

        <div>
          <h4>Shop</h4>
          <ul>
            <li>
              <Link to="/#categories">All Jewellery</Link>
            </li>
            <li>
              <Link to="/category/earrings">Gold</Link>
            </li>
            <li>
              <Link to="/category/finger-rings">Diamond</Link>
            </li>
            <li>
              <Link to="/#categories">Wedding</Link>
            </li>
          </ul>
        </div>

        <div>
          <h4>Help</h4>
          <ul>
            <li>
              <Link to="/#experience">Store Locator</Link>
            </li>
            <li>
              <Link to="/#experience">Book Appointment</Link>
            </li>
            <li>
              <Link to="/#assurance">Purity Guarantee</Link>
            </li>
            <li>
              <Link to="/#assurance">Exchange Program</Link>
            </li>
          </ul>
        </div>

        <div>
          <h4>Contact</h4>
          <ul>
            <li>care@urvashijewellers.com</li>
            <li>+91 86028 55230</li>
            <li>Mon–Sat · 10am–8pm</li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <p>© {new Date().getFullYear()} Urvashi Jewellers. All rights reserved.</p>
          <p>Hallmarked · Certified · Trusted</p>
        </div>
      </div>
    </footer>
  )
}
