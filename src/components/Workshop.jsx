import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { MATERIALS, OFFER, ORDERS, SIZE, describe } from '../lib/materials.js'
import { useInView } from '../hooks/useInView.js'
import Emblem from './Emblem.jsx'
import './Workshop.css'

const CaddisScene = lazy(() => import('../three/CaddisScene.jsx'))

// el visitante da materiales y la larva los teje en ese orden
export default function Workshop({ code, setCode, onReserve }) {
  const root = useRef(null)
  const near = useInView(root, '40% 0px')
  const [mounted, setMounted] = useState(false)
  const [copied, setCopied] = useState(false)
  const done = code.length === SIZE

  useEffect(() => {
    if (near) setMounted(true)
  }, [near])
  useEffect(() => setCopied(false), [code])

  const copy = async () => {
    const url = `${location.origin}${location.pathname}?pieza=${code}`
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
    } catch {
      window.prompt('Copia el enlace de tu estuche:', url)
    }
  }

  return (
    <section className="shop" id="taller" ref={root} data-nav="green" data-stage>
      <div className="shop__canvas" aria-hidden>
        <Suspense fallback={null}>
          {mounted && <CaddisScene active={near} code={code} />}
        </Suspense>
      </div>

      <div className="shop__panel" data-fit>
        <div className="shop__head">
          <h2 className="shop__title display">
            {done ? 'Ya está tejido' : 'Teje el tuyo'}
          </h2>
          <Emblem code={code} className="shop__emblem" />
        </div>

        {done ? (
          <div className="shop__done">
            <p>
              Lleva {describe(code)}.
              {[...code].every((l) => OFFER.includes(l)) &&
                ` Con cinco materiales y diez puñados hay ${ORDERS.toLocaleString('es-ES')} órdenes posibles.`}
            </p>
            <div className="shop__actions">
              <button className="btn btn--solid" type="button" onClick={() => onReserve(code)}>
                Reservarlo
              </button>
              <button className="btn" type="button" onClick={copy}>
                {copied ? 'Enlace copiado' : 'Copiar enlace'}
              </button>
              <button className="btn" type="button" onClick={() => setCode('')}>
                Empezar otro
              </button>
            </div>
          </div>
        ) : (
          <div className="shop__tray">
            {OFFER.map((l) => (
              <button
                key={l}
                type="button"
                className="shop__stuff"
                style={{ background: MATERIALS[l].tones[0], color: `var(--${MATERIALS[l].ink})` }}
                onClick={() => setCode((c) => (c.length < SIZE ? c + l : c))}
              >
                {MATERIALS[l].name}
              </button>
            ))}
          </div>
        )}

        <div className="shop__foot">
          <p role="status">
            {done
              ? 'Estuche terminado'
              : code.length
                ? `${code.length} de ${SIZE} puñados`
                : 'Dale un puñado. La larva los teje en el orden en que se los das.'}
          </p>
          {code.length > 0 && !done && (
            <button type="button" className="link" onClick={() => setCode((c) => c.slice(0, -1))}>
              Quitar el último
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
