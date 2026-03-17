'use client'

import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { usePropertiesApi } from '@/hooks/use-properties-api'
import { PropertySearch } from '@/components/property/property-search'
import { PropertyFiltersBar } from '@/components/property/property-filters'
import { PropertyDataTable } from '@/components/property/property-data-table'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'

/**
 * BUG #9: No loading state — the page shows nothing while API is loading
 */
export default function PropertyListPage() {
  const { t } = useTranslation()

  const {
    properties,
    totalCount,
    totalPages,
    loading,
    filters,
    searchQuery,
    sortConfig,
    currentPage,
    pageSize,
    hasActiveFilters,
    handleSearch,
    handleFilterChange,
    handleSort,
    handlePageChange,
    clearFilters,
    refetch,
  } = usePropertiesApi()

  // BUG #9: Returns empty div during loading — no skeleton or spinner
  if (loading && properties.length === 0) {
    return <div className="h-96" />
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('property.title')}</h1>
        <Link href="/property/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            {t('property.addNew')}
          </Button>
        </Link>
      </div>

      {/* Search */}
      <PropertySearch value={searchQuery} onChange={handleSearch} />

      {/* Filters */}
      <PropertyFiltersBar
        filters={filters}
        onFilterChange={handleFilterChange}
        onClear={clearFilters}
        hasActiveFilters={hasActiveFilters}
      />

      {/* Data Table */}
      <PropertyDataTable
        properties={properties}
        totalCount={totalCount}
        totalPages={totalPages}
        currentPage={currentPage}
        pageSize={pageSize}
        sortConfig={sortConfig}
        onSort={handleSort}
        onPageChange={handlePageChange}
        onDelete={refetch}
      />
    </div>
  )
}
