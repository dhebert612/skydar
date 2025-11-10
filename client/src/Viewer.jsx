import { Canvas } from '@react-three/fiber'
import { OrbitControls, Environment, Html } from '@react-three/drei'
import { Suspense } from 'react'
import PlanetSphere from './Sphere'

//https://r3f.docs.pmnd.rs/api/canvas
//I used this as reference for customizing the canvas

export default function Viewer({ planet }) {
    const textureURL = `${import.meta.env.BASE_URL}images/${(planet?.name || 'earth').toLowerCase()}.jpg`;
    const rotationHours = planet?.periodScale ?? 24;
    const tiltDeg = planet?.tiltDeg ?? 0;

    const fov = 45

  return (
    <div className="viewerContainer">
      <Canvas camera={{ position: [0, 0, 4], fov: fov }}>
        <ambientLight intensity={0.25} />
        <directionalLight position={[5, 5, 5]} intensity={1.1}/>

        <Suspense fallback={<Html center>Loading…</Html>}>
        <Environment preset="sunset" />
          <PlanetSphere
            textureURL={textureURL}
            rotationHours={rotationHours}
            tiltDeg={tiltDeg}
          />
        </Suspense>

        <OrbitControls enableDamping dampingFactor={0.05}  enableZoom={false}/>
      </Canvas>
    </div>
  )
}
