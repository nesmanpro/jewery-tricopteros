import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { MATERIALS, SIZE } from '../lib/materials.js'

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const NEVER = 1e6

// tiempo propio: el reloj de R3F se reinicia al pausar el canvas
const T0 = performance.now()
export const now = () => (performance.now() - T0) / 1000

// mezcla del hero en reposo
const REST = [
  { at: 0.5, ...MATERIALS.o },
  { at: 0.88, tones: ['#d8cfb6', '#b4b3a0', '#efe8d6'], look: [0, 0.5] },
  { at: 1, tones: ['#2a6644', '#1d4930', '#7fa58c'], look: [0, 0.18] },
]

const HEAD = `
  attribute vec3 aRadial, aFrom, aLook; // aLook: metal, rugosidad, redondo
  attribute vec2 aSeed;                 // azar, suelto
  attribute vec2 aLife;                 // cuándo se teje, cuándo cae
  uniform float uNow, uTime, uForce, uRound;
  uniform vec3 uRayO, uRayD;
  varying vec2 vLook;
`
const PROJECT = `
  vLook = aLook.xy;
  vec3 gc = instanceMatrix[3].xyz;
  // llega volando desde donde lo ofrecen
  float gt = clamp((uNow - aLife.x - aSeed.x * 0.7) / 0.9, 0.0, 1.0);
  float ge = gt * gt * (3.0 - 2.0 * gt);
  vec3 gOff = (aFrom - gc) * (1.0 - ge) + vec3(0.0, 0.7 + aSeed.x * 0.6, 0.5) * sin(ge * 3.14159) * step(gt, 0.999);
  // y cae al desmoronarse el estuche
  float gd0 = max(uNow - aLife.y - aSeed.x * 0.35, 0.0);
  gOff += vec3(aRadial.x * 0.7, aRadial.y * 0.5 + 0.5, aRadial.z * 0.9) * gd0 - vec3(0.0, 4.6, 0.0) * gd0 * gd0;
  // deriva de los sueltos
  gOff += aSeed.y * 0.07 * vec3(
    sin(uTime * 0.5 + aSeed.x * 40.0),
    cos(uTime * 0.4 + aSeed.x * 70.0),
    sin(uTime * 0.3 + aSeed.x * 90.0));
  // el cursor los aparta (distancia al rayo de la cámara)
  vec3 gd = gc - uRayO;
  gd -= uRayD * dot(gd, uRayD);
  float gl = length(gd);
  float gf = smoothstep(0.75, 0.0, gl) * uForce * ge;
  gOff += (gd / max(gl, 0.001) * 0.6 + aRadial * 0.35) * gf * (0.7 + 0.6 * aSeed.x);
  float gs = smoothstep(0.0, 0.15, gt) * (1.0 - smoothstep(0.6, 1.0, gd0)) * step(abs(aLook.z - uRound), 0.5);
  vec4 mvPosition = instanceMatrix * vec4(transformed * gs, 1.0);
  mvPosition.xyz += gOff;
  mvPosition = modelViewMatrix * mvPosition;
  gl_Position = projectionMatrix * mvPosition;
`

/* Dos mallas (facetada y redonda) comparten los mismos atributos: cada
   grano se dibuja en una u otra según su material. */
export default function Grains({ items, uniforms, code, onBusy }) {
  const facet = useRef()
  const round = useRef()

  const buf = useMemo(() => {
    const n = items.length
    const attr = (size, fill) => {
      const a = new THREE.InstancedBufferAttribute(new Float32Array(n * size), size)
      if (fill) items.forEach((it, i) => a.set(fill(it), i * size))
      return a
    }
    return {
      matrix: attr(16, (it) => it.matrix.elements),
      color: attr(3),
      aRadial: attr(3, (it) => it.radial),
      aFrom: attr(3),
      aLook: attr(3),
      aSeed: attr(2, (it) => [it.seed, it.loose]),
      aLife: attr(2, () => [NEVER, NEVER]),
    }
  }, [items])

  const geometries = useMemo(
    () =>
      [new THREE.IcosahedronGeometry(1, 0), new THREE.SphereGeometry(1, 10, 7)].map((g) => {
        for (const k of ['aRadial', 'aFrom', 'aLook', 'aSeed', 'aLife']) g.setAttribute(k, buf[k])
        return g
      }),
    [buf]
  )

  useLayoutEffect(() => {
    for (const m of [facet.current, round.current]) {
      m.instanceMatrix = buf.matrix
      m.instanceColor = buf.color
      m.material.needsUpdate = true
    }
  }, [buf])

  // ── vida del estuche: traduce los cambios de `code` a tejer y soltar ──
  const shown = useRef() // lo que hay tejido ahora
  useEffect(() => {
    const before = shown.current
    shown.current = code
    const c = new THREE.Color()
    const touch = () => ['aLife', 'aFrom', 'aLook', 'color'].forEach((k) => (buf[k].needsUpdate = true))

    const weave = (from, to, letters, t, gap, source) => {
      items.forEach((it, i) => {
        if (it.portion < from || it.portion >= to) return
        const mat = letters
          ? MATERIALS[it.mix < 0.9 ? letters[it.portion] : 'o'] // siempre algo de oro entre medias
          : REST.find((m) => it.mix <= m.at)
        c.set(mat.tones[Math.floor(it.tone * 3)]).multiplyScalar(0.85 + it.seed * 0.3)
        buf.color.setXYZ(i, c.r, c.g, c.b)
        buf.aLook.setXYZ(i, mat.look[0], mat.look[1], mat.round ? 1 : 0)
        const s = source(it)
        buf.aFrom.setXYZ(i, s[0], s[1], s[2])
        buf.aLife.setXY(i, REDUCED ? -10 : t + (it.portion - from) * gap, NEVER)
      })
      touch()
      onBusy(now() + (to - from) * gap + 1.6)
    }
    const drop = (from) => {
      items.forEach((it, i) => {
        if (it.portion < from || buf.aLife.getX(i) === NEVER) return
        if (REDUCED) buf.aLife.setX(i, NEVER)
        else buf.aLife.setY(i, now())
      })
      touch()
    }
    // desde abajo, donde está el muestrario
    const tray = (x) => (it) => [x + (it.tone - 0.5) * 0.9, -2.4 - it.seed * 0.6, 1.2 + it.mix]
    const around = (it) => [it.at[0] + it.radial[0] * 2 - 0.8, it.at[1] + it.radial[1] * 2 + 0.5, it.at[2] + it.radial[2] * 2]

    if (before === undefined) {
      if (code === '') return // el taller empieza con la larva desnuda
      weave(0, SIZE, code, now(), 0.16, around)
      return
    }
    if (code && before !== null && code.length === before.length + 1 && code.startsWith(before)) {
      const x = { o: -2.4, p: -1.2, t: 0, g: 1.2, j: 2.4 }[code.at(-1)] ?? 0
      weave(before.length, code.length, code, now(), 0, tray(x))
      return
    }
    if (code !== null && before && before.startsWith(code)) {
      drop(code.length)
      return
    }
    // pieza nueva: se desmorona la anterior y se teje entera
    drop(0)
    if (code === '') return
    const id = setTimeout(() => weave(0, SIZE, code, now(), 0.24, code ? tray(0) : around), REDUCED ? 0 : 1100)
    return () => clearTimeout(id)
  }, [code, items, buf, onBusy])

  const materials = useMemo(
    () =>
      [0, 1].map((isRound) => (shader) => {
        Object.assign(shader.uniforms, uniforms, { uRound: { value: isRound } })
        shader.vertexShader = HEAD + shader.vertexShader.replace('#include <project_vertex>', PROJECT)
        shader.fragmentShader =
          'varying vec2 vLook;\n' +
          shader.fragmentShader
            .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vLook.y;')
            .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vLook.x;')
      }),
    [uniforms]
  )

  return (
    <>
      <instancedMesh ref={facet} args={[geometries[0], null, items.length]} frustumCulled={false}>
        <meshStandardMaterial flatShading onBeforeCompile={materials[0]} />
      </instancedMesh>
      <instancedMesh ref={round} args={[geometries[1], null, items.length]} frustumCulled={false}>
        <meshStandardMaterial onBeforeCompile={materials[1]} />
      </instancedMesh>
    </>
  )
}
