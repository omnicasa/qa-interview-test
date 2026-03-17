'use client'

import { useTranslation } from 'react-i18next'
import { Input } from '@/components/ui/input'
import { Search } from 'lucide-react'

type PropertySearchProps = {
  value: string
  onChange: (value: string) => void
}

/**
 * BUG #2: No debounce on search input.
 * Every keystroke triggers a re-filter immediately,
 * causing visible flickering with large datasets.
 */
export function PropertySearch({ value, onChange }: PropertySearchProps) {
  const { t } = useTranslation()

  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={t('property.search')}
        className="pl-9 w-full md:w-80"
      />
    </div>
  )
}
