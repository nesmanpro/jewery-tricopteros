import * as THREE from 'three'
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js'

/* Anatomía procedural del tricóptero. Todo se construye sobre una espina
   plana (xy); u = 0 es la cola y u = 1 la cabeza. */

const SPINE = new THREE.CatmullRomCurve3(
  [
    [-3.0, -0.62], [-2.1, -0.12], [-1.0, 0.3], [0.1, 0.44],
    [1.1, 0.3], [1.85, -0.02], [2.4, -0.5],
  ].map(([x, y]) => new THREE.Vector3(x, y, 0))
)
SPINE.arcLengthDivisions = 400

export const CASE_END = 0.69 // boca del estuche
const lerp = THREE.MathUtils.lerp
const smooth = THREE.MathUtils.smoothstep

export function makeRng(seed) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// punto, tangente (hacia la cabeza) y normal dorsal
export function frameAt(u) {
  const p = SPINE.getPointAt(THREE.MathUtils.clamp(u, 0, 1))
  const t = SPINE.getTangentAt(THREE.MathUtils.clamp(u, 0, 1))
  return { p, t, n: new THREE.Vector3(-t.y, t.x, 0), angle: Math.atan2(t.y, t.x) }
}

const caseRadius = (u) => lerp(0.27, 0.55, Math.pow(u / CASE_END, 0.8))

/* Superficie anillada: ring(v) → { p, n, r }, color(v, a) → THREE.Color.
   a = 0 es el dorso y a = π el vientre. */
function loft(rows, cols, ring, color) {
  const pos = []
  const col = []
  const idx = []
  for (let i = 0; i <= rows; i++) {
    const v = i / rows
    const { p, n, r, flat = 1 } = ring(v)
    for (let j = 0; j < cols; j++) {
      const a = (j / cols) * Math.PI * 2
      const h = Math.cos(a) * r * flat
      pos.push(p.x + n.x * h, p.y + n.y * h, Math.sin(a) * r)
      const c = color(v, a)
      col.push(c.r, c.g, c.b)
      if (i < rows) {
        const k = (j + 1) % cols
        const A = i * cols + j
        const B = i * cols + k
        idx.push(A, B, A + cols, B, B + cols, A + cols)
      }
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  g.userData.grid = { rows, cols, stride: cols }
  return g
}

/* Dibujo a línea de una malla: solo algunos anillos y meridianos de su
   rejilla, no los triángulos. Sirve para los loft y para las primitivas
   de three (esfera, cilindro, cono), que duplican la columna de cierre. */
export function makeWire(geometry, { rings, spokes }) {
  const q = geometry.parameters
  const { rows, cols, stride } =
    geometry.userData.grid ??
    (geometry.type === 'SphereGeometry'
      ? { rows: q.heightSegments, cols: q.widthSegments, stride: q.widthSegments + 1 }
      : { rows: q.heightSegments, cols: q.radialSegments, stride: q.radialSegments + 1 })
  const idx = []
  const at = (i, j) => i * stride + (stride === cols ? j % cols : j)
  const pick = (n, max) => [...new Set(Array.from({ length: n + 1 }, (_, k) => Math.round((k / n) * max)))]
  for (const i of pick(Math.min(rings, rows), rows)) for (let j = 0; j < cols; j++) idx.push(at(i, j), at(i, j + 1))
  for (const j of pick(Math.min(spokes, cols), cols)) if (j < cols) for (let i = 0; i < rows; i++) idx.push(at(i, j), at(i + 1, j))
  const { array } = geometry.attributes.position
  return new LineSegmentsGeometry().setPositions(idx.flatMap((i) => [array[i * 3], array[i * 3 + 1], array[i * 3 + 2]]))
}

const CREAM = new THREE.Color('#b9a878')
const FOLD = new THREE.Color('#5c4a2a')
const AMBER = new THREE.Color('#a8651f')
const DARK = new THREE.Color('#2a1408')
const PALE = new THREE.Color('#c9a468')

export function makeAbdomen() {
  const SEG = 9
  const u = (v) => lerp(0.03, CASE_END + 0.02, v)
  return loft(
    220, 40,
    (v) => {
      const f = frameAt(u(v))
      const bump = Math.pow(Math.abs(Math.sin(v * SEG * Math.PI)), 0.45)
      const end = Math.sqrt(smooth(v, 0, 0.05))
      return { ...f, r: caseRadius(u(v)) * 0.68 * (0.84 + 0.16 * bump) * end }
    },
    (v) => {
      const bump = Math.pow(Math.abs(Math.sin(v * SEG * Math.PI)), 0.5)
      // en sombra dentro del estuche, más claro al asomar
      const light = lerp(0.35, 1, smooth(v, 0.88, 1))
      return FOLD.clone().lerp(CREAM, bump).multiplyScalar(light)
    }
  )
}

// los tres segmentos del tórax: placas que se solapan
export const THORAX = [
  { from: 0.675, to: 0.765, r: 0.39 },
  { from: 0.745, to: 0.835, r: 0.36 },
  { from: 0.815, to: 0.9, r: 0.31 },
]

export function makeThorax({ from, to, r }) {
  return loft(
    48, 64,
    (v) => {
      const f = frameAt(lerp(from, to, v))
      return { ...f, r: r * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(v * 2 - 1), 3.2)), 0.42) }
    },
    (v, a) => {
      const dorsal = smooth(Math.cos(a), -0.25, 0.05)
      const mid = 1 - smooth(Math.abs(Math.sin(a)), 0.0, 0.05) // sutura central
      const edge = smooth(Math.abs(v * 2 - 1), 0.55, 0.95)
      const mottle = 0.5 + 0.5 * Math.sin(a * 9 + v * 5) * Math.sin(v * 17 + a * 3)
      const plate = AMBER.clone().lerp(DARK, Math.min(1, edge * 0.8 + mottle * 0.35))
      if (Math.cos(a) > 0) plate.lerp(DARK, mid * 0.8)
      return CREAM.clone().multiplyScalar(0.7).lerp(plate, dorsal)
    }
  )
}

// cabeza en espacio local: +x hacia delante, +y dorsal
export const HEAD = { length: 0.62, r: 0.275 }
export function makeHead() {
  const n = new THREE.Vector3(0, 1, 0)
  return loft(
    72, 72,
    (v) => {
      const profile = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(v * 2 - 1), 2.5)))
      return {
        p: new THREE.Vector3(v * HEAD.length, -0.05 * v * v, 0),
        n,
        r: HEAD.r * profile * lerp(1.04, 0.86, v),
        flat: 1.04,
      }
    },
    (v, a) => {
      const z = Math.abs(Math.sin(a))
      const dorsal = smooth(Math.cos(a), -0.5, 0.1)
      // sutura en «Y» y manchas musculares, típicas de la cápsula cefálica
      const y = Math.abs(z - Math.max(0, v - 0.42) * 1.25)
      const suture = (1 - smooth(y, 0.015, 0.06)) * (Math.cos(a) > 0 ? 1 : 0)
      const spots = smooth(Math.sin(v * 34) * Math.sin(a * 13), 0.45, 0.7) * dorsal
      const c = PALE.clone().lerp(AMBER, 0.35 + 0.65 * dorsal)
      c.lerp(DARK, Math.max(spots * 0.75, smooth(v, 0.78, 1) * 0.8))
      return c.lerp(PALE, suture * 0.8)
    }
  )
}

// pelos rígidos (setae): matrices para un cono instanciado de altura 1
const UP = new THREE.Vector3(0, 1, 0)
function setaMatrix(root, dir, len, width) {
  const q = new THREE.Quaternion().setFromUnitVectors(UP, dir.clone().normalize())
  return new THREE.Matrix4().compose(root, q, new THREE.Vector3(width, len, width))
}

export function makeThoraxSetae() {
  const rnd = makeRng(7)
  const out = []
  THORAX.forEach(({ from, to, r }) => {
    for (let i = 0; i < 20; i++) {
      const f = frameAt(lerp(from, to, 0.55 + rnd() * 0.3))
      const a = (rnd() * 2 - 1) * 1.7
      const radial = f.n.clone().multiplyScalar(Math.cos(a)).add(new THREE.Vector3(0, 0, Math.sin(a)))
      const root = f.p.clone().addScaledVector(radial, r * 0.88)
      out.push(setaMatrix(root, radial.addScaledVector(f.t, 0.5 + rnd() * 0.4), 0.13 + rnd() * 0.2, 0.0024))
    }
  })
  return out
}

export function makeHeadSetae() {
  const rnd = makeRng(19)
  const out = []
  for (let i = 0; i < 26; i++) {
    const v = 0.3 + rnd() * 0.55
    const a = (rnd() * 2 - 1) * 1.9
    const r = HEAD.r * Math.sqrt(1 - Math.pow(Math.abs(v * 2 - 1), 2.5)) * 0.88
    const radial = new THREE.Vector3(0, Math.cos(a), Math.sin(a))
    const root = new THREE.Vector3(v * HEAD.length, -0.05 * v * v, 0).addScaledVector(radial, r)
    out.push(setaMatrix(root, radial.add(new THREE.Vector3(0.7, 0, 0)), 0.08 + rnd() * 0.15, 0.0022))
  }
  return out
}

// coloca esferas sin que se solapen; cell ≥ suma de los dos radios mayores × 0.8
export function makePacker(cell) {
  const cells = new Map()
  const key = (i, j, k) => `${i},${j},${k}`
  const at = (v) => Math.floor(v / cell)
  return {
    add(p, s) {
      const [x, y, z] = [at(p.x), at(p.y), at(p.z)]
      for (let i = -1; i <= 1; i++)
        for (let j = -1; j <= 1; j++)
          for (let k = -1; k <= 1; k++)
            for (const o of cells.get(key(x + i, y + j, z + k)) ?? [])
              if (o.p.distanceTo(p) < (o.s + s) * 0.8) return false
      const own = key(x, y, z)
      if (!cells.has(own)) cells.set(own, [])
      cells.get(own).push({ p, s })
      return true
    },
  }
}

/* ── Granos del estuche ──
   Primero las piezas grandes, luego medianas y finas que rellenan los
   huecos, con rechazo por distancia para que casi no se atraviesen.
   Cada grano sabe a qué puñado pertenece, de la cola a la boca. */
export function makeGrains(portions) {
  const rnd = makeRng(42)
  const packer = makePacker(0.15)

  // tabla de marcos: evita recalcular la curva en cada intento
  const N = 600
  const frames = Array.from({ length: N + 1 }, (_, i) => frameAt((i / N) * CASE_END))

  const items = []
  const add = (p, s, radial, u, loose) => {
    const q = new THREE.Quaternion()
      .setFromUnitVectors(UP, radial)
      .multiply(new THREE.Quaternion().setFromAxisAngle(UP, rnd() * 6.283))
    // algo aplastados contra la pared, como mosaico
    const scale = new THREE.Vector3(s * (0.85 + rnd() * 0.4), s * (0.6 + rnd() * 0.25), s * (0.85 + rnd() * 0.4))
    const jag = (rnd() - 0.5) * 0.05 // frontera irregular entre puñados
    items.push({
      matrix: new THREE.Matrix4().compose(p, q, scale),
      at: p.toArray(),
      radial: radial.toArray(),
      portion: Math.floor(THREE.MathUtils.clamp(u + jag, 0, 0.999) * portions),
      mix: rnd(),
      tone: rnd() * 0.999,
      seed: rnd(),
      loose,
    })
  }

  const place = (attempts, sMin, sMax) => {
    for (let i = 0; i < attempts; i++) {
      const w = Math.sqrt(rnd() * 0.75 + 0.25) * 2 - 1 // más área hacia la boca
      const f = frames[Math.round(w * N)]
      const a = rnd() * Math.PI * 2
      const s = lerp(sMin, sMax, rnd()) * lerp(0.75, 1.05, w)
      const radial = f.n.clone().multiplyScalar(Math.cos(a))
      radial.z = Math.sin(a)
      const p = f.p.clone().addScaledVector(radial, caseRadius(w * CASE_END) + (rnd() - 0.5) * 0.03)
      if (!packer.add(p, s)) continue
      add(p, s, radial, w, 0)
    }
  }
  place(1400, 0.065, 0.09)
  place(9000, 0.034, 0.05)
  place(26000, 0.016, 0.026)

  // granos sueltos, aún en la corriente
  for (let i = 0; i < 240; i++) {
    const u = rnd()
    const f = frames[Math.floor(u * N)]
    const a = rnd() * Math.PI * 2
    const radial = f.n.clone().multiplyScalar(Math.cos(a))
    radial.z = Math.sin(a)
    const p = f.p.clone().addScaledVector(radial, 0.62 + Math.pow(rnd(), 2) * 0.75)
    add(p, 0.007 + rnd() * 0.013, radial, u, 1)
  }
  return items
}
