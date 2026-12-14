import { useGLTF } from '@react-three/drei'
import type { ThreeEvent } from '@react-three/fiber'
import { useState, useEffect } from 'react'
import * as THREE from 'three'
import { useSelectionStore } from '../../application/useSelectionStore'

export function BuildingModel() {
  const { scene } = useGLTF('/models/apartment-building.glb')
  const [hoveredMesh, setHoveredMesh] = useState<THREE.Mesh | null>(null)
  const { setSelectedFloorId } = useSelectionStore()

  useEffect(() => {
    scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        console.log('Mesh:', child.name, '| Parent:', child.parent?.name)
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
      // Traverse upwards from the clicked mesh to find a parent with "Floor_X" name
      let curr: THREE.Object3D | null = e.object
      let foundFloorId: string | null = null

      while (curr) {
        const parentName = curr.name || ''
        // Match patterns like "Floor_4", "floor4", "floor-2", etc.
        const match = parentName.match(/floor[_-]?(\d+)/i)
        if (match) {
          const floorNumber = match[1]
          foundFloorId = `floor-${floorNumber}`
          break
        }
        curr = curr.parent
      }

      if (foundFloorId) {
        console.log('Successfully selected via parent name:', foundFloorId)
        setSelectedFloorId(foundFloorId)
      } else {
        console.warn('Clicked mesh has no floor parent name:', e.object.name)
      }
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