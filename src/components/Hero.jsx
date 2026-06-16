import { Suspense, lazy, useEffect, useRef } from 'react'
import gsap from 'gsap'
import './Hero.css'

const CaddisScene = lazy(() => import('../three/CaddisScene.jsx'))

export default function Hero({ ready }) {
  const root = useRef(null)

  useEffect(() => {
    if (!ready) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.1 })
      tl.to('.hero__title .mask > span', {
        y: '0%',
        duration: 1.3,
        ease: 'expo.out',
        stagger: 0.12,
      })
        .to(
          '.hero__sub, .hero__cta, .hero__scroll, .hero__corner',
          { y: 0, opacity: 1, duration: 1, ease: 'power3.out', stagger: 0.1 },
          '-=0.8'
        )
        .fromTo(
          '.hero__canvas',
          { opacity: 0, scale: 1.08 },
          { opacity: 1, scale: 1, duration: 1.6, ease: 'power2.out' },
          0
        )
    }, root)
    return () => ctx.revert()
  }, [ready])

  return (
    <section className="hero" id="top" ref={root} data-theme="dark">
      <div className="hero__canvas">
        <Suspense fallback={null}>{ready && <CaddisScene />}</Suspense>
      </div>

      <div className="hero__grain" aria-hidden />

      <div className="hero__corner hero__corner--tl">
        <span className="eyebrow">Trichoptera · Caddisfly</span>
      </div>
      <div className="hero__corner hero__corner--tr">
        <span>41.9°N · río vivo</span>
      </div>

      <div className="hero__content">
        <h1 className="hero__title display">
          <span className="mask">
            <span>
              Joyas que <em>teje</em>
            </span>
          </span>
          <span className="mask">
            <span>la naturaleza</span>
          </span>
        </h1>

        <p className="hero__sub">
          Larvas de tricóptero construyen su refugio con el oro, la plata y las
          piedras preciosas que les ofrecemos. Cada pieza es una colaboración
          irrepetible entre el instinto y lo precioso.
        </p>

        <div className="hero__cta">
          <a className="btn btn--solid" href="#coleccion" data-cursor>
            Ver la colección
          </a>
          <a className="btn" href="#proceso" data-cursor>
            Cómo nace una joya
          </a>
        </div>
      </div>

      <a className="hero__scroll" href="#manifiesto" data-cursor>
        <span>Desliza</span>
        <span className="hero__scroll-line" />
      </a>
    </section>
  )
}
