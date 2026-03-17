/**
 * Format a price value as currency.
 *
 * BUG #7: Does not handle price === 0 (should show "Price on request")
 * BUG #14: Hardcodes 'en-BE' locale instead of using current i18n locale
 */
export function formatPrice(price: number): string {
  // BUG #14: Always uses 'en-BE' regardless of current language
  return new Intl.NumberFormat('en-BE', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price)
}

/**
 * Format a date string.
 *
 * BUG #11: This function uses DD/MM/YYYY format, but the detail page
 * calls formatDateUS() instead, and the form uses YYYY-MM-DD.
 */
export function formatDate(dateString: string): string {
  const date = new Date(dateString)
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = date.getFullYear()
  return `${day}/${month}/${year}`
}

/**
 * Format a date in US format (MM/DD/YYYY).
 * Used inconsistently on the detail page.
 */
export function formatDateUS(dateString: string): string {
  const date = new Date(dateString)
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = date.getFullYear()
  return `${month}/${day}/${year}`
}

/**
 * Format area in square meters
 */
export function formatArea(area: number): string {
  return `${area} m²`
}
