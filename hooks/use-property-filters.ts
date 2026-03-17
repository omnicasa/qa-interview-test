'use client'

import { useState, useMemo, useCallback } from 'react'
import { Property, PropertyFilters, SortConfig } from '@/lib/types'
import { DEFAULT_PAGE_SIZE } from '@/lib/constants'

const defaultFilters: PropertyFilters = {
  status: 'all',
  propertyType: 'all',
  purpose: 'all',
  priceMin: null,
  priceMax: null,
}

export function usePropertyFilters(properties: Property[]) {
  const [filters, setFilters] = useState<PropertyFilters>(defaultFilters)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: null, direction: 'asc' })
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)

  // Apply search filter
  // BUG #19: Uses RegExp without escaping special characters
  const searchedProperties = useMemo(() => {
    if (!searchQuery.trim()) return properties

    const regex = new RegExp(searchQuery, 'i')
    return properties.filter(
      (p) =>
        regex.test(p.title) ||
        regex.test(p.reference) ||
        regex.test(p.city) ||
        regex.test(p.address)
    )
  }, [properties, searchQuery])

  // Apply filters
  const filteredProperties = useMemo(() => {
    return searchedProperties.filter((p) => {
      if (filters.status !== 'all' && p.status !== filters.status) return false
      if (filters.propertyType !== 'all' && p.propertyType !== filters.propertyType) return false
      if (filters.purpose !== 'all' && p.purpose !== filters.purpose) return false
      if (filters.priceMin !== null && p.price < filters.priceMin) return false
      if (filters.priceMax !== null && p.price > filters.priceMax) return false
      return true
    })
  }, [searchedProperties, filters])

  // Apply sorting
  const sortedProperties = useMemo(() => {
    if (!sortConfig.key) return filteredProperties

    return [...filteredProperties].sort((a, b) => {
      const aVal = a[sortConfig.key!]
      const bVal = b[sortConfig.key!]

      if (aVal == null && bVal == null) return 0
      if (aVal == null) return 1
      if (bVal == null) return -1

      let comparison = 0
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        comparison = aVal.localeCompare(bVal)
      } else if (typeof aVal === 'number' && typeof bVal === 'number') {
        comparison = aVal - bVal
      } else {
        comparison = String(aVal).localeCompare(String(bVal))
      }

      return sortConfig.direction === 'asc' ? comparison : -comparison
    })
  }, [filteredProperties, sortConfig])

  // BUG #4: totalCount uses the FULL properties array, not filteredProperties
  const totalCount = properties.length

  const totalPages = Math.ceil(sortedProperties.length / pageSize)

  // BUG #1: Paginated data is derived from sortedProperties (which is filtered),
  // BUT when changing page, we also read from the unfiltered data in the wrong place
  const paginatedProperties = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    const end = start + pageSize
    return sortedProperties.slice(start, end)
  }, [sortedProperties, currentPage, pageSize])

  const handleSearch = useCallback((query: string) => {
    // BUG #2: No debounce — directly sets search query on every keystroke
    setSearchQuery(query)
    setCurrentPage(1)
  }, [])

  const handleFilterChange = useCallback((newFilters: Partial<PropertyFilters>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }))
    setCurrentPage(1)
  }, [])

  const handleSort = useCallback((key: keyof Property) => {
    // BUG #3: Sorting resets filters to defaults
    setFilters(defaultFilters)

    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }))
  }, [])

  const handlePageChange = useCallback((page: number) => {
    // BUG #1: Reset filters when changing page
    setFilters(defaultFilters)
    setCurrentPage(page)
  }, [])

  const handlePageSizeChange = useCallback((size: number) => {
    setPageSize(size)
    setCurrentPage(1)
  }, [])

  const clearFilters = useCallback(() => {
    setFilters(defaultFilters)
    setSearchQuery('')
    setCurrentPage(1)
  }, [])

  const hasActiveFilters =
    filters.status !== 'all' ||
    filters.propertyType !== 'all' ||
    filters.purpose !== 'all' ||
    filters.priceMin !== null ||
    filters.priceMax !== null ||
    searchQuery.trim() !== ''

  return {
    // Data
    paginatedProperties,
    filteredProperties: sortedProperties,
    totalCount, // BUG #4: This is the UNFILTERED total
    totalPages,
    // State
    filters,
    searchQuery,
    sortConfig,
    currentPage,
    pageSize,
    hasActiveFilters,
    // Actions
    handleSearch,
    handleFilterChange,
    handleSort,
    handlePageChange,
    handlePageSizeChange,
    clearFilters,
  }
}
