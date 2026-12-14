import { useFrame, useThree } from '@react-three/fiber'
import { useRef, useEffect } from 'react'
import * as THREE from 'three'
import { useSelectionStore } from '../../application/useSelectionStore'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'

interface CameraRigProps {
  controlsRef: React.RefObject<OrbitControlsImpl | null>
}

// Coordinates after <Center>: building center at (0, 0, 0)
const FIRST_FLOOR_Y = -8.1 // center of floor_1
const FLOOR_HEIGHT = 3
const EXPLODE_GAP = 2.2 // same as in BuildingModel

export function CameraRig({ controlsRef }: CameraRigProps) {
  const selectedFloorId = useSelectionStore((s) => s.selectedFloorId)
  const isExploded = useSelectionStore((s) => s.isExploded)
  const camera = useThree((s) => s.camera)

  const goalPosition = useRef(new THREE.Vector3())
  const goalTarget = useRef(new THREE.Vector3())
  const isFlying = useRef(false)

  // Once user takes over controls, flight stops
  useEffect(() => {
    const controls = controlsRef.current
    if (!controls) return

    const stop = () => {
      isFlying.current = false
    }
    controls.addEventListener('start', stop)
    return () => controls.removeEventListener('start', stop)
  }, [controlsRef])

  // New flight triggered only when selected floor or exploded mode changes
  useEffect(() => {
    const floor = selectedFloorId ? Number(selectedFloorId.replace('floor-', '')) : null

    let targetY: number
    let distance: number
    let height: number

    if (floor !== null) {
      targetY = FIRST_FLOOR_Y + (floor - 1) * FLOOR_HEIGHT
      if (isExploded) targetY += floor * EXPLODE_GAP
      distance = 35
      height = 2.5
    } else {
      // Overview: exploded building is taller, so fly further away
      targetY = isExploded ? 7.7 : 0
      distance = isExploded ? 67 : 50
      height = 15
    }

    // Preserve the viewing angle/side from which user is currently looking at the building
    const current = controlsRef.current?.target ?? new THREE.Vector3()
    const azimuth = Math.atan2(camera.position.x - current.x, camera.position.z - current.z)

    goalTarget.current.set(0, targetY, 0)
    goalPosition.current.set(
      Math.sin(azimuth) * distance,
      targetY + height,
      Math.cos(azimuth) * distance
    )
    isFlying.current = true
  }, [selectedFloorId, isExploded, camera, controlsRef])

  useFrame((state, delta) => {
    const controls = controlsRef.current
    if (!isFlying.current || !controls) return

    const t = 1 - Math.exp(-4 * delta)
    state.camera.position.lerp(goalPosition.current, t)
    controls.target.lerp(goalTarget.current, t)
    controls.update()

    if (state.camera.position.distanceTo(goalPosition.current) < 0.05) {
      isFlying.current = false
    }
  })

  return null
}