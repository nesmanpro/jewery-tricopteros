import { useId } from 'react'

// patrón de la casa: las caras triangulares de los granos del estuche
export default function Facets({ a, b }) {
  const id = useId()
  return (
    <svg className="facets" aria-hidden>
      <defs>
        <pattern id={id} width="56" height="100%" patternUnits="userSpaceOnUse" viewBox="0 0 56 96" preserveAspectRatio="none">
          <rect width="56" height="96" fill={a} />
          <path d="M0 48 28 0 56 48ZM0 48 28 96 56 48Z" fill={b} />
          <path d="M28 24 40 48 28 72 16 48Z" fill={a} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  )
}
