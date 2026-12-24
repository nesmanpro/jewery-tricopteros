import { useState } from 'react'
import { NeutralToneMapping } from 'three'
import { Canvas } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import Studio from './Studio.jsx'
import CaddisLarva from './CaddisLarva.jsx'

// resolución nativa (hasta 2×) para que los granos se vean nítidos
const MAX_DPR = Math.min(window.devicePixelRatio || 1, 2)
const MIN_DPR = Math.min(MAX_DPR, 1.25)

export default function CaddisScene({ active = true, code = null }) {
  const [dpr, setDpr] = useState(MAX_DPR)

  return (
    <Canvas
      dpr={dpr}
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [0, 0, 9], fov: 40 }}
      gl={{ antialias: true, alpha: true, toneMapping: NeutralToneMapping, powerPreference: 'high-performance', stencil: false }}
    >
      <PerformanceMonitor onDecline={() => setDpr(MIN_DPR)} onIncline={() => setDpr(MAX_DPR)} flipflops={3} />

      <Studio />
      <CaddisLarva code={code} />
    </Canvas>
  )
}
