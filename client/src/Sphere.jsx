import { useRef } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import { TextureLoader, SRGBColorSpace } from 'three'

//https://r3f.docs.pmnd.rs/getting-started/your-first-scene
// Used this to create sphere

//https://www.youtube.com/watch?v=5wRiJU2DLxM
//Understand how to use "useRef" and "useFrame"

//https://www.youtube.com/watch?v=mb7Jr8awsLI
//For applying textures to the sphere

export default function PlanetSphere() {
  const texture = useLoader(TextureLoader, '../images/earth.jpg')
  texture.colorSpace = SRGBColorSpace

  const sphereRef = useRef()
  useFrame((_, delta) => {
    if (!sphereRef.current) return
    sphereRef.current.rotation.y += delta * 0.3
  })

  return (
    <mesh ref={sphereRef}>
      <sphereGeometry args={[1, 64, 64]} />
      <meshStandardMaterial map={texture} roughness={0.8} metalness={0.0} />
    </mesh>
  )
}
