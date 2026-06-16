import { useMemo, useRef } from 'react'
import { useFrame, useLoader, useThree } from '@react-three/fiber'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'
import * as THREE from 'three'

/* ──────────────────────────────────────────────────────────────
   Hero a partir de los SVG del usuario (ambos en el mismo marco/
   viewBox, con un <rect> de referencia que se ignora):
   · larva2.0.svg   → se dibuja intacto, como líneas nítidas.
   · estuche2.0.svg → nube de partículas difusas (más densas y
     grandes sobre el trazo, dispersándose y apagándose alrededor,
     como un sombreado) que reacciona al cursor (tipo Noomo).
   ────────────────────────────────────────────────────────────── */

// — composición (unidades de escena) —
const FRAME_WIDTH = 6.0 // ancho del recuadro común mapeado a la escena
const FRAME_OFFSET = [0, 0.1]
const CASE_SHRINK = 1.0 // tamaño/disposición ya definidos en el SVG

// — partículas difusas (densidad alta) —
const BASE_SPACING = 8 // px-SVG entre puntos base del trazo (menor = más densas)
const HALO_PER_POINT = 5 // partículas dispersas por punto base
const HALO_SPREAD = 40 // px-SVG de dispersión alrededor del trazo

const COL_BONE = new THREE.Color('#cfc8b4')
const COL_GOLD = new THREE.Color('#e7c25a')
const L_BONE = new THREE.Color('#c7bfa6')

function makeDotTexture() {
  const s = 64
  const c = document.createElement('canvas')
  c.width = c.height = s
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.45, 'rgba(255,255,255,0.8)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, s, s)
  const t = new THREE.CanvasTexture(c)
  t.needsUpdate = true
  return t
}

const isRect = (path) => path.userData?.node?.nodeName === 'rect'

export default function CaddisLarva() {
  const group = useRef()
  const pointsRef = useRef()
  const matRef = useRef()
  const dot = useMemo(makeDotTexture, [])

  // Scale scene so it fits portrait mobile: FRAME_WIDTH is 6 scene units,
  // leave a 15% margin so the drawing never clips on narrow viewports.
  const { viewport } = useThree()
  const sceneScale = Math.min(1, (viewport.width * 0.85) / FRAME_WIDTH)

  const larvaData = useLoader(SVGLoader, '/assets/larva2.0.svg')
  const caseData = useLoader(SVGLoader, '/assets/estuche3.0.svg')

  // marco común (viewBox compartido por ambos SVG)
  const frame = useMemo(() => {
    const vb = (larvaData.xml.getAttribute('viewBox') || '0 0 1229 554').split(/\s+/).map(Number)
    const VBW = vb[2]
    const VBH = vb[3]
    const s = FRAME_WIDTH / VBW
    const cx = VBW / 2
    const cy = VBH / 2
    return {
      mapX: (x) => (x - cx) * s + FRAME_OFFSET[0],
      mapY: (y) => (cy - y) * s + FRAME_OFFSET[1], // y invertida (SVG → escena)
    }
  }, [larvaData])

  // ── LARVA → líneas (marco común) ──
  const larvaPos = useMemo(() => {
    const seg = []
    larvaData.paths.forEach((p) => {
      if (isRect(p)) return
      p.subPaths.forEach((sp) => {
        const pts = sp.getPoints(24)
        for (let i = 0; i < pts.length - 1; i++) {
          seg.push(frame.mapX(pts[i].x), frame.mapY(pts[i].y), 0)
          seg.push(frame.mapX(pts[i + 1].x), frame.mapY(pts[i + 1].y), 0)
        }
      })
    })
    return new Float32Array(seg)
  }, [larvaData, frame])

  const larvaCol = useMemo(() => {
    const arr = new Float32Array(larvaPos.length)
    for (let i = 0; i < larvaPos.length; i += 3) {
      arr[i] = L_BONE.r
      arr[i + 1] = L_BONE.g
      arr[i + 2] = L_BONE.b
    }
    return arr
  }, [larvaPos])

  // ── ESTUCHE → partículas difusas (marco común, −20%, sombreado) ──
  const caseGeo = useMemo(() => {
    // puntos base a lo largo de cada trazo (+ flag de oro por fragmento)
    const basePts = []
    caseData.paths.forEach((p) => {
      if (isRect(p)) return
      const gold = Math.random() < 0.18
      p.subPaths.forEach((sp) => {
        const len = sp.getLength()
        const n = Math.max(1, Math.round(len / BASE_SPACING))
        sp.getSpacedPoints(n).forEach((v) => basePts.push({ x: v.x, y: v.y, gold }))
      })
    })

    // centro del estuche (para encoger sin desplazar)
    let minx = Infinity, miny = Infinity, maxx = -Infinity, maxy = -Infinity
    basePts.forEach(({ x, y }) => {
      if (x < minx) minx = x
      if (x > maxx) maxx = x
      if (y < miny) miny = y
      if (y > maxy) maxy = y
    })
    const ccx = frame.mapX((minx + maxx) / 2)
    const ccy = frame.mapY((miny + maxy) / 2)
    const place = (x, y) => [
      ccx + CASE_SHRINK * (frame.mapX(x) - ccx),
      ccy + CASE_SHRINK * (frame.mapY(y) - ccy),
    ]

    const pos = []
    const col = []
    const scl = []
    const c = new THREE.Color()
    const emit = (sx, sy, t, gold) => {
      // t = 0 sobre el trazo, 1 en el borde del halo
      pos.push(sx, sy, 0)
      const sizeF = THREE.MathUtils.lerp(1.0, 0.28, t) * (0.85 + Math.random() * 0.3)
      scl.push(sizeF)
      const bright = THREE.MathUtils.lerp(1.0, 0.18, t)
      const isGold = gold || Math.random() < 0.05
      c.copy(isGold ? COL_GOLD : COL_BONE).multiplyScalar((isGold ? 1.5 : 0.7) * bright)
      col.push(c.r, c.g, c.b)
    }

    const spreadScene = HALO_SPREAD * (FRAME_WIDTH / 1229) * CASE_SHRINK
    basePts.forEach(({ x, y, gold }) => {
      const [bx, by] = place(x, y)
      emit(bx, by, 0, gold) // núcleo sobre el trazo
      for (let h = 0; h < HALO_PER_POINT; h++) {
        const rt = Math.pow(Math.random(), 1.7) // sesgado hacia el trazo
        const ang = Math.random() * Math.PI * 2
        const r = rt * spreadScene
        emit(bx + Math.cos(ang) * r, by + Math.sin(ang) * r, rt, gold)
      }
    })

    return {
      positions: new Float32Array(pos),
      colors: new Float32Array(col),
      scales: new Float32Array(scl),
      count: pos.length / 3,
    }
  }, [caseData, frame])

  const base = useMemo(() => caseGeo.positions.slice(), [caseGeo])
  const current = useMemo(() => caseGeo.positions.slice(), [caseGeo])
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), [])
  const hit = useMemo(() => new THREE.Vector3(), [])
  const local = useMemo(() => new THREE.Vector3(), [])

  const uniforms = useMemo(
    () => ({ uTex: { value: dot }, uSize: { value: 0.07 }, uScale: { value: 700 } }),
    [dot]
  )

  useFrame((state, delta) => {
    if (!group.current || !pointsRef.current) return
    const d = Math.min(delta, 0.05)

    const px = state.pointer.x
    const py = state.pointer.y
    group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, px * 0.16, 0.05)
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, -py * 0.12, 0.05)

    if (matRef.current) matRef.current.uniforms.uScale.value = 0.5 * state.size.height * state.viewport.dpr

    state.raycaster.setFromCamera(state.pointer, state.camera)
    let mx = 9999
    let my = 9999
    if (state.raycaster.ray.intersectPlane(plane, hit)) {
      local.copy(hit)
      group.current.worldToLocal(local)
      mx = local.x
      my = local.y
    }

    const R = 0.85
    const R2 = R * R
    const arr = current
    const k = 1 - Math.pow(0.0025, d)
    const count = caseGeo.count
    for (let i = 0; i < count; i++) {
      const ix = i * 3
      const bx = base[ix]
      const by = base[ix + 1]
      let tx = bx
      let ty = by
      let tz = base[ix + 2]
      const dx = bx - mx
      const dy = by - my
      const dist2 = dx * dx + dy * dy
      if (dist2 < R2) {
        const dist = Math.sqrt(dist2) || 0.0001
        const force = (1 - dist / R) * 1.3
        tx += (dx / dist) * force
        ty += (dy / dist) * force
        tz += force * 0.5
      }
      arr[ix] += (tx - arr[ix]) * k
      arr[ix + 1] += (ty - arr[ix + 1]) * k
      arr[ix + 2] += (tz - arr[ix + 2]) * k
    }
    const attr = pointsRef.current.geometry.attributes.position
    attr.array.set(arr)
    attr.needsUpdate = true
  })

  return (
    <group ref={group} scale={sceneScale}>
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[larvaPos, 3]} />
          <bufferAttribute attach="attributes-color" args={[larvaCol, 3]} />
        </bufferGeometry>
        <lineBasicMaterial vertexColors transparent opacity={0.8} depthTest={false} depthWrite={false} toneMapped={false} />
      </lineSegments>

      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[caseGeo.positions, 3]} />
          <bufferAttribute attach="attributes-aColor" args={[caseGeo.colors, 3]} />
          <bufferAttribute attach="attributes-aScale" args={[caseGeo.scales, 1]} />
        </bufferGeometry>
        <shaderMaterial
          ref={matRef}
          uniforms={uniforms}
          transparent
          depthTest={false}
          depthWrite={false}
          vertexShader={`
            attribute vec3 aColor;
            attribute float aScale;
            uniform float uSize;
            uniform float uScale;
            varying vec3 vColor;
            void main() {
              vColor = aColor;
              vec4 mv = modelViewMatrix * vec4(position, 1.0);
              gl_PointSize = uSize * aScale * (uScale / -mv.z);
              gl_Position = projectionMatrix * mv;
            }
          `}
          fragmentShader={`
            uniform sampler2D uTex;
            varying vec3 vColor;
            void main() {
              vec4 t = texture2D(uTex, gl_PointCoord);
              if (t.a < 0.05) discard;
              gl_FragColor = vec4(vColor, t.a);
            }
          `}
        />
      </points>
    </group>
  )
}
