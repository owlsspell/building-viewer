import { useGLTF } from '@react-three/drei'
import type { ThreeEvent } from '@react-three/fiber'
import { useState, useEffect } from 'react'
import * as THREE from 'three'
import { useSelectionStore } from '../../application/useSelectionStore'

export function BuildingModel() {
  const { scene } = useGLTF('/models/apartment-building.glb')
  const [hoveredMesh, setHoveredMesh] = useState<THREE.Mesh | null>(null)
  const { setSelectedFloorId } = useSelectionStore()
  console.log('hoveredMesh', hoveredMesh?.userData.name)

  // Inspect model structure on mount to understand its nodes and meshes
  useEffect(() => {
    console.log('--- Building GLTF Scene Structure ---')
    scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        console.log('Mesh found:', child.name, child)
      }
    })
  }, [scene])

  // Handle pointer over mesh
  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    if (e.object instanceof THREE.Mesh) {
      setHoveredMesh(e.object)
      document.body.style.cursor = 'pointer'
    }
  }

  // Handle pointer out of mesh
  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    setHoveredMesh(null)
    document.body.style.cursor = 'default'
  }

  // Handle click on mesh - cycles through floors for demonstration
  const handleClick = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    if (e.object instanceof THREE.Mesh) {
      console.log('Clicked mesh:', e.object.name || e.object.uuid)
      const floors = ['floor-1', 'floor-2', 'floor-3', 'floor-4', 'floor-5', 'floor-6']
      const current = useSelectionStore.getState().selectedFloorId
      const currentIndex = current ? floors.indexOf(current) : -1
      const nextIndex = (currentIndex + 1) % floors.length
      setSelectedFloorId(floors[nextIndex])
    }
  }

  return (
    <group
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    >
      <primitive
        object={scene}
        scale={1}
        position={[0, 0, 0]}
      />
    </group>
  )
}

// Preload the model for better performance
useGLTF.preload('/models/apartment-building.glb')


