import { useEffect, useMemo, useState } from 'react'
import { collection } from './data.js'

/* Carrito: { id: cantidad }. Vive en sessionStorage, así que aguanta
   recargas y desaparece al cerrar la pestaña. */
const KEY = 'aurelia:carrito'

export const euros = (n) => `${n.toLocaleString('es-ES', { useGrouping: 'always' })}\u00a0€`

function load() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY)) ?? {}
    // lo guardado puede ser de otra versión de la tienda
    return Object.fromEntries(
      collection
        .map(({ id, stock }) => [id, Math.min(Math.floor(Number(saved[id])) || 0, stock)])
        .filter(([, n]) => n > 0)
    )
  } catch {
    return {}
  }
}

export function useCart() {
  const [items, setItems] = useState(load)

  useEffect(() => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(items))
    } catch {
      // sin almacenamiento, el carrito dura lo que dure la página
    }
  }, [items])

  return useMemo(() => {
    const lines = collection.filter((p) => items[p.id]).map((p) => ({ ...p, qty: items[p.id] }))
    const set = (id, qty) =>
      setItems((prev) => {
        const { [id]: _, ...rest } = prev
        const max = collection.find((p) => p.id === id).stock
        return qty > 0 ? { ...rest, [id]: Math.min(qty, max) } : rest
      })
    return {
      lines,
      set,
      clear: () => setItems({}),
      qty: (id) => items[id] ?? 0,
      count: lines.reduce((n, l) => n + l.qty, 0),
      total: lines.reduce((n, l) => n + l.qty * l.price, 0),
    }
  }, [items])
}
