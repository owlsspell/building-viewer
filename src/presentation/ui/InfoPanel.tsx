import { useEffect, useState } from 'react'
import { useSelectionStore } from '../../application/useSelectionStore'
import { apartmentRepository } from '../../infrastructure/ApartmentRepository'
import type { Floor } from '../../domain/types'

export function InfoPanel() {
  const { selectedFloorId, setSelectedFloorId } = useSelectionStore()
  const [floorData, setFloorData] = useState<Floor | null>(null)

  useEffect(() => {
    if (!selectedFloorId) {
      return
    }
    apartmentRepository.getFloorById(selectedFloorId).then((floor) => {
      setFloorData(floor || null)
    })
  }, [selectedFloorId])

  if (!selectedFloorId) {
    return (
      <div style={panelStyle}>
        <h3>Building Overview</h3>
        <p style={{ opacity: 0.7, fontSize: '14px' }}>
          Click on any floor in the 3D model to view detailed information and available apartments.
        </p>
      </div>
    )
  }

  return (
    <div style={panelStyle}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3>{floorData?.name || selectedFloorId}</h3>
        <button
          onClick={() => setSelectedFloorId(null)}
          style={closeButtonStyle}
        >
          ✕
        </button>
      </div>
      <p style={{ fontSize: '13px', opacity: 0.8, marginBottom: '16px' }}>
        Level {floorData?.level} • {floorData?.apartments.length || 0} apartments
      </p>

      <h4>Apartments on this floor:</h4>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px' }}>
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
    </div>
  )
}

function getStatusColor(status: 'available' | 'reserved' | 'sold'): string {
  switch (status) {
    case 'available':
      return '#10b981' // green
    case 'reserved':
      return '#f59e0b' // yellow
    case 'sold':
      return '#ef4444' // red
  }
}

const panelStyle: React.CSSProperties = {
  position: 'absolute',
  top: '20px',
  right: '20px',
  width: '320px',
  background: 'rgba(30, 30, 36, 0.95)',
  color: '#ffffff',
  padding: '20px',
  borderRadius: '12px',
  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
  backdropFilter: 'blur(8px)',
  zIndex: 10,
  fontFamily: 'system-ui, sans-serif',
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
