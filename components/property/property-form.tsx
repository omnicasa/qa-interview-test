'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Property } from '@/lib/types'
import { PROPERTY_STATUSES, PROPERTY_TYPES, PROPERTY_PURPOSES } from '@/lib/constants'
import { propertyFormSchema, PropertyFormValues } from './property-form-schema'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

type PropertyFormProps = {
  property?: Property
}

/**
 * BUG #5: No double-click protection on Save button
 * BUG #15: Form inputs use placeholder only — no <Label> elements
 * BUG #20: Accepts negative prices (schema issue)
 * BUG #21: Accepts any room count (schema issue)
 */
export function PropertyForm({ property }: PropertyFormProps) {
  const router = useRouter()
  const { t } = useTranslation()
  const [isSaving, setIsSaving] = useState(false)

  const isEditing = !!property

  const form = useForm<PropertyFormValues>({
    resolver: zodResolver(propertyFormSchema),
    defaultValues: property
      ? {
          title: property.title,
          price: property.price,
          address: property.address,
          city: property.city,
          postalCode: property.postalCode,
          propertyType: property.propertyType,
          status: property.status,
          purpose: property.purpose,
          rooms: property.rooms,
          bedrooms: property.bedrooms,
          bathrooms: property.bathrooms,
          area: property.area,
          landArea: property.landArea,
          yearBuilt: property.yearBuilt,
          epcScore: property.epcScore,
          description: property.description,
          imageUrl: property.imageUrl,
          agent: property.agent,
        }
      : {
          title: '',
          price: 0,
          address: '',
          city: '',
          postalCode: '',
          propertyType: 'house' as const,
          status: 'active' as const,
          purpose: 'sale' as const,
          rooms: 0,
          bedrooms: 0,
          bathrooms: 0,
          area: 0,
          landArea: 0,
          yearBuilt: null,
          epcScore: null,
          description: '',
          imageUrl: '',
          agent: '',
        },
  })

  const onSubmit = async (data: PropertyFormValues) => {
    setIsSaving(true)

    // BUG #5: Button is NOT disabled during this request,
    // allowing double-clicks to create duplicates
    try {
      if (isEditing && property) {
        await fetch(`/api/properties/${property.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        })
      } else {
        await fetch('/api/properties', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        })
      }

      toast.success(t('property.form.saveSuccess'))
      router.push('/property')
    } catch {
      toast.error(t('property.form.saveError'))
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {isEditing ? t('property.form.editTitle') : t('property.form.createTitle')}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* BUG #15: No <Label> — only placeholder text */}
            <div className="md:col-span-2">
              <Input
                {...form.register('title')}
                placeholder={t('property.propertyTitle') + ' *'}
              />
              {form.formState.errors.title && (
                <p className="text-sm text-destructive mt-1">
                  {form.formState.errors.title.message}
                </p>
              )}
            </div>

            <div>
              {/* BUG #15 & #20: No label, accepts negative prices */}
              <Input
                type="number"
                {...form.register('price', { valueAsNumber: true })}
                placeholder={t('property.price')}
              />
              {form.formState.errors.price && (
                <p className="text-sm text-destructive mt-1">
                  {form.formState.errors.price.message}
                </p>
              )}
            </div>

            <div>
              <Select
                value={form.watch('propertyType')}
                onValueChange={(v) => form.setValue('propertyType', v as PropertyFormValues['propertyType'])}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t('property.propertyType.label')} />
                </SelectTrigger>
                <SelectContent>
                  {PROPERTY_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {t(`property.propertyType.${type}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Select
                value={form.watch('status')}
                onValueChange={(v) => form.setValue('status', v as PropertyFormValues['status'])}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t('property.status.label')} />
                </SelectTrigger>
                <SelectContent>
                  {PROPERTY_STATUSES.map((status) => (
                    <SelectItem key={status} value={status}>
                      {t(`property.status.${status}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Select
                value={form.watch('purpose')}
                onValueChange={(v) => form.setValue('purpose', v as PropertyFormValues['purpose'])}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t('property.purpose.label')} />
                </SelectTrigger>
                <SelectContent>
                  {PROPERTY_PURPOSES.map((purpose) => (
                    <SelectItem key={purpose} value={purpose}>
                      {t(`property.purpose.${purpose}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Address */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-1">
              <Input
                {...form.register('address')}
                placeholder={t('property.address')}
              />
            </div>
            <div>
              <Input
                {...form.register('city')}
                placeholder={t('property.city')}
              />
            </div>
            <div>
              <Input
                {...form.register('postalCode')}
                placeholder={t('property.postalCode')}
              />
            </div>
          </div>

          {/* Details */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {/* BUG #21: No min/max on rooms input */}
            <div>
              <Input
                type="number"
                {...form.register('rooms', { valueAsNumber: true })}
                placeholder={t('property.rooms')}
              />
            </div>
            <div>
              <Input
                type="number"
                {...form.register('bedrooms', { valueAsNumber: true })}
                placeholder={t('property.bedrooms')}
              />
            </div>
            <div>
              <Input
                type="number"
                {...form.register('bathrooms', { valueAsNumber: true })}
                placeholder={t('property.bathrooms')}
              />
            </div>
            <div>
              <Input
                type="number"
                {...form.register('area', { valueAsNumber: true })}
                placeholder={t('property.area') + ' (m²)'}
              />
            </div>
            <div>
              <Input
                type="number"
                {...form.register('landArea', { valueAsNumber: true })}
                placeholder={t('property.landArea') + ' (m²)'}
              />
            </div>
            <div>
              <Input
                type="number"
                {...form.register('yearBuilt', { valueAsNumber: true })}
                placeholder={t('property.yearBuilt')}
              />
            </div>
            <div>
              <Input
                {...form.register('epcScore')}
                placeholder={t('property.epcScore')}
              />
            </div>
            <div>
              <Input
                {...form.register('agent')}
                placeholder={t('property.agent')}
              />
            </div>
          </div>

          {/* Image URL */}
          <div>
            <Input
              {...form.register('imageUrl')}
              placeholder={t('property.imageUrl')}
            />
          </div>

          {/* Description */}
          <div>
            <Textarea
              {...form.register('description')}
              placeholder={t('property.description')}
              rows={4}
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push('/property')}
            >
              {t('property.actions.cancel')}
            </Button>
            {/* BUG #5: Button is not disabled during save — allows double-click */}
            <Button type="submit">
              {isSaving ? t('property.actions.saving') : t('property.actions.save')}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
