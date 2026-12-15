import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import Hero from '../components/Hero'
import Categories from '../components/Categories'
import Trending from '../components/Trending'
import Assurance from '../components/Assurance'
import Experience from '../components/Experience'
import { useReveal } from '../hooks/useReveal'

export default function HomePage() {
  useReveal()
  const { hash } = useLocation()

  useEffect(() => {
    if (!hash) return
    const id = hash.replace('#', '')
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [hash])

  return (
    <main>
      <Hero />
      <Categories />
      <Trending />
      <Assurance />
      <Experience />
    </main>
  )
}
