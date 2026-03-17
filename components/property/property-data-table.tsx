'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Property } from '@/lib/types'
import { formatPrice, formatDate } from '@/lib/format'
import { PropertyStatusBadge } from './property-status-badge'
import { DeletePropertyDialog } from './delete-property-dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
} from 'lucide-react'
import { SortConfig } from '@/lib/types'

type PropertyDataTableProps = {
  properties: Property[]
  totalCount: number
  totalPages: number
  currentPage: number
  pageSize: number
  sortConfig: SortConfig
  onSort: (key: keyof Property) => void
  onPageChange: (page: number) => void
  onDelete?: () => void
}

/**
 * BUG #9: No loading state (handled in parent, but parent shows nothing during load)
 * BUG #10: No empty state when properties array is empty
 * BUG #22: Table container has no overflow-x-auto for mobile
 * BUG #8: Long titles have no truncation
 * BUG #18: Images have no alt text
 */
export function PropertyDataTable({
  properties,
  totalCount,
  totalPages,
  currentPage,
  pageSize,
  sortConfig,
  onSort,
  onPageChange,
  onDelete,
}: PropertyDataTableProps) {
  const router = useRouter()
  const { t } = useTranslation()

  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean
    id: number
    title: string
  }>({ open: false, id: 0, title: '' })

  const handleDelete = async (id: number) => {
    await fetch(`/api/properties/${id}`, { method: 'DELETE' })
    setDeleteDialog({ open: false, id: 0, title: '' })
    // BUG #12: This toast will appear behind the modal overlay
    toast.success(t('property.form.deleteSuccess'))
    onDelete?.()
  }

  const from = (currentPage - 1) * pageSize + 1
  const to = Math.min(currentPage * pageSize, totalCount)

  const SortableHeader = ({ column, label }: { column: keyof Property; label: string }) => (
    <TableHead
      className="cursor-pointer select-none"
      onClick={() => onSort(column)}
    >
      <div className="flex items-center gap-1">
        {label}
        <ArrowUpDown className={`h-3 w-3 ${sortConfig.key === column ? 'text-foreground' : 'text-muted-foreground/50'}`} />
      </div>
    </TableHead>
  )

  return (
    <>
      {/* BUG #22: No overflow-x-auto — table gets cut off on mobile */}
      <div className="w-full border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12"></TableHead>
              <SortableHeader column="reference" label={t('property.reference')} />
              <SortableHeader column="title" label={t('property.propertyTitle')} />
              <SortableHeader column="city" label={t('property.city')} />
              <SortableHeader column="price" label={t('property.price')} />
              <TableHead>{t('property.status.label')}</TableHead>
              <SortableHeader column="rooms" label={t('property.rooms')} />
              <SortableHeader column="area" label={t('property.area')} />
              <SortableHeader column="createdAt" label={t('property.createdAt')} />
              <TableHead className="w-12">{t('common.actions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {/* BUG #10: No empty state — just renders zero rows with blank space */}
            {properties.map((property) => (
              <TableRow
                key={property.id}
                className="cursor-pointer"
                onClick={() => router.push(`/property/${property.id}`)}
              >
                <TableCell>
                  {property.imageUrl ? (
                    // BUG #18: No alt text on images
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={property.imageUrl}
                      className="h-10 w-14 rounded object-cover"
                    />
                  ) : (
                    <div className="h-10 w-14 rounded bg-muted flex items-center justify-center text-muted-foreground text-xs">
                      No img
                    </div>
                  )}
                </TableCell>
                <TableCell className="font-mono text-xs">{property.reference}</TableCell>
                {/* BUG #8: No truncation on title — long titles break layout */}
                <TableCell>{property.title}</TableCell>
                <TableCell>{property.city}</TableCell>
                {/* BUG #7: Shows €0 for price=0 instead of "Price on request" */}
                <TableCell className="font-medium">{formatPrice(property.price)}</TableCell>
                <TableCell>
                  <PropertyStatusBadge status={property.status} />
                </TableCell>
                <TableCell>{property.rooms}</TableCell>
                <TableCell>{property.area > 0 ? `${property.area} m²` : '-'}</TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {formatDate(property.createdAt)}
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      render={<Button variant="ghost" size="icon" className="h-8 w-8" />}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation()
                          router.push(`/property/${property.id}`)
                        }}
                      >
                        {t('property.actions.view')}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation()
                          router.push(`/property/edit/${property.id}`)
                        }}
                      >
                        {t('property.actions.edit')}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={(e) => {
                          e.stopPropagation()
                          setDeleteDialog({
                            open: true,
                            id: property.id,
                            title: property.title,
                          })
                        }}
                      >
                        {t('property.actions.delete')}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between mt-4">
        <p className="text-sm text-muted-foreground">
          {/* BUG #4: totalCount is from unfiltered data, so this shows wrong numbers */}
          {t('property.pagination.showing', { from, to, total: totalCount })}
        </p>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage <= 1}
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            {t('property.pagination.previous')}
          </Button>
          <span className="text-sm text-muted-foreground">
            {t('property.pagination.page', { page: currentPage, totalPages: totalPages || 1 })}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage >= totalPages}
          >
            {t('property.pagination.next')}
            <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      </div>

      {/* Delete Dialog */}
      <DeletePropertyDialog
        open={deleteDialog.open}
        propertyTitle={deleteDialog.title}
        propertyId={deleteDialog.id}
        onConfirm={handleDelete}
        onCancel={() => setDeleteDialog({ open: false, id: 0, title: '' })}
      />
    </>
  )
}
