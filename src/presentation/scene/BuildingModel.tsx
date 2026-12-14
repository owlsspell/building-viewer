import { useGLTF } from '@react-three/drei'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { useSelectionStore } from '../../application/useSelectionStore'

interface FloorNodeData {
  object: THREE.Object3D
  originalY: number
  floorIndex: number
}

export function BuildingModel() {
  const { scene } = useGLTF('/models/apartment-building.glb')
  const { setSelectedFloorId, isExploded } = useSelectionStore()
  
  const floorNodesRef = useRef<FloorNodeData[]>([])

  useEffect(() => {
    const floorsMap = new Map<number, { object: THREE.Object3D; originalY: number }>()

    scene.traverse((child) => {
      const match = child.name.match(/floor[_-]?(\d+)/i)
      if (match) {
        const floorNum = parseInt(match[1], 10)
        // Store unique floor parent/group objects if found
        if (!floorsMap.has(floorNum)) {
          floorsMap.set(floorNum, {
            object: child,
            originalY: child.position.y,
          })
        }
      }
    })

    const nodes: FloorNodeData[] = []
    floorsMap.forEach((data, floorNum) => {
      nodes.push({
        object: data.object,
        originalY: data.originalY,
        floorIndex: floorNum,
      })
    })

    floorNodesRef.current = nodes
    console.log('Discovered floor nodes for exploded view:', nodes.length)
  }, [scene])

  // Animate floors positions using lerp in useFrame
  useFrame(() => {
    floorNodesRef.current.forEach(({ object, originalY, floorIndex }) => {
      // Offset multiplier: higher floors get more offset when exploded
      const targetY = isExploded ? originalY + (floorIndex - 1) * 2.2 : originalY
      object.position.y = THREE.MathUtils.lerp(object.position.y, targetY, 0.1)
    })
  })

  // Handle pointer over mesh
  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    if (e.object instanceof THREE.Mesh) {
      document.body.style.cursor = 'pointer'
    }
  }

  // Handle pointer out of mesh
  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    document.body.style.cursor = 'default'
  }

  // Handle click on mesh - cycles through floors for demonstration
  const handleClick = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    if (e.object instanceof THREE.Mesh) {
      let curr: THREE.Object3D | null = e.object
      let foundFloorId: string | null = null

      while (curr) {
        const parentName = curr.name || ''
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
