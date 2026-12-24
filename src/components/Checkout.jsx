import { useEffect, useRef, useState } from 'react'
import { euros } from '../lib/cart.js'
import { SIZE } from '../lib/materials.js'
import Emblem from './Emblem.jsx'
import Sheet from './Sheet.jsx'

/* Pasarela simulada: no hay red ni se guarda nada de lo que se escribe.
   Solo admite estas tarjetas, para que nadie ponga la suya. */
const CARD_OK = '4242 4242 4242 4242'
const CARD_DECLINED = '4000 0000 0000 0002'
const STEP = 240 // ms por segmento del emblema mientras se «cobra»

const digits = (v, max) => v.replace(/\D/g, '').slice(0, max)
const asCard = (v) => digits(v, 16).replace(/(\d{4})(?=\d)/g, '$1 ')
const asExpiry = (v) => digits(v, 4).replace(/^(\d{2})(?=\d)/, '$1/')

const checks = {
  zip: (v) => (/^\d{5}$/.test(v) ? '' : 'El código postal tiene cinco cifras.'),
  card: (v) => ([CARD_OK, CARD_DECLINED].includes(v) ? '' : `Es un pago de prueba: usa la ${CARD_OK}.`),
  expiry: (v) => {
    const [m, y] = v.split('/').map(Number)
    if (!/^\d{2}\/\d{2}$/.test(v) || m < 1 || m > 12) return 'Escribe mes y año, como 12/30.'
    return new Date(2000 + y, m, 1) > new Date() ? '' : 'Esa tarjeta está caducada.'
  },
  cvc: (v) => (/^\d{3}$/.test(v) ? '' : 'Son las tres cifras del reverso.'),
}

function Field({ label, name, form, setForm, format = (v) => v, wide, ...rest }) {
  const ref = useRef(null)
  const value = form[name]
  useEffect(() => ref.current.setCustomValidity(value ? checks[name]?.(value) ?? '' : ''), [name, value])
  return (
    <label className={`field ${wide ? 'field--wide' : ''}`}>
      {label}
      <input
        ref={ref}
        name={name}
        required
        value={value}
        onChange={(e) => setForm((f) => ({ ...f, [name]: format(e.target.value) }))}
        {...rest}
      />
    </label>
  )
}

export default function Checkout({ cart, onPaid, onBack, onShop, onClose }) {
  const [form, setForm] = useState({
    email: '', name: '', street: '', zip: '', city: '', card: CARD_OK, expiry: '12/30', cvc: '123',
  })
  const [woven, setWoven] = useState(null) // segmentos tejidos; null = sin pagar
  const [error, setError] = useState('')
  const [order, setOrder] = useState(null)
  const busy = woven !== null && !order
  const bind = { form, setForm }

  useEffect(() => {
    if (!busy) return
    const id = setTimeout(() => {
      if (woven < SIZE) return setWoven(woven + 1)
      if (form.card === CARD_DECLINED) {
        setWoven(null)
        setError('El banco ha rechazado la tarjeta. No se ha cobrado nada; prueba con otra.')
        return
      }
      setOrder({
        number: `AU-${Math.floor(100000 + Math.random() * 900000)}`,
        lines: cart.lines,
        count: cart.count,
        total: cart.total,
      })
      onPaid()
    }, STEP)
    return () => clearTimeout(id)
  }, [busy, woven, form.card, cart, onPaid])

  if (order) {
    return (
      <Sheet key="done" className="done" label="Compra terminada" onClose={onClose}>
        <h2 className="done__title">
          <span className="display">Gracias</span>
          <span className="script">{order.count === 1 ? 'ya es tuya' : 'ya son tuyas'}</span>
        </h2>
        <ul className="done__pieces">
          {order.lines.map((l) => (
            <li key={l.id}>
              <Emblem code={l.code} className="emblem--weave" />
              {l.name}
              {l.qty > 1 && ` × ${l.qty}`}
            </li>
          ))}
        </ul>
        <p className="done__lead">
          {form.name}, hemos recibido tu pedido {order.number} de {euros(order.total)}. Lo enviaremos a{' '}
          {form.street}, {form.zip} {form.city}.
        </p>
        <p>Compra de prueba: no se ha cobrado nada ni llegará ningún paquete.</p>
        <button className="btn btn--solid" type="button" onClick={onShop}>
          Volver a la tienda
        </button>
      </Sheet>
    )
  }

  const submit = (e) => {
    e.preventDefault()
    setError('')
    setWoven(0)
  }

  return (
    <Sheet className="pay" label="Pago" onClose={onClose} locked={busy}>
      <form className="pay__form" onSubmit={submit}>
        <h2 className="pay__title display">Pago</h2>
        <fieldset disabled={busy}>
          <legend>Dónde la enviamos</legend>
          <Field {...bind} wide label="Correo" name="email" type="email" autoComplete="email" />
          <Field {...bind} wide label="Nombre y apellidos" name="name" autoComplete="name" />
          <Field {...bind} wide label="Dirección" name="street" autoComplete="street-address" />
          <Field {...bind} label="Código postal" name="zip" inputMode="numeric" autoComplete="postal-code" format={(v) => digits(v, 5)} />
          <Field {...bind} label="Ciudad" name="city" autoComplete="address-level2" />
        </fieldset>
        <fieldset disabled={busy}>
          <legend>Tarjeta</legend>
          <p className="pay__demo">
            Pago de prueba: no se cobra nada. Deja la tarjeta que ya está puesta, o usa la {CARD_DECLINED} para
            ver un pago rechazado.
          </p>
          <Field {...bind} wide label="Número" name="card" inputMode="numeric" autoComplete="off" format={asCard} />
          <Field {...bind} label="Caducidad" name="expiry" inputMode="numeric" autoComplete="off" placeholder="MM/AA" format={asExpiry} />
          <Field {...bind} label="CVC" name="cvc" inputMode="numeric" autoComplete="off" format={(v) => digits(v, 3)} />
        </fieldset>
        <p className="pay__error" role="alert">
          {error}
        </p>
        <div className="pay__actions">
          <button className="btn btn--solid" type="submit" disabled={busy}>
            {busy ? 'Comprobando la tarjeta…' : `Pagar ${euros(cart.total)}`}
          </button>
          <button className="link" type="button" onClick={onBack} disabled={busy}>
            Volver al carrito
          </button>
        </div>
      </form>

      <aside className="pay__summary">
        <ul>
          {cart.lines.map((l) => (
            <li key={l.id}>
              <Emblem code={busy ? l.code.slice(0, woven) : l.code} />
              <span className="line__name">
                {l.name} {l.qty > 1 && <small>× {l.qty}</small>}
              </span>
              <span className="line__price">{euros(l.price * l.qty)}</span>
            </li>
          ))}
        </ul>
        <p className="total">
          Total <span>{euros(cart.total)}</span>
        </p>
        <p>Envío asegurado incluido.</p>
      </aside>
    </Sheet>
  )
}
