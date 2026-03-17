'use client'

import { useState, useEffect, useCallback } from 'react'
import { Property, PropertyFilters, SortConfig } from '@/lib/types'
import { DEFAULT_PAGE_SIZE } from '@/lib/constants'

const defaultFilters: PropertyFilters = {
  status: 'all',
  propertyType: 'all',
  purpose: 'all',
  priceMin: null,
  priceMax: null,
}

type ApiResponse = {
  data: Property[]
  totalCount: number
  filteredCount: number
  totalPages: number
  page: number
  pageSize: number
}

/**
 * Hook that fetches properties from the API.
 *
 * BUG #1: Changing page resets filters
 * BUG #2: No debounce on search
 * BUG #3: Sorting resets filters
 * BUG #4: totalCount from API is unfiltered (API bug)
 */
export function usePropertiesApi() {
  const [data, setData] = useState<Property[]>([])
  const [filters, setFilters] = useState<PropertyFilters>(defaultFilters)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: null, direction: 'asc' })
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)
  const [totalCount, setTotalCount] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [loading, setLoading] = useState(false)

  // Track the actual filters/search/sort to send to API
  // We keep separate "committed" state for the API call
  const [committedFilters, setCommittedFilters] = useState<PropertyFilters>(defaultFilters)
  const [committedSearch, setCommittedSearch] = useState('')
  const [committedSort, setCommittedSort] = useState<SortConfig>({ key: null, direction: 'asc' })
  const [committedPage, setCommittedPage] = useState(1)

  const fetchProperties = useCallback(async (
    params: {
      search: string
      filters: PropertyFilters
      sort: SortConfig
      page: number
      pageSize: number
    }
  ) => {
    setLoading(true)

    const query = new URLSearchParams()
    if (params.search) query.set('search', params.search)
    if (params.filters.status !== 'all') query.set('status', params.filters.status)
    if (params.filters.propertyType !== 'all') query.set('propertyType', params.filters.propertyType)
    if (params.filters.purpose !== 'all') query.set('purpose', params.filters.purpose)
    if (params.filters.priceMin !== null) query.set('priceMin', String(params.filters.priceMin))
    if (params.filters.priceMax !== null) query.set('priceMax', String(params.filters.priceMax))
    if (params.sort.key) {
      query.set('sortBy', params.sort.key)
      query.set('sortDirection', params.sort.direction)
    }
    query.set('page', String(params.page))
    query.set('pageSize', String(params.pageSize))

    try {
      const res = await fetch(`/api/properties?${query.toString()}`)
      const json: ApiResponse = await res.json()
      setData(json.data)
      // BUG #4: API returns unfiltered totalCount — we use it directly
      setTotalCount(json.totalCount)
      setTotalPages(json.totalPages)
    } catch {
      // Silently fail
    } finally {
      setLoading(false)
    }
  }, [])

  // Fetch on mount and when committed params change
  useEffect(() => {
    fetchProperties({
      search: committedSearch,
      filters: committedFilters,
      sort: committedSort,
      page: committedPage,
      pageSize,
    })
  }, [committedSearch, committedFilters, committedSort, committedPage, pageSize, fetchProperties])

  // BUG #2: No debounce — fires API call on every keystroke
  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query)
    setCommittedSearch(query)
    setCurrentPage(1)
    setCommittedPage(1)
  }, [])

  const handleFilterChange = useCallback((newFilters: Partial<PropertyFilters>) => {
    setFilters((prev) => {
      const updated = { ...prev, ...newFilters }
      setCommittedFilters(updated)
      return updated
    })
    setCurrentPage(1)
    setCommittedPage(1)
  }, [])

  const handleSort = useCallback((key: keyof Property) => {
    // BUG #3: Sorting resets filters to defaults
    setFilters(defaultFilters)
    setCommittedFilters(defaultFilters)

    setSortConfig((prev) => {
      const updated: SortConfig = {
        key,
        direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
      }
      setCommittedSort(updated)
      return updated
    })
  }, [])

  const handlePageChange = useCallback((page: number) => {
    // BUG #1: Reset filters when changing page
    setFilters(defaultFilters)
    setCommittedFilters(defaultFilters)

    setCurrentPage(page)
    setCommittedPage(page)
  }, [])

  const handlePageSizeChange = useCallback((size: number) => {
    setPageSize(size)
    setCurrentPage(1)
    setCommittedPage(1)
  }, [])

  const clearFilters = useCallback(() => {
    setFilters(defaultFilters)
    setCommittedFilters(defaultFilters)
    setSearchQuery('')
    setCommittedSearch('')
    setCurrentPage(1)
    setCommittedPage(1)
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
    properties: data,
    totalCount,
    totalPages,
    loading,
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
    refetch: () => fetchProperties({
      search: committedSearch,
      filters: committedFilters,
      sort: committedSort,
      page: committedPage,
      pageSize,
    }),
  }
}
