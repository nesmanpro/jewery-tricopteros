import { useState } from 'react'
import { MATERIALS } from '../lib/materials.js'
import { euros } from '../lib/cart.js'
import Emblem from './Emblem.jsx'
import Sheet from './Sheet.jsx'

export default function Detail({ item, inCart, onAdd, onCart, onWeave, onClose }) {
  const [only, setOnly] = useState(null)
  const recipe = [...new Set(item.code)]
    .map((l) => ({ l, n: [...item.code].filter((c) => c === l).length }))
    .sort((a, b) => b.n - a.n)
  const full = inCart >= item.stock

  return (
    <Sheet className="detail" label={item.name} onClose={onClose}>
      <img className="detail__photo" src={item.image} alt={`${item.name}, ${item.type.toLowerCase()}`} />
      <div className="detail__text">
        <h2 className="detail__name display">{item.name}</h2>
        <p className="detail__type">
          {item.type}. {item.edition}.
        </p>
        <p className="detail__about">{item.about}</p>

        <Emblem code={item.code} only={only} className="detail__emblem" />
        <ul className="detail__recipe" onPointerLeave={() => setOnly(null)}>
          {recipe.map(({ l, n }) => (
            <li key={l} onPointerEnter={() => setOnly(l)}>
              <i style={{ background: MATERIALS[l].tones[0] }} />
              {MATERIALS[l].name}
              <span>
                {n} {n === 1 ? 'puñado' : 'puñados'}
              </span>
            </li>
          ))}
        </ul>
        <button className="link detail__weave" type="button" onClick={() => onWeave(item.code)}>
          Ver cómo se teje
        </button>

        <div className="detail__buy">
          <span className="detail__price">{euros(item.price)}</span>
          <button className="btn btn--solid" type="button" onClick={full ? onCart : onAdd}>
            {full ? 'Ver en el carrito' : 'Añadir al carrito'}
          </button>
        </div>
      </div>
    </Sheet>
  )
}
