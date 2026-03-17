export type PropertyType = 'house' | 'apartment' | 'land' | 'commercial' | 'garage'

export type PropertyStatus = 'active' | 'sold' | 'option' | 'rented' | 'withdrawn'

export type PropertyPurpose = 'sale' | 'rent'

export type Property = {
  id: number
  reference: string
  title: string
  description: string
  price: number
  propertyType: PropertyType
  status: PropertyStatus
  purpose: PropertyPurpose
  address: string
  city: string
  postalCode: string
  rooms: number
  bedrooms: number
  bathrooms: number
  area: number
  landArea: number
  yearBuilt: number | null
  epcScore: string | null
  imageUrl: string
  agent: string
  createdAt: string
  updatedAt: string
}

export type PropertyFilters = {
  status: PropertyStatus | 'all'
  propertyType: PropertyType | 'all'
  purpose: PropertyPurpose | 'all'
  priceMin: number | null
  priceMax: number | null
}

export type SortConfig = {
  key: keyof Property | null
  direction: 'asc' | 'desc'
}
