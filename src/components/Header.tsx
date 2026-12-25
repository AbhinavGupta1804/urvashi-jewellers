import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { navLinks } from '../data/content'
import './Header.css'

export default function Header() {
  const { count } = useCart()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  return (
    <>
      <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="header-top">
          <div className="container header-top-inner">
            <p>Hallmarked gold · Certified diamonds · Lifetime care</p>
          </div>
        </div>

        <div className="header-main">
          <div className="container header-main-inner">
            <button
              className="icon-btn menu-toggle"
              aria-label="Open menu"
              onClick={() => setMenuOpen(true)}
            >
              <span />
              <span />
              <span />
            </button>

            <button
              className="icon-btn search-toggle"
              aria-label="Search"
              onClick={() => setSearchOpen((v) => !v)}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
                <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.5" />
                <path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>

            <Link to="/" className="brand" aria-label="Urvashi Jewellers home">
              <span className="brand-mark">UJ</span>
              <span className="brand-text">
                <strong>Urvashi</strong>
                <em>Jewellers</em>
              </span>
            </Link>

            <div className="header-actions">
              <Link to="/" className="action-link">
                Wishlist
              </Link>
              <Link to="/cart" className="cart-link" aria-label="Cart">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path
                    d="M6 8h12l-1 11H7L6 8z"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M9 8V7a3 3 0 016 0v1"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
                <span>{count}</span>
              </Link>
            </div>
          </div>
        </div>

        <nav className="header-nav" aria-label="Primary">
          <div className="container">
            <ul>
              {navLinks.map((link) => (
                <li key={link}>
                  <Link
                    to={
                      link === 'All Jewellery'
                        ? '/category/all'
                        : `/category/${link.toLowerCase()}`
                    }
                  >
                    {link}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        <div className={`search-panel ${searchOpen ? 'is-open' : ''}`}>
          <div className="container search-panel-inner">
            <input
              type="search"
              placeholder="Search gold necklace, diamond rings, mangalsutra..."
              aria-label="Search jewellery"
            />
            <button className="btn btn-primary" onClick={() => setSearchOpen(false)}>
              Search
            </button>
          </div>
        </div>
      </header>

      <div
        className={`mobile-menu ${menuOpen ? 'is-open' : ''}`}
        aria-hidden={!menuOpen}
        onClick={() => setMenuOpen(false)}
      >
        <div
          className="mobile-menu-panel"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="mobile-menu-head">
            <span>Menu</span>
            <button type="button" aria-label="Close menu" onClick={() => setMenuOpen(false)}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <ul>
            {navLinks.map((link) => (
              <li key={link}>
                <Link
                  to={
                    link === 'All Jewellery'
                      ? '/category/all'
                      : `/category/${link.toLowerCase()}`
                  }
                  onClick={() => setMenuOpen(false)}
                >
                  {link}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mobile-menu-cta">
            <Link
              to="/#experience"
              className="btn btn-primary"
              onClick={() => setMenuOpen(false)}
            >
              Talk to Expert
            </Link>
          </div>
        </div>
      </div>
    </>
  )
}
