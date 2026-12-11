import { useFrame } from '@react-three/fiber'
import { useRef, useEffect } from 'react'
import * as THREE from 'three'
import { useSelectionStore } from '../../application/useSelectionStore'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'

interface CameraRigProps {
  controlsRef: React.RefObject<OrbitControlsImpl | null>
}

export function CameraRig({ controlsRef }: CameraRigProps) {
  const { selectedFloorId } = useSelectionStore()

  // Target vectors for camera position and controls target
  const targetCameraPos = useRef(new THREE.Vector3(10, 10, 10))
  const targetControlsTarget = useRef(new THREE.Vector3(0, 0, 0))

  useEffect(() => {
    switch (selectedFloorId) {
      case 'floor-1':
        targetCameraPos.current.set(6, 2, 6)
        targetControlsTarget.current.set(0, -0.5, 0)
        break
      case 'floor-2':
        targetCameraPos.current.set(6, 4, 6)
        targetControlsTarget.current.set(0, 0.5, 0)
        break
      case 'floor-3':
        targetCameraPos.current.set(6, 6, 6)
        targetControlsTarget.current.set(0, 1.5, 0)
        break
      case 'floor-4':
        targetCameraPos.current.set(6, 8, 6)
        targetControlsTarget.current.set(0, 2.5, 0)
        break
      default:
        // Overview / reset view
        targetCameraPos.current.set(10, 10, 10)
        targetControlsTarget.current.set(0, 0, 0)
        break
    }
  }, [selectedFloorId])

  useFrame((state, delta) => {
    const camera = state.camera
    const controls = controlsRef.current

    // Smoothly interpolate camera position using lerp
    camera.position.lerp(targetCameraPos.current, delta * 4)

    if (controls) {
      controls.target.lerp(targetControlsTarget.current, delta * 4)
      controls.update()
    }
  })

  return null
}

