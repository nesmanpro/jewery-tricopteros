import { collection } from '../lib/data.js'
import { euros } from '../lib/cart.js'
import Emblem from './Emblem.jsx'
import './Collection.css'

// la foto se desliza hacia donde está el ratón (0–100 %)
const look = (e) => {
  if (e.pointerType !== 'mouse') return
  const box = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--look', `${((e.clientX - box.left) / box.width) * 100}%`)
}
const rest = (e) => e.currentTarget.style.removeProperty('--look')

export default function Collection({ onOpen }) {
  return (
    <section className="collection" id="coleccion" data-nav="green">
      <div className="collection__head">
        <h2 className="collection__title">
          <span className="display">Seis piezas</span>
          <span className="collection__script script">irrepetibles</span>
        </h2>
        <p className="collection__note">
          Bajo cada pieza está su emblema: diez segmentos, de la cola a la boca, con los materiales
          en orden. Ábrela para ver de qué está hecha.
        </p>
      </div>

      <div className="collection__grid">
        {collection.map((item) => (
          <article
            className="card"
            key={item.id}
            data-piece={item.id}
            onPointerMove={look}
            onPointerLeave={rest}
          >
            <div className="card__media">
              <img src={item.image} alt={`${item.name}, ${item.type.toLowerCase()}`} loading="lazy" />
              <span className="card__edition">{item.edition}</span>
              <span className="card__price">{euros(item.price)}</span>
            </div>
            <div className="card__row">
              <h3 className="card__name">
                <button className="card__open" type="button" aria-haspopup="dialog" onClick={() => onOpen(item)}>
                  {item.name}
                </button>
              </h3>
              <span className="card__type">{item.type}</span>
            </div>
            <ul className="card__chips" aria-label="Materiales">
              {item.materials.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
            <Emblem code={item.code} className="card__emblem" />
          </article>
        ))}
      </div>
    </section>
  )
}
