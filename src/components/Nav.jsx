import { useEffect, useRef } from 'react'
import { scrollToSection } from '../lib/scroll.js'
import './Nav.css'

const links = [
  { label: 'El proceso', href: '#proceso' },
  { label: 'Tienda', href: '#coleccion' },
  { label: 'Filosofía', href: '#manifiesto' },
]

export default function Nav({ count, onCart }) {
  const root = useRef(null)

  // toma los colores de la sección que tiene debajo
  useEffect(() => {
    const sections = [...document.querySelectorAll('[data-nav]')]
    const paint = () => {
      const under = sections.find((el) => {
        const r = el.getBoundingClientRect()
        return r.top <= 36 && r.bottom > 36
      })
      if (!under) return
      root.current.style.color = `var(--${under.dataset.nav})`
      root.current.style.backgroundColor = getComputedStyle(under).backgroundColor
    }
    paint()
    window.addEventListener('scroll', paint, { passive: true })
    window.addEventListener('resize', paint)
    return () => {
      window.removeEventListener('scroll', paint)
      window.removeEventListener('resize', paint)
    }
  }, [])

  const go = (e, href) => {
    e.preventDefault()
    scrollToSection(href)
  }

  return (
    <header className="nav" ref={root}>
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
      <div className="nav__end">
        <a className="nav__weave" href="#taller" onClick={(e) => go(e, '#taller')}>
          Teje el tuyo
        </a>
        <button
          className="nav__cart"
          type="button"
          onClick={onCart}
          aria-label={`Carrito, ${count} ${count === 1 ? 'pieza' : 'piezas'}`}
        >
          <span className="nav__cart-word">Carrito</span>
          <span className="nav__count">{count}</span>
        </button>
      </div>
    </header>
  )
}
