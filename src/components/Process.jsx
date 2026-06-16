import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { process } from '../lib/data.js'
import './Process.css'

export default function Process() {
  const root = useRef(null)
  const track = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      const panels = gsap.utils.toArray('.process__panel')
      const mm = gsap.matchMedia()

      mm.add('(min-width: 821px)', () => {
        const scrollLength = () => track.current.scrollWidth - window.innerWidth

        const tween = gsap.to(track.current, {
          x: () => -scrollLength(),
          ease: 'none',
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: () => `+=${scrollLength()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        })

        // progreso de la barra superior
        gsap.to('.process__progress-fill', {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: () => `+=${scrollLength()}`,
            scrub: true,
          },
        })

        panels.forEach((panel) => {
          gsap.from(panel.querySelectorAll('[data-p]'), {
            y: 60,
            opacity: 0,
            duration: 0.8,
            ease: 'power3.out',
            stagger: 0.08,
            scrollTrigger: {
              trigger: panel,
              containerAnimation: tween,
              start: 'left 70%',
            },
          })
        })
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section className="process" id="proceso" ref={root} data-theme="dark">
      <div className="process__bar">
        <span className="eyebrow">El proceso</span>
        <span className="process__bar-label">De la larva a la joya</span>
        <div className="process__progress">
          <span className="process__progress-fill" />
        </div>
      </div>

      <div className="process__track" ref={track}>
        <div className="process__panel process__panel--intro">
          <h2 className="display">
            Cuatro gestos
            <br />
            entre el río
            <br />y la <em>vitrina</em>.
          </h2>
        </div>

        {process.map((step) => (
          <article className="process__panel" key={step.n}>
            <span className="process__n" data-p>
              {step.n}
            </span>
            <h3 className="process__title display" data-p>
              {step.title}
            </h3>
            <p className="process__body" data-p>
              {step.body}
            </p>
          </article>
        ))}
      </div>
    </section>
  )
}
