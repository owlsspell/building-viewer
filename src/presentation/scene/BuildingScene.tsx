import { Canvas } from '@react-three/fiber'
import { OrbitControls, Center, GizmoHelper, GizmoViewport } from '@react-three/drei'
import { BuildingModel } from './BuildingModel'
import { CameraRig } from './CameraRig'
import { useRef } from 'react'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'

export function BuildingScene() {
  const controlsRef = useRef<OrbitControlsImpl | null>(null)

  return (
    <Canvas
      camera={{ position: [10, 10, 10], fov: 50 }}
      shadows
      style={{ width: '100%', height: '100%', background: '#1e1e24' }}
    >
      {/* Ambient light for soft overall illumination */}
      <ambientLight intensity={0.7} />

      {/* Directional light simulating sunlight, casting shadows */}
      <directionalLight
        position={[15, 20, 15]}
        intensity={1.5}
        castShadow
        shadow-mapSize={[2048, 2048]}
      />

      {/* Ground reference helper grid */}
      <gridHelper args={[40, 40, '#444444', '#222222']} position={[0, -12.87, 0]} />

      {/* Center centers the loaded building model automatically at origin */}
      <Center>
        <BuildingModel />
      </Center>

      {/* Camera controls with damping enabled */}
      <OrbitControls ref={controlsRef} makeDefault enableDamping dampingFactor={0.05} />

      {/* Camera rig for smooth fly-to animations */}
      <CameraRig controlsRef={controlsRef} />

      {/* Orientation gizmo in the corner */}
      <GizmoHelper alignment="bottom-right" margin={[80, 80]}>
        <GizmoViewport axisColors={['#ff3653', '#009b52', '#3b82f6']} labelColor="#fff" />
      </GizmoHelper>
    </Canvas>
  )
}
