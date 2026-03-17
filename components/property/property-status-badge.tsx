'use client'

import { useTranslation } from 'react-i18next'
import { PropertyStatus } from '@/lib/types'

const statusColors: Record<PropertyStatus, string> = {
  active: 'bg-green-500',
  sold: 'bg-red-500',
  option: 'bg-orange-500',
  rented: 'bg-blue-500',
  withdrawn: 'bg-gray-500',
}

/**
 * BUG #16: Color-only status indicator.
 * Uses colored dots WITHOUT text labels.
 * Colorblind users and screen readers cannot determine the status.
 * Missing aria-label.
 */
export function PropertyStatusBadge({ status }: { status: PropertyStatus }) {
  const { t } = useTranslation()
  const statusText = t(`property.status.${status}`)

  return (
    <div className="flex items-center gap-2">
      <span className={`h-2.5 w-2.5 rounded-full ${statusColors[status]}`} />
      <span className="text-sm">{statusText}</span>
    </div>
  )
}
