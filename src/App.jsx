import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { useSmoothScroll } from './hooks/useSmoothScroll.js'
import { useCart } from './lib/cart.js'
import { isPiece } from './lib/materials.js'
import { scrollToSection } from './lib/scroll.js'
import Nav from './components/Nav.jsx'
import Hero from './components/Hero.jsx'
import Manifesto from './components/Manifesto.jsx'
import Process from './components/Process.jsx'
import Collection from './components/Collection.jsx'
import Workshop from './components/Workshop.jsx'
import Footer from './components/Footer.jsx'
import Detail from './components/Detail.jsx'
import Cart from './components/Cart.jsx'
import Checkout from './components/Checkout.jsx'

const shared = new URLSearchParams(window.location.search).get('pieza')
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches

const photoOf = (item) => item && document.querySelector(`[data-piece="${item.id}"] img`)

export default function App() {
  const [code, setCode] = useState(isPiece(shared) ? shared : '') // estuche del taller
  const [reserved, setReserved] = useState('') // estuche del taller que se quiere reservar
  const [sheet, setSheet] = useState(null) // { view: 'detail' | 'cart' | 'pay', item? }
  const cart = useCart()

  useSmoothScroll()

  // un enlace compartido abre directamente en el taller
  useEffect(() => {
    if (!isPiece(shared)) return
    const id = setTimeout(() => scrollToSection('#taller'), 600)
    return () => clearTimeout(id)
  }, [])

  /* Cambia de capa. Donde el navegador sabe hacerlo, la foto de la
     tarjeta se transforma en la de la ficha, y al revés al cerrar. */
  const show = async (next) => {
    if (!document.startViewTransition || REDUCED) return flushSync(() => setSheet(next))
    const from = !sheet && photoOf(next?.item)
    const to = !next && photoOf(sheet?.item)
    if (from) from.style.viewTransitionName = 'pieza'
    const change = document.startViewTransition(() => {
      if (from) from.style.viewTransitionName = ''
      flushSync(() => setSheet(next))
      if (to) to.style.viewTransitionName = 'pieza'
    })
    change.ready.catch(() => {}) // una transición nueva cancela la anterior
    change.finished.finally(() => {
      if (to) to.style.viewTransitionName = ''
    })
    await change.updateCallbackDone
  }
  const close = () => show(null)
  const openCart = () => show({ view: 'cart' })
  const openPiece = (item) => show({ view: 'detail', item })
  const leaveTo = async (selector) => {
    await close()
    scrollToSection(selector)
  }

  return (
    <>
      <Nav count={cart.count} onCart={openCart} />
      <main>
        <Hero />
        <Manifesto />
        <Process />
        <Collection onOpen={openPiece} />
        <Workshop
          code={code}
          setCode={setCode}
          onReserve={(piece) => {
            setReserved(piece)
            scrollToSection('#reserva')
          }}
        />
        <Footer code={reserved} />
      </main>

      {sheet?.view === 'detail' && (
        <Detail
          key={sheet.item.id}
          item={sheet.item}
          inCart={cart.qty(sheet.item.id)}
          onAdd={() => {
            cart.set(sheet.item.id, cart.qty(sheet.item.id) + 1)
            openCart()
          }}
          onCart={openCart}
          onWeave={(piece) => {
            setCode(piece)
            leaveTo('#taller')
          }}
          onClose={close}
        />
      )}
      {sheet?.view === 'cart' && (
        <Cart
          cart={cart}
          onOpen={openPiece}
          onPay={() => show({ view: 'pay' })}
          onShop={() => leaveTo('#coleccion')}
          onClose={close}
        />
      )}
      {sheet?.view === 'pay' && (
        <Checkout
          cart={cart}
          onPaid={cart.clear}
          onBack={openCart}
          onShop={() => leaveTo('#coleccion')}
          onClose={close}
        />
      )}
    </>
  )
}
