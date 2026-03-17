'use client'

import { useTranslation } from 'react-i18next'
import { PropertyFilters } from '@/lib/types'
import { PROPERTY_STATUSES, PROPERTY_TYPES, PROPERTY_PURPOSES } from '@/lib/constants'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { X } from 'lucide-react'

type PropertyFiltersBarProps = {
  filters: PropertyFilters
  onFilterChange: (filters: Partial<PropertyFilters>) => void
  onClear: () => void
  hasActiveFilters: boolean
}

/**
 * BUG #23: Filter dropdowns overflow on small screens.
 * The SelectContent uses fixed positioning and no max-height constraint,
 * causing it to extend beyond the viewport on mobile.
 */
export function PropertyFiltersBar({
  filters,
  onFilterChange,
  onClear,
  hasActiveFilters,
}: PropertyFiltersBarProps) {
  const { t } = useTranslation()

  return (
    <div className="flex flex-wrap gap-3 items-center">
      {/* Status Filter */}
      <Select
        value={filters.status}
        onValueChange={(value) =>
          onFilterChange({ status: value as PropertyFilters['status'] })
        }
      >
        <SelectTrigger className="w-40">
          <SelectValue placeholder={t('property.filters.allStatuses')} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">{t('property.filters.allStatuses')}</SelectItem>
          {PROPERTY_STATUSES.map((status) => (
            <SelectItem key={status} value={status}>
              {t(`property.status.${status}`)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Property Type Filter */}
      <Select
        value={filters.propertyType}
        onValueChange={(value) =>
          onFilterChange({ propertyType: value as PropertyFilters['propertyType'] })
        }
      >
        <SelectTrigger className="w-40">
          <SelectValue placeholder={t('property.filters.allTypes')} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">{t('property.filters.allTypes')}</SelectItem>
          {PROPERTY_TYPES.map((type) => (
            <SelectItem key={type} value={type}>
              {t(`property.propertyType.${type}`)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Purpose Filter */}
      <Select
        value={filters.purpose}
        onValueChange={(value) =>
          onFilterChange({ purpose: value as PropertyFilters['purpose'] })
        }
      >
        <SelectTrigger className="w-40">
          <SelectValue placeholder={t('property.filters.allPurposes')} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">{t('property.filters.allPurposes')}</SelectItem>
          {PROPERTY_PURPOSES.map((purpose) => (
            <SelectItem key={purpose} value={purpose}>
              {t(`property.purpose.${purpose}`)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Price Range */}
      <Input
        type="number"
        placeholder={t('property.filters.priceMin')}
        className="w-32"
        value={filters.priceMin ?? ''}
        onChange={(e) =>
          onFilterChange({ priceMin: e.target.value ? Number(e.target.value) : null })
        }
      />
      <Input
        type="number"
        placeholder={t('property.filters.priceMax')}
        className="w-32"
        value={filters.priceMax ?? ''}
        onChange={(e) =>
          onFilterChange({ priceMax: e.target.value ? Number(e.target.value) : null })
        }
      />

      {/* Clear Filters */}
      {hasActiveFilters && (
        <Button variant="ghost" size="sm" onClick={onClear} className="gap-1">
          <X className="h-3 w-3" />
          {t('property.filters.clearAll')}
        </Button>
      )}
    </div>
  )
}
