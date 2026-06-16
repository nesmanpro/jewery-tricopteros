import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { collection } from '../lib/data.js'
import './Collection.css'

function Card({ item, index }) {
  const ref = useRef(null)
  const imgWrap = useRef(null)

  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    gsap.to(imgWrap.current, {
      rotateY: x * 8,
      rotateX: -y * 8,
      duration: 0.6,
      ease: 'power2.out',
    })
  }
  const onLeave = () => {
    gsap.to(imgWrap.current, { rotateY: 0, rotateX: 0, duration: 0.8, ease: 'power3.out' })
  }

  return (
    <article
      className={`card card--${index % 3}`}
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      data-cursor
    >
      <div className="card__media" ref={imgWrap}>
        <img src={item.image} alt={`${item.name} — ${item.type}`} loading="lazy" />
        <span className="card__edition">{item.edition}</span>
      </div>
      <div className="card__info">
        <div className="card__row">
          <h3 className="card__name">{item.name}</h3>
          <span className="card__price">{item.price.toLocaleString('es-ES')} €</span>
        </div>
        <div className="card__row card__row--sub">
          <span>{item.type}</span>
          <span>{item.material}</span>
        </div>
      </div>
    </article>
  )
}

export default function Collection() {
  const root = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to('.collection__title .mask > span', {
        y: '0%',
        duration: 1.2,
        ease: 'expo.out',
        stagger: 0.1,
        scrollTrigger: { trigger: '.collection__head', start: 'top 80%' },
      })

      gsap.utils.toArray('.card').forEach((card) => {
        gsap.from(card, {
          y: 80,
          opacity: 0,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: { trigger: card, start: 'top 88%' },
        })
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section className="collection" id="coleccion" ref={root} data-theme="dark">
      <div className="collection__head">
        <div>
          <span className="eyebrow">La colección · 2026</span>
          <h2 className="collection__title display">
            <span className="mask">
              <span>Seis piezas</span>
            </span>
            <span className="mask">
              <span>
                <em>irrepetibles</em>
              </span>
            </span>
          </h2>
        </div>
        <p className="collection__note">
          Ninguna larva construye dos veces igual. Cada estuche se cataloga,
          certifica y entrega con el registro de su autora.
        </p>
      </div>

      <div className="collection__grid">
        {collection.map((item, i) => (
          <Card key={item.id} item={item} index={i} />
        ))}
      </div>
    </section>
  )
}
