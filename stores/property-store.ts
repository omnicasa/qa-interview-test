import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Property } from '@/lib/types'
import { mockProperties } from '@/lib/data/mock-properties'

type PropertyStore = {
  properties: Property[]
  initialized: boolean
  initialize: () => void
  addProperty: (property: Omit<Property, 'id' | 'reference' | 'createdAt' | 'updatedAt'>) => void
  updateProperty: (id: number, updates: Partial<Property>) => void
  deleteProperty: (id: number) => void
  getProperty: (id: number) => Property | undefined
}

export const usePropertyStore = create<PropertyStore>()(
  persist(
    (set, get) => ({
      properties: [],
      initialized: false,

      initialize: () => {
        if (!get().initialized) {
          set({ properties: mockProperties, initialized: true })
        }
      },

      addProperty: (propertyData) => {
        const properties = get().properties
        const maxId = Math.max(...properties.map((p) => p.id), 0)
        const newProperty: Property = {
          ...propertyData,
          id: maxId + 1,
          reference: `OMN-${String(maxId + 1).padStart(3, '0')}`,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }
        set({ properties: [...properties, newProperty] })
      },

      updateProperty: (id, updates) => {
        set({
          properties: get().properties.map((p) =>
            p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
          ),
        })
      },

      deleteProperty: (id) => {
        set({ properties: get().properties.filter((p) => p.id !== id) })
      },

      getProperty: (id) => {
        return get().properties.find((p) => p.id === id)
      },
    }),
    {
      name: 'omnicasa-properties',
    }
  )
)
