import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './Marquee.css'

const WORDS = ['Oro 24k', 'Plata de ley', 'Ópalo', 'Seda de larva', 'Zafiro', 'Perla barroca', 'Granate']

export default function Marquee() {
  const inner = useRef(null)
  const root = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      // bucle infinito base
      const loop = gsap.to(inner.current, {
        xPercent: -50,
        duration: 28,
        ease: 'none',
        repeat: -1,
      })
      // la velocidad reacciona al scroll
      let dir = 1
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          const v = 1 + Math.abs(self.getVelocity()) / 1500
          gsap.to(loop, { timeScale: self.direction * v, duration: 0.3 })
          dir = self.direction
        },
      })
    }, root)
    return () => ctx.revert()
  }, [])

  const items = [...WORDS, ...WORDS]

  return (
    <div className="marquee" ref={root} data-theme="dark">
      <div className="marquee__inner" ref={inner}>
        {items.map((w, i) => (
          <span className="marquee__item" key={i}>
            {w}
            <span className="marquee__dot">✦</span>
          </span>
        ))}
      </div>
    </div>
  )
}
