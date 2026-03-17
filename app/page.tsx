'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { Property } from '@/lib/types'
import { formatPrice, formatDate } from '@/lib/format'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Building2, DollarSign, Home, TrendingUp, Plus, ArrowRight } from 'lucide-react'

export default function DashboardPage() {
  const { t } = useTranslation()
  const [properties, setProperties] = useState<Property[]>([])
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    fetch('/api/properties?pageSize=100')
      .then((res) => res.json())
      .then((json) => setProperties(json.data))
      .finally(() => setMounted(true))
  }, [])

  if (!mounted) return null

  const totalProperties = properties.length
  const forSale = properties.filter((p) => p.purpose === 'sale' && p.status === 'active').length
  const forRent = properties.filter((p) => p.purpose === 'rent').length
  const recentlySold = properties.filter((p) => p.status === 'sold').length
  const recentProperties = [...properties]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t('dashboard.welcome')}</h1>
        <p className="text-muted-foreground">{t('app.tagline')}</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t('dashboard.totalProperties')}</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalProperties}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t('dashboard.forSale')}</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{forSale}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t('dashboard.forRent')}</CardTitle>
            <Home className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{forRent}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t('dashboard.recentlySold')}</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{recentlySold}</div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>{t('dashboard.quickActions')}</CardTitle>
        </CardHeader>
        <CardContent className="flex gap-3">
          <Link href="/property/new">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              {t('dashboard.addProperty')}
            </Button>
          </Link>
          <Link href="/property">
            <Button variant="outline" className="gap-2">
              {t('dashboard.viewAll')}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </CardContent>
      </Card>

      {/* Recent Properties */}
      <Card>
        <CardHeader>
          <CardTitle>{t('dashboard.recentProperties')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentProperties.map((property) => (
              <Link
                key={property.id}
                href={`/property/${property.id}`}
                className="flex items-center justify-between p-3 rounded-md border hover:bg-accent transition-colors"
              >
                <div className="flex items-center gap-3">
                  {property.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={property.imageUrl}
                      alt={property.title}
                      className="h-10 w-14 rounded object-cover"
                    />
                  ) : (
                    <div className="h-10 w-14 rounded bg-muted" />
                  )}
                  <div>
                    <p className="text-sm font-medium truncate max-w-xs">{property.title}</p>
                    <p className="text-xs text-muted-foreground">{property.city} — {formatDate(property.createdAt)}</p>
                  </div>
                </div>
                <span className="text-sm font-medium">{formatPrice(property.price)}</span>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
