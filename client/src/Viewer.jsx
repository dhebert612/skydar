import { Canvas } from '@react-three/fiber'
import { OrbitControls, Environment, Html } from '@react-three/drei'
import { Suspense } from 'react'
import SimpleSphere from './Sphere'

//https://r3f.docs.pmnd.rs/api/canvas
//I used this as reference for customizing the canvas

export default function Viewer() {
  return (
    <div className="viewerContainer">
      <Canvas camera={{ position: [4, 0, 0], fov: 45 }}>
        <ambientLight intensity={0.2} />
        <directionalLight position={[5, 5, 5]} intensity={1.2}/>

        <Suspense fallback={<Html center>Loading…</Html>}>
        <Environment preset="sunset" />
          <SimpleSphere />
        </Suspense>

        <OrbitControls enableDamping dampingFactor={0.05}  enableZoom={false}/>
      </Canvas>
    </div>
  )
}
