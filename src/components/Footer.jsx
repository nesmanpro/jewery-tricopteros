import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './Footer.css'

export default function Footer() {
  const root = useRef(null)
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to('.footer__big .mask > span', {
        y: '0%',
        duration: 1.3,
        ease: 'expo.out',
        stagger: 0.08,
        scrollTrigger: { trigger: '.footer__cta', start: 'top 80%' },
      })
    }, root)
    return () => ctx.revert()
  }, [])

  const submit = (e) => {
    e.preventDefault()
    if (!email) return
    setSent(true)
  }

  return (
    <footer className="footer" ref={root} data-theme="dark">
      <div className="footer__cta">
        <span className="eyebrow">Lista de espera</span>
        <h2 className="footer__big display">
          <span className="mask">
            <span>Reserva una</span>
          </span>
          <span className="mask">
            <span>
              joya <em>viva</em>
            </span>
          </span>
        </h2>

        <form className="footer__form" onSubmit={submit}>
          {!sent ? (
            <>
              <input
                type="email"
                required
                placeholder="tu@correo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <button className="btn btn--solid" type="submit" data-cursor>
                Unirme
              </button>
            </>
          ) : (
            <p className="footer__thanks">
              Gracias. Te avisaremos cuando una larva termine su próxima obra. ✦
            </p>
          )}
        </form>
      </div>

      <div className="footer__grid">
        <div className="footer__col footer__col--brand">
          <span className="footer__logo">AURELIA</span>
          <p>Joyería viva tejida por tricópteros. Hecho con respeto por el río.</p>
        </div>
        <nav className="footer__col">
          <span className="footer__label">Explorar</span>
          <a href="#proceso">El proceso</a>
          <a href="#coleccion">Colección</a>
          <a href="#manifiesto">Filosofía</a>
        </nav>
        <nav className="footer__col">
          <span className="footer__label">Social</span>
          <a href="#" data-cursor>Instagram</a>
          <a href="#" data-cursor>Behance</a>
          <a href="#" data-cursor>Journal</a>
        </nav>
        <nav className="footer__col">
          <span className="footer__label">Estudio</span>
          <a href="#" data-cursor>atelier@aurelia.eco</a>
          <a href="#" data-cursor>+34 600 000 000</a>
        </nav>
      </div>

      <div className="footer__base">
        <span>© 2026 AURELIA — Todas las piezas son únicas.</span>
        <span>Diseñado para flotar · Made by nature</span>
      </div>
    </footer>
  )
}
