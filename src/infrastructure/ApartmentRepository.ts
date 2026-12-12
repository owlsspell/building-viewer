import type { Floor, Building } from "../domain/types";

const mockBuilding: Building = {
  id: "building-1",
  name: "Modern Residential Complex",
  floors: [
    {
      id: "floor-1",
      name: "Ground Floor (Lobby & Retail)",
      level: 1,
      apartments: [], // Empty
    },
    {
      id: "floor-2",
      name: "Second Floor",
      level: 2,
      apartments: [
        {
          id: "apt-201",
          number: "201",
          rooms: 1,
          area: 42.0,
          price: 85000,
          status: "available",
        },
        {
          id: "apt-202",
          number: "202",
          rooms: 2,
          area: 72.5,
          price: 145000,
          status: "available",
        },
      ],
    },
    {
      id: "floor-3",
      name: "Third Floor",
      level: 3,
      apartments: [
        {
          id: "apt-301",
          number: "301",
          rooms: 1,
          area: 42.0,
          price: 88000,
          status: "available",
        },
        {
          id: "apt-302",
          number: "302",
          rooms: 2,
          area: 72.5,
          price: 150000,
          status: "available",
        },
      ],
    },
    {
      id: "floor-4",
      name: "Fourth Floor",
      level: 4,
      apartments: [
        {
          id: "apt-401",
          number: "401",
          rooms: 2,
          area: 75.0,
          price: 160000,
          status: "sold",
        },
        {
          id: "apt-402",
          number: "402",
          rooms: 3,
          area: 95.0,
          price: 195000,
          status: "reserved",
        },
      ],
    },
    {
      id: "floor-5",
      name: "Fifth Floor",
      level: 5,
      apartments: [
        {
          id: "apt-501",
          number: "501",
          rooms: 3,
          area: 100.0,
          price: 210000,
          status: "available",
        },
      ],
    },
    {
      id: "floor-6",
      name: "Sixth Floor (Penthouses)",
      level: 6,
      apartments: [
        {
          id: "apt-601",
          number: "601",
          rooms: 4,
          area: 150.0,
          price: 350000,
          status: "available",
        },
      ],
    },
  ],
};

export class ApartmentRepository {
  async getBuilding(): Promise<Building> {
    return Promise.resolve(mockBuilding);
  }

  async getFloorById(floorId: string): Promise<Floor | undefined> {
    return Promise.resolve(mockBuilding.floors.find((f) => f.id === floorId));
  }
}

export const apartmentRepository = new ApartmentRepository();
