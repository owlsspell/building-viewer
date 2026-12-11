import { create } from 'zustand'

interface SelectionState {
  selectedFloorId: string | null
  hoveredFloorId: string | null
  selectedApartmentId: string | null
  setSelectedFloorId: (floorId: string | null) => void
  setHoveredFloorId: (floorId: string | null) => void
  setSelectedApartmentId: (apartmentId: string | null) => void
}

export const useSelectionStore = create<SelectionState>((set) => ({
  selectedFloorId: null,
  hoveredFloorId: null,
  selectedApartmentId: null,
  setSelectedFloorId: (floorId: string | null) => set({ selectedFloorId: floorId }),
  setHoveredFloorId: (floorId: string | null) => set({ hoveredFloorId: floorId }),
  setSelectedApartmentId: (apartmentId: string | null) => set({ selectedApartmentId: apartmentId }),
}))

