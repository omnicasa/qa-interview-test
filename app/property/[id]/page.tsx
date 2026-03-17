'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Property } from '@/lib/types'
import { formatPrice, formatDateUS, formatArea } from '@/lib/format'
import { PropertyStatusBadge } from '@/components/property/property-status-badge'
import { DeletePropertyDialog } from '@/components/property/delete-property-dialog'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  ArrowLeft,
  Bed,
  Bath,
  Maximize2,
  MapPin,
  Calendar,
  Pencil,
  Trash2,
  TreePine,
} from 'lucide-react'

/**
 * BUG #11: Detail page uses formatDateUS (MM/DD/YYYY) while table uses formatDate (DD/MM/YYYY)
 * BUG #7: Shows €0 for price=0 instead of "Price on request"
 * BUG #18: Image has no alt text
 */
export default function PropertyDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { t } = useTranslation()
  const [property, setProperty] = useState<Property | null>(null)
  const [loading, setLoading] = useState(true)
  const [deleteOpen, setDeleteOpen] = useState(false)

  useEffect(() => {
    const id = params.id
    fetch(`/api/properties/${id}`)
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

  const handleDelete = async (deleteId: number) => {
    await fetch(`/api/properties/${deleteId}`, { method: 'DELETE' })
    toast.success(t('property.form.deleteSuccess'))
    setDeleteOpen(false)
    router.push('/property')
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Back button */}
      <Link href="/property">
        <Button variant="ghost" className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          {t('property.backToList')}
        </Button>
      </Link>

      {/* Hero Image */}
      {property.imageUrl && (
        // BUG #18: No alt attribute on image
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={property.imageUrl}
          className="w-full h-64 md:h-80 object-cover rounded-lg"
        />
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="font-mono text-xs">
              {property.reference}
            </Badge>
            <PropertyStatusBadge status={property.status} />
          </div>
          <h1 className="text-2xl font-bold">{property.title}</h1>
          <div className="flex items-center gap-1 text-muted-foreground">
            <MapPin className="h-4 w-4" />
            <span>{property.address}, {property.postalCode} {property.city}</span>
          </div>
        </div>
        <div className="text-right">
          {/* BUG #7: Shows €0 for price=0 */}
          <p className="text-3xl font-bold">{formatPrice(property.price)}</p>
          <p className="text-sm text-muted-foreground">
            {t(`property.purpose.${property.purpose}`)}
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <Link href={`/property/edit/${property.id}`}>
          <Button variant="outline" className="gap-2">
            <Pencil className="h-4 w-4" />
            {t('property.actions.edit')}
          </Button>
        </Link>
        <Button
          variant="destructive"
          className="gap-2"
          onClick={() => setDeleteOpen(true)}
        >
          <Trash2 className="h-4 w-4" />
          {t('property.actions.delete')}
        </Button>
      </div>

      {/* Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t('property.description')}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {property.description}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t('property.propertyDetails')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center gap-2">
                <Bed className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{property.bedrooms} {t('property.bedrooms')}</span>
              </div>
              <div className="flex items-center gap-2">
                <Bath className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{property.bathrooms} {t('property.bathrooms')}</span>
              </div>
              <div className="flex items-center gap-2">
                <Maximize2 className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{formatArea(property.area)}</span>
              </div>
              {property.landArea > 0 && (
                <div className="flex items-center gap-2">
                  <TreePine className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{formatArea(property.landArea)} {t('property.landArea')}</span>
                </div>
              )}
            </div>

            <Separator />

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t('property.type')}</span>
                <span>{t(`property.propertyType.${property.propertyType}`)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t('property.rooms')}</span>
                <span>{property.rooms}</span>
              </div>
              {property.yearBuilt && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('property.yearBuilt')}</span>
                  <span>{property.yearBuilt}</span>
                </div>
              )}
              {property.epcScore && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('property.epcScore')}</span>
                  <Badge variant="outline">{property.epcScore}</Badge>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t('property.agent')}</span>
                <span>{property.agent}</span>
              </div>
            </div>

            <Separator />

            {/* BUG #11: Uses formatDateUS (MM/DD/YYYY) here, but table uses formatDate (DD/MM/YYYY) */}
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">{t('property.createdAt')}:</span>
                <span>{formatDateUS(property.createdAt)}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">{t('property.updatedAt')}:</span>
                <span>{formatDateUS(property.updatedAt)}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Delete Dialog */}
      <DeletePropertyDialog
        open={deleteOpen}
        propertyTitle={property.title}
        propertyId={property.id}
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  )
}
