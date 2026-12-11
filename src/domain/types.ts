export interface Apartment {
  id: string
  number: string
  rooms: number
  area: number // square meters
  price: number // USD
  status: 'available' | 'reserved' | 'sold'
}

export interface Floor {
  id: string // e.g. "floor-1", "floor-2"
  name: string
  level: number
  apartments: Apartment[]
}

export interface Building {
  id: string
  name: string
  floors: Floor[]
}
