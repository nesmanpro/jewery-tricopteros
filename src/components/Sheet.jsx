import { useLayoutEffect, useRef } from 'react'
import './Sheet.css'

/* Capa sobre la página. <dialog> ya trae el foco atrapado, Escape y la
   vuelta del foco al cerrar. `locked` impide cerrarla. */
export default function Sheet({ className, label, onClose, locked = false, children }) {
  const ref = useRef(null)

  useLayoutEffect(() => {
    const el = ref.current
    el.showModal()
    window.__lenis?.stop()
    return () => {
      el.close()
      window.__lenis?.start()
    }
  }, [])

  const close = () => !locked && onClose()

  return (
    <dialog
      ref={ref}
      className={`sheet ${className}`}
      aria-label={label}
      data-lenis-prevent
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClose={() => {
        // el navegador puede cerrarla por su cuenta al repetir Escape
        if (!ref.current || ref.current.open) return
        if (locked) ref.current.showModal()
        else onClose()
      }}
      onClick={(e) => e.target === ref.current && close()}
    >
      <button className="sheet__close" type="button" aria-label="Cerrar" onClick={close} disabled={locked}>
        <svg viewBox="0 0 24 24" aria-hidden>
          <path d="M3 3 21 21M21 3 3 21" />
        </svg>
      </button>
      {children}
    </dialog>
  )
}
