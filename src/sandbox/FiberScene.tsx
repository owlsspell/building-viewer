import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import type { Mesh } from 'three'

interface RotatingCubeProps {
  position?: [number, number, number]
  color?: string | number
}

/**
 * A spinning cube component using React Three Fiber's useFrame hook.
 * 
 * Concepts demonstrated:
 * - React Props: React components receive arguments as an object called `props`. 
 *   To accept custom properties like `position`, we destructure them from the props object: `{ position = [0, 0, 0] }`.
 */
function RotatingCube({ position = [0, 0, 0], color = 0x22c55e }: RotatingCubeProps) {
  const meshRef = useRef<Mesh>(null)

  // useFrame runs on every frame render loop
  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.x += delta
      meshRef.current.rotation.y += delta
    }
  })

  return (
    <mesh ref={meshRef} position={position}>
      <boxGeometry args={[1.2, 1.2, 1.2]} />
      <meshBasicMaterial color={color} wireframe />
    </mesh>
  )
}

/**
 * FiberScene wraps the 3D objects in an R3F <Canvas>.
 * 
 * Concepts demonstrated:
 * - <Canvas>: Automatically sets up a THREE.Scene, THREE.PerspectiveCamera, and THREE.WebGLRenderer,
 *   handles window resize events, and cleans up resources on unmount.
 */

export function FiberScene() {
  return (
    <Canvas camera={{ position: [0, 0, 6], fov: 75 }}>
      <color attach="background" args={['#111111']} />
      {/* Central cube */}
      <RotatingCube position={[0, 0, 0]} color={0x22c55e} />
      {/* Left cube */}
      <RotatingCube position={[-2.5, 0, 0]} color={0x3b82f6} />
      {/* Right cube */}
      <RotatingCube position={[2.5, 0, 0]} color={0xec4899} />
    </Canvas>
  )
}

