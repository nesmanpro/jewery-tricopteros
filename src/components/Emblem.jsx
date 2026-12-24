import { MATERIALS, SIZE } from '../lib/materials.js'

/* Emblema de una pieza: el estuche visto de perfil, un segmento por
   puñado, de la cola (fina) a la boca (ancha). `only` resalta un material. */
const SEGMENTS = Array.from({ length: SIZE }, (_, i) => {
  const at = (u) => {
    const a = (-0.62 + u * 1.24) // arco del estuche
    const r = 9 + u * 15 // media anchura
    const [x, y] = [150 + Math.sin(a) * 235, 262 - Math.cos(a) * 235]
    const [nx, ny] = [Math.sin(a), -Math.cos(a)]
    return [x + nx * r, y + ny * r, x - nx * r, y - ny * r].map((n) => n.toFixed(1))
  }
  const a = at((i + 0.05) / SIZE)
  const b = at((i + 0.95) / SIZE)
  return `M${a[0]} ${a[1]}L${b[0]} ${b[1]}L${b[2]} ${b[3]}L${a[2]} ${a[3]}Z`
})

export default function Emblem({ code = '', className = '', only = null }) {
  return (
    <svg className={`emblem ${className}`} viewBox="0 0 300 104" aria-hidden>
      {SEGMENTS.map((d, i) => (
        <path
          key={i}
          d={d}
          fill={code[i] ? MATERIALS[code[i]].tones[0] : 'none'}
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
          opacity={code[i] ? (only && only !== code[i] ? 0.18 : 1) : 0.45}
          style={{ '--i': i }}
        />
      ))}
    </svg>
  )
}
