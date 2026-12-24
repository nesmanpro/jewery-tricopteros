import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { process } from '../lib/data.js'
import './Process.css'

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches

// la foto se abre desde un hexágono, la silueta de los granos del estuche
const GEM = 'polygon(50% 12%, 78% 31%, 78% 69%, 50% 88%, 22% 69%, 22% 31%)'
const OPEN = 'polygon(50% 0%, 100% 0%, 100% 100%, 50% 100%, 0% 100%, 0% 0%)'

const STEP = 1.45 // 1 de entrada + 0.45 de reposo para leer

// la sección queda fija y cada tarjeta sube hasta tapar la anterior
export default function Process() {
  const root = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray('.step')
      const media = cards.map((c) => c.querySelector('.step__media'))
      const shots = cards.map((c) => c.querySelector('.step__shot'))

      // la primera se abre mientras la sección llega a su sitio
      gsap
        .timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: root.current, start: 'top 70%', end: 'top top', scrub: true },
        })
        .fromTo(media[0], { clipPath: GEM }, { clipPath: OPEN }, 0)
        .fromTo(shots[0], { scale: 1.5 }, { scale: 1.12 }, 0)

      const tl = gsap.timeline({
        defaults: { ease: 'none', duration: 1 },
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: () => `+=${window.innerHeight * STEP * (cards.length - 1)}`,
          pin: true,
          scrub: true,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      })
      cards.slice(1).forEach((card, i) => {
        const at = i * STEP + 0.2
        const n = i + 1
        tl.from(card, { y: () => window.innerHeight, rotation: 7 }, at)
          .fromTo(media[n], { clipPath: GEM }, { clipPath: OPEN, duration: 0.6, ease: 'power1.inOut' }, at + 0.4)
          .fromTo(shots[n], { scale: 1.6 }, { scale: 1.12 }, at)
          // la que queda debajo retrocede
          .to(cards[i], { scale: 0.97, yPercent: -1.5 }, at)
      })
      tl.to({}, { duration: STEP * (cards.length - 1) - tl.duration() })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section className="process" id="proceso" ref={root} data-nav="green">
      <h2 className="process__heading script">Cuatro gestos entre el río y la vitrina</h2>
      <div className="process__stack">
        {process.map((step) => (
          <article className="step" key={step.n}>
            <h3 className="step__title display">{step.title}</h3>
            <span className="step__n display" aria-hidden>
              {step.n}
            </span>
            <p className="step__body">{step.body}</p>
            <div className="step__media">
              {step.video ? (
                <video
                  className="step__shot"
                  style={{ objectPosition: step.focus }}
                  src={step.video}
                  poster={step.image}
                  autoPlay={!REDUCED}
                  muted
                  loop
                  playsInline
                  aria-hidden
                />
              ) : (
                <img className="step__shot" style={{ objectPosition: step.focus }} src={step.image} alt="" />
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
