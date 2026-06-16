import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './Manifesto.css'

const TEXT =
  'Durante 200 millones de años, el tricóptero ha construido su hogar bajo el agua. Le devolvemos el gesto entregándole oro, plata y gemas. Lo que la larva teje no es artesanía: es arquitectura instintiva. Nosotros sólo la firmamos.'

export default function Manifesto() {
  const root = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      const words = gsap.utils.toArray('.manifesto__word')
      gsap.fromTo(
        words,
        { opacity: 0.12 },
        {
          opacity: 1,
          ease: 'none',
          stagger: 0.4,
          scrollTrigger: {
            trigger: '.manifesto__text',
            start: 'top 75%',
            end: 'bottom 60%',
            scrub: true,
          },
        }
      )

      gsap.to('.manifesto__aside', {
        yPercent: -30,
        ease: 'none',
        scrollTrigger: {
          trigger: root.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section className="manifesto" id="manifiesto" ref={root} data-theme="dark">
      <div className="manifesto__head">
        <span className="eyebrow">Filosofía</span>
        <span className="manifesto__index">[ 01 — Manifiesto ]</span>
      </div>

      <p className="manifesto__text display">
        {TEXT.split(' ').map((w, i) => (
          <span className="manifesto__word" key={i}>
            {w}{' '}
          </span>
        ))}
      </p>

      <aside className="manifesto__aside">
        <p>
          Inspirado en el trabajo pionero del artista Hubert Duprat, que en los
          años 80 ofreció pan de oro y piedras a las larvas de tricóptero para
          que las incorporaran a sus estuches.
        </p>
      </aside>
    </section>
  )
}
