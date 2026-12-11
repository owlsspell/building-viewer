import type { Floor, Building } from '../domain/types'

const mockBuilding: Building = {
  id: 'building-1',
  name: 'Modern Residential Complex',
  floors: [
    {
      id: 'floor-1',
      name: 'Ground Floor (Retail & Lobby)',
      level: 1,
      apartments: [
        { id: 'apt-101', number: '101', rooms: 1, area: 45.5, price: 90000, status: 'sold' },
        { id: 'apt-102', number: '102', rooms: 2, area: 68.0, price: 135000, status: 'reserved' },
      ],
    },
    {
      id: 'floor-2',
      name: 'Second Floor',
      level: 2,
      apartments: [
        { id: 'apt-201', number: '201', rooms: 1, area: 42.0, price: 85000, status: 'available' },
        { id: 'apt-202', number: '202', rooms: 2, area: 72.5, price: 145000, status: 'available' },
        { id: 'apt-203', number: '203', rooms: 3, area: 95.0, price: 190000, status: 'sold' },
      ],
    },
    {
      id: 'floor-3',
      name: 'Third Floor',
      level: 3,
      apartments: [
        { id: 'apt-301', number: '301', rooms: 1, area: 42.0, price: 88000, status: 'available' },
        { id: 'apt-302', number: '302', rooms: 2, area: 72.5, price: 150000, status: 'available' },
        { id: 'apt-303', number: '303', rooms: 3, area: 95.0, price: 195000, status: 'reserved' },
      ],
    },
    {
      id: 'floor-4',
      name: 'Fourth Floor (Penthouses)',
      level: 4,
      apartments: [
        { id: 'apt-401', number: '401', rooms: 4, area: 140.0, price: 320000, status: 'available' },
        { id: 'apt-402', number: '402', rooms: 4, area: 155.0, price: 360000, status: 'available' },
      ],
    },
  ],
}

export class ApartmentRepository {
  async getBuilding(): Promise<Building> {
    // Simulate async data fetch
    return Promise.resolve(mockBuilding)
  }

  async getFloorById(floorId: string): Promise<Floor | undefined> {
    return Promise.resolve(mockBuilding.floors.find((f) => f.id === floorId))
  }
}

export const apartmentRepository = new ApartmentRepository()
