import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'

//https://r3f.docs.pmnd.rs/getting-started/your-first-scene
// Used this to create sphere

//https://www.youtube.com/watch?v=5wRiJU2DLxM
//Understand how to use "useRef" and "useFrame"

export default function SimpleSphere() {
  const sphereRef = useRef()
  useFrame((_, delta) => {
    if (!sphereRef.current) return
    sphereRef.current.rotation.y += delta * 0.3
  })

  return (
    <mesh ref={sphereRef}>
      <sphereGeometry args={[1, 64, 64]} />
      <meshStandardMaterial color="#7aa7ff" roughness={0.0} metalness={0.0} />
    </mesh>
  )
}
