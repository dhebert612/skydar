import { useRef } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import { TextureLoader, SRGBColorSpace } from 'three'
import { MathUtils } from 'three';

//https://r3f.docs.pmnd.rs/getting-started/your-first-scene
// Used this to create sphere

//https://www.youtube.com/watch?v=5wRiJU2DLxM
//Understand how to use "useRef" and "useFrame"

//https://www.youtube.com/watch?v=mb7Jr8awsLI
//For applying textures to the sphere

export default function PlanetSphere({ textureURL, radiusScale, rotationHours, tiltDeg }) {
  const texture = useLoader(TextureLoader, textureURL)
  texture.colorSpace = SRGBColorSpace

  const spin = (2 * Math.PI) / (Math.abs(rotationHours))
  const direction = Math.sign(rotationHours);

  const sphereRef = useRef()
  useFrame((_, delta) => {
    if (!sphereRef.current) return
    sphereRef.current.rotation.y += delta * direction * spin;
  })

  return (
    <group rotation={[0, 0, MathUtils.degToRad(tiltDeg)]} scale={[radiusScale, radiusScale, radiusScale]}>
      <mesh ref={sphereRef}>
        <sphereGeometry args={[1, 64, 64]} />
        <meshStandardMaterial map={texture} roughness={1} metalness={0} />
      </mesh>
    </group>
  )
}
