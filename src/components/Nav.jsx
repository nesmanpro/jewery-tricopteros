import { useEffect, useState } from 'react'
import './Nav.css'

const links = [
  { label: 'El proceso', href: '#proceso' },
  { label: 'Colección', href: '#coleccion' },
  { label: 'Filosofía', href: '#manifiesto' },
]

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const go = (e, href) => {
    e.preventDefault()
    const el = document.querySelector(href)
    if (el && window.__lenis) window.__lenis.scrollTo(el, { offset: -20 })
    else el?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <header className={`nav ${scrolled ? 'is-scrolled' : ''}`}>
      <a className="nav__brand" href="#top" onClick={(e) => go(e, '#top')}>
        AURELIA
      </a>
      <nav className="nav__links">
        {links.map((l) => (
          <a key={l.href} href={l.href} onClick={(e) => go(e, l.href)}>
            {l.label}
          </a>
        ))}
      </nav>
      <a className="nav__cart" href="#coleccion" onClick={(e) => go(e, '#coleccion')}>
        Atelier <span>(6)</span>
      </a>
    </header>
  )
}
