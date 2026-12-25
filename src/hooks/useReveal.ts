import { useEffect } from 'react'

function isInView(node: HTMLElement) {
  const rect = node.getBoundingClientRect()
  const vh = window.innerHeight || document.documentElement.clientHeight
  return rect.top < vh * 0.92 && rect.bottom > 0
}

export function useReveal() {
  useEffect(() => {
    const reveal = (node: Element) => {
      node.classList.add('visible')
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            reveal(entry.target)
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.01, rootMargin: '0px 0px -8% 0px' },
    )

    const watch = (node: HTMLElement) => {
      if (node.classList.contains('visible')) return
      if (node.dataset.revealObserved === '1') return
      node.dataset.revealObserved = '1'

      if (isInView(node)) {
        reveal(node)
        return
      }

      observer.observe(node)
    }

    const scan = () => {
      document.querySelectorAll<HTMLElement>('.reveal:not(.visible)').forEach(watch)
    }

    scan()
    const mutation = new MutationObserver(scan)
    mutation.observe(document.body, { childList: true, subtree: true })

    const onScrollOrResize = () => scan()
    window.addEventListener('scroll', onScrollOrResize, { passive: true })
    window.addEventListener('resize', onScrollOrResize)

    // Safety: never leave content permanently invisible
    const fallback = window.setTimeout(() => {
      document.querySelectorAll<HTMLElement>('.reveal:not(.visible)').forEach(reveal)
    }, 1200)

    return () => {
      observer.disconnect()
      mutation.disconnect()
      window.removeEventListener('scroll', onScrollOrResize)
      window.removeEventListener('resize', onScrollOrResize)
      window.clearTimeout(fallback)
    }
  }, [])
}
