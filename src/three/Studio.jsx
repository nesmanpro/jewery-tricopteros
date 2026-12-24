import { Environment, Lightformer } from '@react-three/drei'

// estudio de luz propio: los reflejos del oro, sin descargar HDRIs
export default function Studio() {
  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 6, 5]} intensity={2.4} color="#fff1d6" />
      <directionalLight position={[-5, 1, -4]} intensity={1.6} color="#dfe9e0" />
      <Environment resolution={256} frames={1}>
        <color attach="background" args={['#b9b19c']} />
        <Lightformer intensity={5} position={[0, 5, 2]} rotation-x={Math.PI / 2} scale={[9, 2.5, 1]} color="#fff0d0" />
        <Lightformer intensity={3} position={[5, 1, 4]} scale={[2, 5, 1]} target={[0, 0, 0]} color="#ffe2ad" />
        <Lightformer intensity={2} position={[-6, 1, 2]} scale={[2, 5, 1]} target={[0, 0, 0]} color="#eef3ea" />
        <Lightformer intensity={0.8} position={[0, -4, 3]} scale={[8, 2, 1]} target={[0, 0, 0]} color="#c9a227" />
      </Environment>
    </>
  )
}
