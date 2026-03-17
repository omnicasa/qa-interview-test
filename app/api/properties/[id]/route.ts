import { NextRequest, NextResponse } from 'next/server'
import { getProperties, setProperties } from '../route'

type RouteContext = { params: Promise<{ id: string }> }

/**
 * GET /api/properties/:id — Get a single property
 */
export async function GET(request: NextRequest, context: RouteContext) {
  const { id } = await context.params
  const property = getProperties().find((p) => p.id === Number(id))

  if (!property) {
    return NextResponse.json({ error: 'Property not found' }, { status: 404 })
  }

  return NextResponse.json(property)
}

/**
 * PATCH /api/properties/:id — Update a property
 */
export async function PATCH(request: NextRequest, context: RouteContext) {
  const { id } = await context.params
  const updates = await request.json()
  const properties = getProperties()
  const index = properties.findIndex((p) => p.id === Number(id))

  if (index === -1) {
    return NextResponse.json({ error: 'Property not found' }, { status: 404 })
  }

  const updated = {
    ...properties[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  }
  properties[index] = updated
  setProperties([...properties])

  return NextResponse.json(updated)
}

/**
 * DELETE /api/properties/:id — Delete a property
 */
export async function DELETE(request: NextRequest, context: RouteContext) {
  const { id } = await context.params
  const properties = getProperties()
  const index = properties.findIndex((p) => p.id === Number(id))

  if (index === -1) {
    return NextResponse.json({ error: 'Property not found' }, { status: 404 })
  }

  const deleted = properties[index]
  setProperties(properties.filter((p) => p.id !== Number(id)))

  return NextResponse.json(deleted)
}
