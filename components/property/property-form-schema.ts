import { z } from 'zod'

/**
 * BUG #20: Price has no .min(0) — accepts negative values
 * BUG #21: Rooms has no .min(0).max(99) — accepts 0 or 999
 */
export const propertyFormSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  // BUG #20: No minimum value constraint on price
  price: z.number({ message: 'Price must be a number' }),
  address: z.string(),
  city: z.string(),
  postalCode: z.string(),
  propertyType: z.enum(['house', 'apartment', 'land', 'commercial', 'garage']),
  status: z.enum(['active', 'sold', 'option', 'rented', 'withdrawn']),
  purpose: z.enum(['sale', 'rent']),
  // BUG #21: No min/max boundary on rooms
  rooms: z.number(),
  bedrooms: z.number(),
  bathrooms: z.number(),
  area: z.number(),
  landArea: z.number(),
  yearBuilt: z.number().nullable(),
  epcScore: z.string().nullable(),
  description: z.string(),
  imageUrl: z.string(),
  agent: z.string(),
})

export type PropertyFormValues = z.infer<typeof propertyFormSchema>
