import { Suspense, lazy, useRef } from 'react'
import { useInView } from '../hooks/useInView.js'
import './Hero.css'

const CaddisScene = lazy(() => import('../three/CaddisScene.jsx'))

export default function Hero() {
  const root = useRef(null)
  const inView = useInView(root) // en pausa fuera de pantalla

  return (
    <section className="hero" id="top" ref={root} data-nav="green" data-stage>
      <div className="hero__canvas">
        <Suspense fallback={null}>
          <CaddisScene active={inView} />
        </Suspense>
      </div>

      {/* la escena se encaja en el hueco que deja este bloque */}
      <div className="hero__content" data-fit>
        <h1 className="hero__title">
          <span className="display">
            Joyas <span className="hero__break">que teje</span>
          </span>
          <span className="hero__script script">la naturaleza</span>
        </h1>

        <div className="hero__foot">
          <p className="hero__sub">
            Las larvas de tricóptero construyen su estuche con el oro, las perlas y las piedras que
            les damos. Cada una lo hace a su manera.
          </p>
          <div className="hero__cta">
            <a className="btn btn--solid" href="#coleccion">
              Ver la colección
            </a>
            <a className="btn" href="#proceso">
              Cómo nace una joya
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
