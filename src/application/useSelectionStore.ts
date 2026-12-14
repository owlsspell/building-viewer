import { create } from "zustand";

interface SelectionState {
  selectedFloorId: string | null;
  selectedApartmentId: string | null;
  isExploded: boolean;
  setSelectedFloorId: (floorId: string | null) => void;
  setSelectedApartmentId: (apartmentId: string | null) => void;
  toggleExplodedView: () => void;
}

export const useSelectionStore = create<SelectionState>((set) => ({
  selectedFloorId: null,
  selectedApartmentId: null,
  isExploded: false,
  setSelectedFloorId: (floorId: string | null) =>
    set({ selectedFloorId: floorId }),
  setSelectedApartmentId: (apartmentId: string | null) =>
    set({ selectedApartmentId: apartmentId }),
  toggleExplodedView: () => set((state) => ({ isExploded: !state.isExploded })),
}));
