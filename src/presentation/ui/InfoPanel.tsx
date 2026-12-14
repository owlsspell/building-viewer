import { useEffect, useState } from 'react'
import { useSelectionStore } from '../../application/useSelectionStore'
import { apartmentRepository } from '../../infrastructure/ApartmentRepository'
import type { Floor } from '../../domain/types'

const FLOORS = ['floor-1', 'floor-2', 'floor-3', 'floor-4', 'floor-5', 'floor-6']

export function InfoPanel() {
  const { selectedFloorId, setSelectedFloorId, isExploded, toggleExplodedView } = useSelectionStore()
  const [floorData, setFloorData] = useState<Floor | null>(null)

  useEffect(() => {
    if (!selectedFloorId) {
      return
    }
    apartmentRepository.getFloorById(selectedFloorId).then((floor) => {
      setFloorData(floor || null)
    })
  }, [selectedFloorId])

  const currentIndex = selectedFloorId ? FLOORS.indexOf(selectedFloorId) : -1

  const handlePrev = () => {
    if (currentIndex <= 0) {
      setSelectedFloorId(FLOORS[FLOORS.length - 1])
    } else {
      setSelectedFloorId(FLOORS[currentIndex - 1])
    }
  }

  const handleNext = () => {
    if (currentIndex === -1 || currentIndex >= FLOORS.length - 1) {
      setSelectedFloorId(FLOORS[0])
    } else {
      setSelectedFloorId(FLOORS[currentIndex + 1])
    }
  }

  return (
    <div style={panelStyle}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h3 style={{ margin: 0, fontSize: '18px' }}>
          {floorData?.name || 'Building Overview'}
        </h3>
        {selectedFloorId && (
          <button onClick={() => setSelectedFloorId(null)} style={closeButtonStyle} title="Reset to Overview">
            ✕
          </button>
        )}
      </div>

      <div style={navControlsStyle}>
        <button onClick={handlePrev} style={navButtonStyle} title="Previous Floor">
          ◀ Prev
        </button>

        <select
          value={selectedFloorId || 'overview'}
          onChange={(e) => setSelectedFloorId(e.target.value === 'overview' ? null : e.target.value)}
          style={selectStyle}
        >
          <option value="overview">🌐 Full Overview</option>
          {FLOORS.map((id, index) => (
            <option key={id} value={id}>
              Floor {index + 1} {index === 0 ? '(Lobby)' : ''}
            </option>
          ))}
        </select>

        <button onClick={handleNext} style={navButtonStyle} title="Next Floor">
          Next ▶
        </button>
      </div>

      <button
        onClick={toggleExplodedView}
        style={{
          ...explodedButtonStyle,
          background: isExploded ? '#ef4444' : '#10b981',
        }}
      >
        {isExploded ? '📦 Collapse Building' : '🚀 Exploded View'}
      </button>

      {!selectedFloorId ? (
        <p style={{ opacity: 0.7, fontSize: '14px', marginTop: '12px' }}>
          Use the navigation panel above to select a floor and inspect apartments.
        </p>
      ) : (
        <div style={{ marginTop: '16px' }}>
          <p style={{ fontSize: '13px', opacity: 0.8, marginBottom: '12px' }}>
            Level {floorData?.level} • {floorData?.apartments.length || 0} apartments available
          </p>

          <h4 style={{ margin: '0 0 8px 0', fontSize: '14px' }}>Apartments on this floor:</h4>
          {floorData?.apartments.length === 0 ? (
            <p style={{ fontSize: '13px', opacity: 0.6, fontStyle: 'italic' }}>
              Ground floor (commercial/lobby space, no residential apartments).
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '250px', overflowY: 'auto' }}>
              {floorData?.apartments.map((apt) => (
                <div key={apt.id} style={aptCardStyle}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <strong>Apt #{apt.number}</strong>
                    <span style={{ ...statusBadgeStyle, background: getStatusColor(apt.status) }}>
                      {apt.status}
                    </span>
                  </div>
                  <div style={{ fontSize: '13px', opacity: 0.8, marginTop: '4px' }}>
                    {apt.rooms} rooms • {apt.area} m² • ${apt.price.toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function getStatusColor(status: 'available' | 'reserved' | 'sold'): string {
  switch (status) {
    case 'available':
      return '#10b981'
    case 'reserved':
      return '#f59e0b'
    case 'sold':
      return '#ef4444'
  }
}

const panelStyle: React.CSSProperties = {
  position: 'absolute',
  top: '20px',
  right: '20px',
  width: '340px',
  background: 'rgba(30, 30, 36, 0.95)',
  color: '#ffffff',
  padding: '20px',
  borderRadius: '12px',
  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
  backdropFilter: 'blur(8px)',
  zIndex: 10,
  fontFamily: 'system-ui, sans-serif',
}

const navControlsStyle: React.CSSProperties = {
  display: 'flex',
  gap: '8px',
  alignItems: 'center',
  background: 'rgba(255, 255, 255, 0.05)',
  padding: '8px',
  borderRadius: '8px',
  border: '1px solid rgba(255, 255, 255, 0.1)',
}

const navButtonStyle: React.CSSProperties = {
  background: '#3b82f6',
  color: '#fff',
  border: 'none',
  padding: '6px 10px',
  borderRadius: '4px',
  cursor: 'pointer',
  fontSize: '12px',
  fontWeight: 'bold',
}

const selectStyle: React.CSSProperties = {
  flex: 1,
  background: '#222',
  color: '#fff',
  border: '1px solid #444',
  padding: '6px',
  borderRadius: '4px',
  fontSize: '13px',
  cursor: 'pointer',
}

const closeButtonStyle: React.CSSProperties = {
  background: 'transparent',
  border: 'none',
  color: '#fff',
  fontSize: '16px',
  cursor: 'pointer',
  padding: '4px 8px',
}

const aptCardStyle: React.CSSProperties = {
  background: 'rgba(255, 255, 255, 0.05)',
  padding: '10px 12px',
  borderRadius: '8px',
  border: '1px solid rgba(255, 255, 255, 0.1)',
}

const statusBadgeStyle: React.CSSProperties = {
  fontSize: '11px',
  padding: '2px 8px',
  borderRadius: '12px',
  textTransform: 'uppercase',
  fontWeight: 'bold',
}

const explodedButtonStyle: React.CSSProperties = {
  width: '100%',
  marginTop: '12px',
  padding: '10px',
  border: 'none',
  borderRadius: '6px',
  color: '#fff',
  fontSize: '14px',
  fontWeight: 'bold',
  cursor: 'pointer',
  transition: 'background 0.2s',
}

