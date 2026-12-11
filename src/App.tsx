import { useEffect, useRef } from 'react'
import { initVanillaScene } from './sandbox/vanilla'
import './App.css'

function App() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    // Initialize the vanilla Three.js scene and get the cleanup function
    const cleanup = initVanillaScene(container)

    return () => {
      cleanup()
    }
  }, [])

  return (
    <div style={{ width: '100vw', height: '100vh', margin: 0, padding: 0, overflow: 'hidden', background: '#111' }}>
      <div
        ref={containerRef}
        style={{ width: '100%', height: '100%', display: 'block' }}
      />
      <div style={{
        position: 'absolute',
        top: '20px',
        left: '20px',
        color: '#fff',
        fontFamily: 'sans-serif',
        background: 'rgba(0, 0, 0, 0.7)',
        padding: '16px',
        borderRadius: '8px',
        pointerEvents: 'none'
      }}>
        <h2>Vanilla Three.js Sandbox</h2>
        <p>Rotating cube rendered via pure Three.js API + requestAnimationFrame.</p>
      </div>
    </div>
  )
}

export default App

