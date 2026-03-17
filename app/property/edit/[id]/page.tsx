'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { Property } from '@/lib/types'
import { PropertyForm } from '@/components/property/property-form'
import { Button } from '@/components/ui/button'

export default function EditPropertyPage() {
  const params = useParams()
  const { t } = useTranslation()
  const [property, setProperty] = useState<Property | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/properties/${params.id}`)
      .then((res) => {
        if (!res.ok) throw new Error('Not found')
        return res.json()
      })
      .then((data) => setProperty(data))
      .catch(() => setProperty(null))
      .finally(() => setLoading(false))
  }, [params.id])

  if (loading) return null

  if (!property) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <p className="text-muted-foreground">Property not found</p>
        <Link href="/property">
          <Button variant="outline">{t('property.backToList')}</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto">
      <PropertyForm property={property} />
    </div>
  )
}
