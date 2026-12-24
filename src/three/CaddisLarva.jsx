import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js'
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js'
import {
  HEAD, THORAX, frameAt, makeAbdomen, makeGrains, makeHead, makeHeadSetae, makeThorax, makeThoraxSetae, makeWire,
} from './larvaGeometry.js'
import { SIZE } from '../lib/materials.js'
import Grains, { now } from './Grains.jsx'

/* ──────────────────────────────────────────────────────────────
   Tricóptero 3D: larva dibujada a línea dentro de un estuche de
   granos sólidos (ver Grains.jsx) que se aparta con el cursor. `code`
   dice qué estuche lleva; null es el del hero en reposo.
   ────────────────────────────────────────────────────────────── */

const WIDTH = 6.1 // ancho del animal en unidades de escena
const HEIGHT = 2.0
const YAW = -0.42 // giro 3/4: la cabeza hacia la cámara

// la larva es un dibujo a línea. Los tonos son opacos (el verde ya
// mezclado con el fondo): con transparencia, cada unión se vería doble
const LINE_COLOR = '#a0b2a2'
const LINE_COLOR_WORKING = '#63816d' // cuando el visitante teje con ella
const LINE_WIDTH = 1.3 // px con el animal a 900 px de ancho

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches

function Setae({ matrices }) {
  const ref = useRef()
  useLayoutEffect(() => {
    matrices.forEach((m, i) => ref.current.setMatrixAt(i, m))
    ref.current.instanceMatrix.needsUpdate = true
  }, [matrices])
  const geometry = useMemo(() => new THREE.ConeGeometry(1, 1, 5).translate(0, 0.5, 0), [])
  return (
    <instancedMesh ref={ref} args={[geometry, null, matrices.length]} frustumCulled={false}>
    </instancedMesh>
  )
}

/* Pata articulada: cada tramo cuelga del anterior, así basta con girar
   las articulaciones. [largo, radio inicial, radio final, ángulo] */
const LEG_PARTS = [
  [0.24, 0.075, 0.062, 0.35],
  [0.36, 0.068, 0.045, 0.75],
  [0.3, 0.045, 0.03, -0.75],
  [0.22, 0.029, 0.016, -0.35],
]

function Joint({ level, length, joints }) {
  const [len, r0, r1, angle] = LEG_PARTS[level]
  const L = len * length
  const last = level === LEG_PARTS.length - 1
  return (
    <group ref={(el) => (joints.current[level] = el)} rotation-z={angle}>
      <mesh>
        <sphereGeometry args={[r0 * 1.06, 18, 14]} />
      </mesh>
      <mesh position-y={-L / 2}>
        <cylinderGeometry args={[r0, r1, L, 18]} />
      </mesh>
      {[0.35, 0.6, 0.85].map((k) => (
        <mesh key={k} userData={{ solid: true }} position={[r1 * 0.8 + 0.03, -L * k - 0.02, 0]} rotation-z={-2.2}>
          <coneGeometry args={[0.0025, 0.1, 5]} />
        </mesh>
      ))}
      <group position-y={-L}>
        {last ? (
          <mesh userData={{ solid: true }} position={[0.012, -0.04, 0]} rotation-z={Math.PI + 0.3}>
            <coneGeometry args={[0.015, 0.1, 10]} />
          </mesh>
        ) : (
          <Joint level={level + 1} length={length} joints={joints} />
        )}
      </group>
    </group>
  )
}

function Leg({ segment, side, length, swing, phase, pace }) {
  const joints = useRef([])
  const { position, angle } = useMemo(() => {
    const { from, to, r } = THORAX[segment]
    const f = frameAt((from + to) / 2)
    const p = f.p.clone().addScaledVector(f.n, -r * 0.62)
    p.z = side * r * 0.55
    return { position: p, angle: f.angle }
  }, [segment, side])

  useFrame(() => {
    if (REDUCED) return
    const t = pace.current * 1.1 + phase
    joints.current.forEach((j, i) => {
      if (j) j.rotation.z = LEG_PARTS[i][3] + Math.sin(t - i * 0.7) * [0.13, 0.1, 0.16, 0.12][i]
    })
  })

  return (
    <group position={position} rotation={[-side * 0.5, 0, angle + swing, 'ZXY']}>
      <Joint level={0} length={length} joints={joints} />
    </group>
  )
}

const LEGS = [
  { segment: 0, length: 1.12, swing: -0.1 },
  { segment: 1, length: 1.05, swing: 0.2 },
  { segment: 2, length: 0.78, swing: 0.45 },
].flatMap((leg, i) => [1, -1].map((side) => ({ ...leg, side, phase: i * 1.9 + (side < 0 ? Math.PI : 0) })))

function Head({ pace }) {
  const ref = useRef()
  const geometry = useMemo(makeHead, [])
  const setae = useMemo(makeHeadSetae, [])
  const { p, angle } = useMemo(() => frameAt(0.875), [])
  useFrame(() => {
    if (REDUCED) return
    const t = pace.current
    ref.current.rotation.z = angle - 0.22 + Math.sin(t * 0.7) * 0.06
    ref.current.rotation.y = Math.sin(t * 0.43) * 0.1
  })
  return (
    <group ref={ref} position={p} rotation-z={angle - 0.22}>
      <mesh geometry={geometry} userData={{ wire: { rings: 9, spokes: 18 } }} />
      <Setae matrices={setae} />
      {[1, -1].map((s) => (
        <group key={s}>
          {/* ojo sobre un cerco claro */}
          <mesh position={[HEAD.length * 0.6, 0.045, s * 0.212]} scale={[1, 1, 0.55]}>
            <sphereGeometry args={[0.062, 24, 18]} />
          </mesh>
          <mesh userData={{ solid: true }} position={[HEAD.length * 0.61, 0.048, s * 0.232]}>
            <sphereGeometry args={[0.04, 24, 18]} />
          </mesh>
          {/* mandíbula y palpo */}
          <mesh position={[HEAD.length * 0.98, -0.09, s * 0.065]} rotation={[s * 0.35, 0, -1.9]}>
            <coneGeometry args={[0.05, 0.17, 14]} />
          </mesh>
          <mesh position={[HEAD.length * 0.87, -0.19, s * 0.08]} rotation={[0, 0, -2.6]}>
            <coneGeometry args={[0.02, 0.13, 10]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/* Convierte en dibujo a línea todo lo que contiene. Cada volumen se
   queda como máscara de profundidad, que oculta las líneas de detrás, y
   se dibuja tras los granos para no taparlos. */
const mask = new THREE.MeshBasicMaterial({
  colorWrite: false,
  polygonOffset: true,
  polygonOffsetFactor: 2,
  polygonOffsetUnits: 4,
})

function LineArt({ children, color, width }) {
  const ref = useRef()
  const ink = useMemo(
    () => ({
      line: new LineMaterial({ color, linewidth: width, toneMapped: false }),
      fill: new THREE.MeshBasicMaterial({ color, toneMapped: false }),
    }),
    [] // color y grosor se actualizan en useFrame
  )
  const target = useMemo(() => new THREE.Color(color), [color])
  useLayoutEffect(() => {
    const meshes = []
    ref.current.traverse((o) => o.isMesh && meshes.push(o))
    const lines = meshes.map((mesh) => {
      mesh.renderOrder = 2
      // pelos, uñas y ojo: tan finos que van rellenos
      if (mesh.isInstancedMesh || mesh.userData.solid) {
        mesh.material = ink.fill
        return null
      }
      mesh.material = mask
      mesh.renderOrder = 1
      const wire = new LineSegments2(makeWire(mesh.geometry, mesh.userData.wire ?? { rings: 1, spokes: 6 }), ink.line)
      wire.renderOrder = 2
      mesh.add(wire)
      return wire
    })
    return () => lines.forEach((l) => {
      l?.removeFromParent()
      l?.geometry.dispose()
    })
  }, [ink])
  useFrame((_, delta) => {
    ink.fill.color.lerp(target, 1 - Math.exp(-4 * Math.min(delta, 0.05)))
    ink.line.color.copy(ink.fill.color)
    ink.line.linewidth = width
  })
  return <group ref={ref}>{children}</group>
}

/* Encaja el animal en el hueco que deja libre el bloque de texto
   (data-fit) de su sección (data-stage). */
function useFit() {
  const { viewport, size, gl } = useThree()
  const [fit, setFit] = useState({ scale: 0.8, y: 1 })
  useEffect(() => {
    const stage = gl.domElement.closest('[data-stage]')
    const block = stage.querySelector('[data-fit]')
    const measure = () => {
      const unit = viewport.height / size.height // px → escena
      const top = 64
      const bottom = block.getBoundingClientRect().top - stage.getBoundingClientRect().top
      const room = Math.max(bottom - top, 120)
      const scale = Math.min(1.25, (viewport.width * 0.9) / WIDTH, (room * unit * 1.02) / HEIGHT)
      setFit({ scale, y: viewport.height / 2 - (top + room / 2) * unit - 0.12 * scale })
    }
    const ro = new ResizeObserver(measure)
    ro.observe(block)
    measure()
    return () => ro.disconnect()
  }, [viewport.height, viewport.width, size.height, gl])
  return fit
}

export default function CaddisLarva({ code }) {
  const group = useRef()
  const { gl, size, viewport } = useThree()
  const fit = useFit()
  // en pantallas pequeñas la línea adelgaza con el animal
  const px = (fit.scale * WIDTH * size.height) / viewport.height
  const lineWidth = THREE.MathUtils.clamp((LINE_WIDTH * px) / 900, 0.75, 1.6)
  const first = useRef(true)
  const pace = useRef(0) // reloj de la larva: corre más cuando teje
  const busyUntil = useRef(0)
  const onBusy = useCallback((t) => (busyUntil.current = t), [])

  const body = useMemo(
    () => ({ abdomen: makeAbdomen(), thorax: THORAX.map(makeThorax), setae: makeThoraxSetae() }),
    []
  )
  const grains = useMemo(() => makeGrains(SIZE), [])
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uNow: { value: 0 },
      uForce: { value: 0 },
      uRayO: { value: new THREE.Vector3(0, 0, 9) },
      uRayD: { value: new THREE.Vector3(0, 0, -1) },
    }),
    []
  )

  // sin cursor sobre el hero, el estuche permanece cerrado
  const hovering = useRef(false)
  useEffect(() => {
    const stage = gl.domElement.closest('[data-stage]')
    const on = () => (hovering.current = true)
    const off = () => (hovering.current = false)
    stage.addEventListener('pointermove', on)
    stage.addEventListener('pointerleave', off)
    return () => {
      stage.removeEventListener('pointermove', on)
      stage.removeEventListener('pointerleave', off)
    }
  }, [gl])

  const tmp = useMemo(
    () => ({ inv: new THREE.Matrix4(), ray: new THREE.Ray() }),
    []
  )

  useFrame((state, delta) => {
    const d = Math.min(delta, 0.05)
    const ease = 1 - Math.exp(-5 * d)
    const t = state.clock.elapsedTime
    const g = group.current
    const { x, y } = state.pointer

    if (!REDUCED) {
      g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, YAW + x * 0.28 + Math.sin(t * 0.35) * 0.07, ease * 0.6)
      g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, 0.1 - y * 0.14, ease * 0.6)
      uniforms.uTime.value = t
    }
    uniforms.uNow.value = now()
    pace.current += d * (now() < busyUntil.current ? 3.2 : 1)

    const k = first.current ? 1 : ease * 0.6
    first.current = false
    g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, fit.scale, k))
    g.position.y = THREE.MathUtils.lerp(g.position.y, fit.y, k)

    uniforms.uForce.value += ((hovering.current ? 1 : 0) - uniforms.uForce.value) * ease

    // rayo del cursor en el espacio del animal, con inercia
    state.raycaster.setFromCamera(state.pointer, state.camera)
    g.updateWorldMatrix(true, false)
    tmp.ray.copy(state.raycaster.ray).applyMatrix4(tmp.inv.copy(g.matrixWorld).invert())
    uniforms.uRayO.value.copy(tmp.ray.origin)
    uniforms.uRayD.value.lerp(tmp.ray.direction, ease).normalize()
  })

  return (
    <group ref={group} rotation={[0.1, YAW, 0]}>
      <LineArt color={code === null ? LINE_COLOR : LINE_COLOR_WORKING} width={lineWidth}>
        <mesh geometry={body.abdomen} userData={{ wire: { rings: 44, spokes: 10 } }} />
        {body.thorax.map((g, i) => (
          <mesh key={i} geometry={g} userData={{ wire: { rings: 8, spokes: 16 } }} />
        ))}
        <Setae matrices={body.setae} />
        <Head pace={pace} />
        {LEGS.map((leg, i) => (
          <Leg key={i} {...leg} pace={pace} />
        ))}
      </LineArt>
      <Grains items={grains} uniforms={uniforms} code={code} onBusy={onBusy} />
    </group>
  )
}
