import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import './Loader.css'

export default function Loader({ onComplete }) {
  const root = useRef(null)
  const countRef = useRef(null)
  const [count, setCount] = useState(0)

  // guardamos el callback en un ref para que el efecto se ejecute UNA sola
  // vez y no se reinicie cuando el padre vuelve a renderizar (doble loader)
  const onCompleteRef = useRef(onComplete)
  onCompleteRef.current = onComplete

  useEffect(() => {
    const obj = { v: 0 }
    const ctx = gsap.context(() => {
      const tl = gsap.timeline()
      tl.to(obj, {
        v: 100,
        duration: 1.25,
        ease: 'power2.inOut',
        onUpdate: () => setCount(Math.round(obj.v)),
      })
        .to('.loader__bar-fill', { scaleX: 1, duration: 1.25, ease: 'power2.inOut' }, 0)
        .to('.loader__line span', { y: '0%', duration: 0.9, ease: 'expo.out', stagger: 0.08 }, 0.15)
        .to('.loader__count, .loader__bar, .loader__meta', {
          y: -20,
          opacity: 0,
          duration: 0.5,
          ease: 'power2.in',
        })
        .to(
          '.loader__panel',
          {
            scaleY: 0,
            transformOrigin: 'top',
            duration: 0.9,
            ease: 'expo.inOut',
            stagger: 0.06,
          },
          '-=0.2'
        )
        .add(() => onCompleteRef.current?.(), '-=0.5')
        .set(root.current, { display: 'none' })
    }, root)

    return () => ctx.revert()
  }, [])

  return (
    <div className="loader" ref={root}>
      <div className="loader__panels">
        <span className="loader__panel" />
        <span className="loader__panel" />
        <span className="loader__panel" />
        <span className="loader__panel" />
        <span className="loader__panel" />
      </div>

      <div className="loader__content">
        <h1 className="loader__title">
          <span className="loader__line">
            <span>AURELIA</span>
          </span>
        </h1>
        <p className="loader__meta">
          <span className="loader__line">
            <span>Joyería viva · Est. en el río</span>
          </span>
        </p>

        <div className="loader__bar">
          <span className="loader__bar-fill" />
        </div>
        <div className="loader__count" ref={countRef}>
          {String(count).padStart(3, '0')}
        </div>
      </div>
    </div>
  )
}
