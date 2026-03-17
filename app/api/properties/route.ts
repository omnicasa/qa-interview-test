import { NextRequest, NextResponse } from 'next/server'
import { mockProperties } from '@/lib/data/mock-properties'
import { Property } from '@/lib/types'

// In-memory store (resets on server restart)
let properties = [...mockProperties]

export function getProperties() {
  return properties
}

export function setProperties(newProperties: Property[]) {
  properties = newProperties
}

/**
 * GET /api/properties
 *
 * Query params:
 *   search, status, propertyType, purpose, priceMin, priceMax,
 *   sortBy, sortDirection, page, pageSize
 *
 * BUG #4: Response `totalCount` returns unfiltered count
 * BUG #19: Search uses RegExp without escaping special characters
 */
export async function GET(request: NextRequest) {
  // Simulate network latency (100-300ms)
  await new Promise((r) => setTimeout(r, 100 + Math.random() * 200))

  const { searchParams } = request.nextUrl
  const search = searchParams.get('search') || ''
  const status = searchParams.get('status') || 'all'
  const propertyType = searchParams.get('propertyType') || 'all'
  const purpose = searchParams.get('purpose') || 'all'
  const priceMin = searchParams.get('priceMin')
  const priceMax = searchParams.get('priceMax')
  const sortBy = searchParams.get('sortBy') || ''
  const sortDirection = searchParams.get('sortDirection') || 'asc'
  const page = parseInt(searchParams.get('page') || '1', 10)
  const pageSize = parseInt(searchParams.get('pageSize') || '10', 10)

  let filtered = [...properties]

  // BUG #19: Uses RegExp without escaping — special chars like [ or ( will crash
  if (search.trim()) {
    const regex = new RegExp(search, 'i')
    filtered = filtered.filter(
      (p) =>
        regex.test(p.title) ||
        regex.test(p.reference) ||
        regex.test(p.city) ||
        regex.test(p.address)
    )
  }

  // Apply filters
  if (status !== 'all') {
    filtered = filtered.filter((p) => p.status === status)
  }
  if (propertyType !== 'all') {
    filtered = filtered.filter((p) => p.propertyType === propertyType)
  }
  if (purpose !== 'all') {
    filtered = filtered.filter((p) => p.purpose === purpose)
  }
  if (priceMin) {
    filtered = filtered.filter((p) => p.price >= Number(priceMin))
  }
  if (priceMax) {
    filtered = filtered.filter((p) => p.price <= Number(priceMax))
  }

  // Sort
  if (sortBy) {
    filtered.sort((a, b) => {
      const aVal = a[sortBy as keyof Property]
      const bVal = b[sortBy as keyof Property]

      if (aVal == null && bVal == null) return 0
      if (aVal == null) return 1
      if (bVal == null) return -1

      let cmp = 0
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        cmp = aVal.localeCompare(bVal)
      } else if (typeof aVal === 'number' && typeof bVal === 'number') {
        cmp = aVal - bVal
      } else {
        cmp = String(aVal).localeCompare(String(bVal))
      }
      return sortDirection === 'asc' ? cmp : -cmp
    })
  }

  // BUG #4: totalCount returns the UNFILTERED count
  const totalCount = properties.length
  const filteredCount = filtered.length

  // Paginate
  const start = (page - 1) * pageSize
  const paginatedData = filtered.slice(start, start + pageSize)
  const totalPages = Math.ceil(filtered.length / pageSize)

  return NextResponse.json({
    data: paginatedData,
    totalCount,       // BUG #4: This is WRONG — should be filteredCount
    filteredCount,    // The correct count is here but not used by frontend
    totalPages,
    page,
    pageSize,
  })
}

/**
 * POST /api/properties — Create a new property
 */
export async function POST(request: NextRequest) {
  await new Promise((r) => setTimeout(r, 800))

  const body = await request.json()
  const maxId = Math.max(...properties.map((p) => p.id), 0)
  const newProperty: Property = {
    ...body,
    id: maxId + 1,
    reference: `OMN-${String(maxId + 1).padStart(3, '0')}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }

  properties = [...properties, newProperty]

  return NextResponse.json(newProperty, { status: 201 })
}
