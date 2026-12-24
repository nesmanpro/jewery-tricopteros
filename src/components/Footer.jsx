import { useState } from 'react'
import { describe } from '../lib/materials.js'
import Emblem from './Emblem.jsx'
import Facets from './Facets.jsx'
import './Footer.css'

export default function Footer({ code }) {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)

  const lead = code
    ? `Le daremos ${describe(code)} a una larva, en tu orden. Lo que haga con ello es cosa suya.`
    : 'Te escribimos cuando una larva termine la próxima pieza.'

  const submit = (e) => {
    e.preventDefault()
    setSent(true)
  }

  return (
    <footer className="footer" data-nav="cream">
      <div className="footer__cta" id="reserva">
        <h2 className="footer__big">
          <span className="display">Reserva</span>
          <span className="footer__script script">{code ? 'tu estuche' : 'una joya viva'}</span>
        </h2>
        {code && <Emblem code={code} className="footer__emblem" />}
        <p className="footer__lead">
          {lead}
        </p>

        <form className="footer__form" onSubmit={submit}>
          {!sent ? (
            <>
              <input
                type="email"
                required
                placeholder="tu@correo.com"
                aria-label="Correo electrónico"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <button className="btn btn--solid" type="submit">
                {code ? 'Reservar' : 'Avisadme'}
              </button>
            </>
          ) : (
            <p className="footer__thanks">{code ? 'Reservado. Te escribiremos por correo.' : 'Apuntado. Te avisaremos por correo.'}</p>
          )}
        </form>
      </div>

      <Facets a="var(--green)" b="var(--moss)" />

      <div className="footer__info">
        <div className="footer__grid">
          <div className="footer__col footer__col--brand">
            <span className="footer__logo">AURELIA</span>
            <p>Joyería viva tejida por tricópteros.</p>
          </div>
          <nav className="footer__col">
            <span className="footer__label">Explorar</span>
            <a href="#proceso">El proceso</a>
            <a href="#coleccion">Tienda</a>
            <a href="#taller">Teje el tuyo</a>
            <a href="#manifiesto">Filosofía</a>
          </nav>
          <nav className="footer__col">
            <span className="footer__label">Social</span>
            <a href="#">Instagram</a>
            <a href="#">Behance</a>
            <a href="#">Journal</a>
          </nav>
          <nav className="footer__col">
            <span className="footer__label">Estudio</span>
            <a href="#">atelier@aurelia.eco</a>
            <a href="#">+34 600 000 000</a>
          </nav>
        </div>
        <div className="footer__base">© 2026 Aurelia</div>
      </div>
    </footer>
  )
}
