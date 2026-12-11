import { useGLTF } from '@react-three/drei'

export function BuildingModel() {
  // Load the GLB model from public folder
  const { scene } = useGLTF('/models/building.glb')

  return (
    <primitive
      object={scene}
      scale={1}
      position={[0, 2, 0]}
    />
  )
}

// Preload the model for better performance
useGLTF.preload('/models/building.glb')
