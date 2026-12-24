import { euros } from '../lib/cart.js'
import Sheet from './Sheet.jsx'

export default function Cart({ cart, onOpen, onPay, onShop, onClose }) {
  return (
    <Sheet className="cart" label="Carrito" onClose={onClose}>
      <h2 className="cart__title display">Carrito</h2>

      {cart.lines.length === 0 ? (
        <div className="cart__empty">
          <p>Todavía no has elegido ninguna pieza.</p>
          <button className="btn btn--solid" type="button" onClick={onShop}>
            Ver la tienda
          </button>
        </div>
      ) : (
        <>
          <ul className="cart__lines">
            {cart.lines.map((l) => (
              <li className="line" key={l.id}>
                <button className="line__photo" type="button" onClick={() => onOpen(l)} aria-label={`Ver ${l.name}`}>
                  <img src={l.image} alt="" />
                </button>
                <div className="line__text">
                  <h3 className="line__name">{l.name}</h3>
                  <p>{l.type}</p>
                  {l.stock > 1 ? (
                    <div className="line__qty">
                      <button
                        type="button"
                        aria-label={`Una ${l.name} menos`}
                        disabled={l.qty === 1}
                        onClick={() => cart.set(l.id, l.qty - 1)}
                      >
                        −
                      </button>
                      <span aria-live="polite">{l.qty}</span>
                      <button
                        type="button"
                        aria-label={`Una ${l.name} más`}
                        disabled={l.qty === l.stock}
                        onClick={() => cart.set(l.id, l.qty + 1)}
                      >
                        +
                      </button>
                    </div>
                  ) : (
                    <p>{l.edition}</p>
                  )}
                </div>
                <div className="line__end">
                  <span className="line__price">{euros(l.price * l.qty)}</span>
                  <button className="link" type="button" aria-label={`Quitar ${l.name}`} onClick={() => cart.set(l.id, 0)}>
                    Quitar
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <div className="cart__foot">
            <p className="total">
              Total <span>{euros(cart.total)}</span>
            </p>
            <p>Envío asegurado incluido.</p>
            <button className="btn btn--solid" type="button" onClick={onPay}>
              Ir a pagar
            </button>
          </div>
        </>
      )}
    </Sheet>
  )
}
