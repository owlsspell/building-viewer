import { useState, useEffect, useRef } from 'react'
import { initVanillaScene } from './sandbox/vanilla'
import { FiberScene } from './sandbox/FiberScene'
import { BuildingScene } from './presentation/scene/BuildingScene'
import { InfoPanel } from './presentation/ui/InfoPanel'
import './App.css'

function App() {
  const [mode, setMode] = useState<'viewer' | 'fiber' | 'vanilla'>('viewer')
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (mode === 'vanilla') {
      const container = containerRef.current
      if (!container) return
      const cleanup = initVanillaScene(container)
      return () => {
        cleanup()
      }
    }
  }, [mode])

  return (
    <div style={{ width: '100vw', height: '100vh', margin: 0, padding: 0, overflow: 'hidden', background: '#111', position: 'relative' }}>
      {mode === 'viewer' ? (
        <>
          <BuildingScene />
          <InfoPanel />
        </>
      ) : mode === 'fiber' ? (
        <FiberScene />
      ) : (
        <div
          ref={containerRef}
          style={{ width: '100%', height: '100%', display: 'block' }}
        />
      )}

      {/* UI Overlay */}
      <div style={{
        position: 'absolute',
        top: '20px',
        left: '20px',
        color: '#fff',
        fontFamily: 'sans-serif',
        background: 'rgba(0, 0, 0, 0.8)',
        padding: '16px',
        borderRadius: '8px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
        zIndex: 10
      }}>
        <h2 style={{ margin: '0 0 8px 0', fontSize: '18px' }}>
          {mode === 'viewer' ? 'Building Viewer (Stage 2)' : mode === 'fiber' ? 'React Three Fiber Sandbox' : 'Vanilla Three.js Sandbox'}
        </h2>
        <p style={{ margin: '0 0 12px 0', fontSize: '14px', opacity: 0.8 }}>
          {mode === 'viewer'
            ? 'Interactive raycasting and Zustand state management.'
            : mode === 'fiber'
            ? 'Rendered declaratively using R3F <Canvas> and useFrame hook.'
            : 'Rendered imperatively using raw Three.js API + requestAnimationFrame.'}
        </p>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => setMode('viewer')}
            style={{
              padding: '6px 12px',
              background: mode === 'viewer' ? '#22c55e' : '#333',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}
          >
            Viewer
          </button>
          <button
            onClick={() => setMode('fiber')}
            style={{
              padding: '6px 12px',
              background: mode === 'fiber' ? '#22c55e' : '#333',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}
          >
            R3F Mode
          </button>
          <button
            onClick={() => setMode('vanilla')}
            style={{
              padding: '6px 12px',
              background: mode === 'vanilla' ? '#22c55e' : '#333',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}
          >
            Vanilla Mode
          </button>
        </div>
      </div>
    </div>
  )
}

export default App



