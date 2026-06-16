import { Suspense, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { AdaptiveDpr, PerformanceMonitor } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import CaddisLarva from './CaddisLarva.jsx'

export default function CaddisScene() {
  const [dpr, setDpr] = useState(1.4)

  return (
    <Canvas
      dpr={dpr}
      camera={{ position: [0, 0, 9], fov: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', stencil: false }}
    >
      <color attach="background" args={['#0c0b07']} />

      <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(1.5)} flipflops={3} />

      <Suspense fallback={null}>
        <CaddisLarva />
      </Suspense>

      <EffectComposer multisampling={4} disableNormalPass>
        <Bloom intensity={0.85} luminanceThreshold={0.62} luminanceSmoothing={0.3} mipmapBlur radius={0.7} />
        <Vignette eskil={false} offset={0.2} darkness={0.9} />
      </EffectComposer>

      <AdaptiveDpr pixelated />
    </Canvas>
  )
}
