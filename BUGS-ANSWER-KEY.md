# QA Interview Test — Bug Answer Key (INTERNAL — DO NOT SHARE WITH CANDIDATES)

This document lists all intentionally planted bugs in the QA interview test application. Use this as a reference when evaluating candidate performance.

---

## Bug Summary

| # | Category | Bug | Difficulty | File(s) |
|---|----------|-----|------------|---------|
| 1 | Functional | Filter resets when changing page | Medium | `hooks/use-properties-api.ts` |
| 2 | Functional | Search has no debounce (fires API on every keystroke) | Easy | `hooks/use-properties-api.ts` |
| 3 | Functional | Sorting resets active filters | Hard | `hooks/use-properties-api.ts` |
| 4 | Functional / API | Pagination shows wrong total after filtering | Medium | `app/api/properties/route.ts` (API returns wrong `totalCount`) |
| 5 | Functional | Double-click Save creates duplicate property | Hard | `components/property/property-form.tsx` |
| 6 | Functional | Delete dialog may delete wrong item (stale ref) | Hard | `components/property/delete-property-dialog.tsx` |
| 7 | UX | Price €0 shown instead of "Price on request" | Medium | `lib/format.ts` |
| 8 | UX | Long property titles overflow table layout | Medium | `components/property/property-data-table.tsx` |
| 9 | UX | No loading state (blank screen during API load) | Easy | `app/property/page.tsx` |
| 10 | UX | No empty state when no results found | Easy | `components/property/property-data-table.tsx` |
| 11 | UX | Date format inconsistency (DD/MM vs MM/DD) | Hard | `lib/format.ts` |
| 12 | UX | Toast notification hidden behind modal (z-index) | Expert | `app/providers.tsx` + `delete-property-dialog.tsx` |
| 13 | i18n | French translations missing keys (shows raw keys) | Hard | `lib/i18n/locales/fr/common.json` |
| 14 | i18n | Currency formatting ignores locale | Expert | `lib/format.ts` |
| 15 | A11y | Form inputs have no labels (placeholder only) | Easy | `components/property/property-form.tsx` |
| 16 | A11y | Status uses color-only dots (accessibility) | Medium | `components/property/property-status-badge.tsx` |
| 17 | A11y | Focus trap missing in delete modal | Expert | `components/property/delete-property-dialog.tsx` |
| 18 | A11y | Images missing alt text in table and detail | Hard | `components/property/property-data-table.tsx`, `app/property/[id]/page.tsx` |
| 19 | Edge Case / API | Special regex chars in search cause 500 error | Hard | `app/api/properties/route.ts` |
| 20 | Validation | Negative price accepted in form | Hard | `components/property/property-form-schema.ts` |
| 21 | Validation | No min/max boundary on rooms field | Hard | `components/property/property-form-schema.ts` |
| 22 | Responsive | Table not scrollable on mobile (cut off) | Medium | `components/property/property-data-table.tsx` |
| 23 | Responsive | Filter dropdowns overflow on small screens | Medium | `components/property/property-filters.tsx` |

---

## API Architecture

All data operations go through Next.js API routes. QA candidates can observe network requests in the browser DevTools.

| Method | Endpoint | Notes |
|--------|----------|-------|
| `GET` | `/api/properties?search=&status=&page=&...` | Returns `{ data, totalCount, filteredCount, totalPages }`. **BUG #4**: `totalCount` is unfiltered; `filteredCount` is correct but frontend uses `totalCount`. |
| `GET` | `/api/properties/:id` | Single property |
| `POST` | `/api/properties` | Create — 800ms delay (BUG #5: no double-click protection) |
| `PATCH` | `/api/properties/:id` | Update |
| `DELETE` | `/api/properties/:id` | Delete |

**What a strong candidate notices in DevTools:**
- BUG #2: Rapid API calls on every keystroke (no debounce) — visible in Network tab
- BUG #4: API response has `totalCount: 35` even after filtering — inspect response JSON
- BUG #19: `GET /api/properties?search=[` returns 500 — visible in Network tab
- BUG #1/#3: Filter params disappear from URL when changing page/sorting

---

## Detailed Bug Descriptions

### BUG #1 — Filter resets when changing page
**How to trigger:** Set any filter (e.g., Status = "Active"), then click "Next" or "Page 2".
**What happens:** The filter visually resets to "All" and the API is called without filter params. Data shows unfiltered results.
**Root cause:** `handlePageChange()` in `use-properties-api.ts` resets filters to defaults before fetching.
**Visible in DevTools:** The next API call drops filter query params.
**Expected:** Pagination should preserve active filters.

### BUG #2 — Search has no debounce
**How to trigger:** Type quickly in the search box (e.g., "Brussels"). Open Network tab in DevTools.
**What happens:** An API call fires on every single keystroke ("B", "Br", "Bru", "Brus"...) instead of waiting.
**Root cause:** `handleSearch()` immediately triggers a fetch with no debounce.
**Visible in DevTools:** Multiple rapid `GET /api/properties?search=B`, `...search=Br`, `...search=Bru` requests.
**Expected:** 300ms debounce before API call triggers.

### BUG #3 — Sorting resets filters
**How to trigger:** Set a filter (e.g., Type = "Apartment"), then click a column header to sort.
**What happens:** The filter resets to "All" and the API is called without filter params.
**Root cause:** `handleSort()` calls `setFilters(defaultFilters)` and `setCommittedFilters(defaultFilters)`.
**Visible in DevTools:** The sort API call drops all filter params.
**Expected:** Sorting should preserve active filters.

### BUG #4 — Pagination shows wrong total
**How to trigger:** Apply any filter that reduces results (e.g., Status = "Sold"), then look at pagination text.
**What happens:** Shows "Showing 1-3 of 35" instead of "Showing 1-3 of 3".
**Root cause:** The API returns `totalCount` from the unfiltered dataset. The API also returns a correct `filteredCount` field, but the frontend uses `totalCount`.
**Visible in DevTools:** Inspect the API response JSON — `totalCount: 35` vs `filteredCount: 3`.
**Expected:** Total count should reflect the filtered dataset.

### BUG #5 — Double-click Save creates duplicate
**How to trigger:** Go to Add Property, fill in the form, then double-click the Save button quickly.
**What happens:** Two `POST /api/properties` requests fire, creating two properties.
**Root cause:** Save button is not disabled during the API call.
**Visible in DevTools:** Two `POST` requests in quick succession.
**Expected:** Button should be disabled while saving (or use a submission guard).

### BUG #6 — Delete may target wrong item
**How to trigger:** Open the delete dialog for a property, then quickly trigger it for a different property.
**What happens:** The ref holding the property ID can be stale due to the setTimeout in the useEffect.
**Root cause:** `idRef` is updated via a 50ms delayed effect, creating a window where the old ID is used.
**Expected:** Delete should always target the property shown in the confirmation dialog.

### BUG #7 — Price shows €0 instead of "Price on request"
**How to trigger:** Look at properties with ID 6 ("Commercial space on Avenue Louise") or ID 35 in the table or detail page.
**What happens:** Price column shows "EUR 0" instead of "Price on request".
**Root cause:** `formatPrice()` does not check for `price === 0`.
**Expected:** When price is 0, show "Price on request" (translation key exists: `property.priceOnRequest`).

### BUG #8 — Long titles overflow table
**How to trigger:** Look at properties with ID 3 or 14 in the list view (they have very long titles).
**What happens:** The title text pushes other columns, breaks the table layout.
**Root cause:** Title column cell has no `truncate` or `max-w-*` CSS class.
**Expected:** Long titles should be truncated with ellipsis.

### BUG #9 — No loading state
**How to trigger:** Navigate to /property (especially on first load or hard refresh).
**What happens:** A blank white area appears while the API responds (~100-300ms).
**Root cause:** The page renders an empty `<div className="h-96" />` during loading instead of showing a skeleton or spinner.
**Expected:** Show a loading skeleton or spinner while API data loads.

### BUG #10 — No empty state
**How to trigger:** Search for something that doesn't exist (e.g., "xyznonexistent123").
**What happens:** Table shows headers but completely empty body — no "No results found" message.
**Root cause:** Table body renders `properties.map(...)` which produces zero rows without a fallback message.
**Expected:** Show "No properties found" message when the filtered/searched list is empty.

### BUG #11 — Date format inconsistency
**How to trigger:** Compare the "Created" date column in the property list with the "Created" date on the property detail page for the same property.
**What happens:** List shows DD/MM/YYYY (e.g., "15/11/2024") but detail shows MM/DD/YYYY (e.g., "11/15/2024").
**Root cause:** List uses `formatDate()` (DD/MM) while detail page uses `formatDateUS()` (MM/DD).
**Expected:** Consistent date format across all views (DD/MM/YYYY for Belgian locale).

### BUG #12 — Toast hidden behind modal
**How to trigger:** Delete a property from the detail page or list → the success toast appears behind the modal overlay.
**What happens:** Toast notification is not visible because the custom delete dialog has `z-[9999]` while Sonner's default z-index is lower.
**Root cause:** The custom modal overlay z-index is higher than Sonner's toast z-index.
**Expected:** Toast should always be visible on top of any UI element.

### BUG #13 — French translation keys shown as raw text
**How to trigger:** Switch language to French (Français), then:
  - Look at the status "Sold" — shows `property.status.sold` as raw text
  - Click "Clear Filters" when filters are active — shows `property.filters.clearAll`
  - Save a property — success toast shows `property.form.saveSuccess`
**Root cause:** French translation file (`fr/common.json`) is missing these keys.
**Expected:** All text should be translated in all supported languages.

### BUG #14 — Currency formatting ignores locale
**How to trigger:** Switch to Dutch (NL) or French (FR), then look at property prices.
**What happens:** Prices always show English/Belgian format (e.g., "EUR 250,000") regardless of language.
**Root cause:** `formatPrice()` hardcodes `'en-BE'` locale instead of using the current i18n language.
**Expected:** NL should show "€ 250.000", FR should show "250 000 €".

### BUG #15 — Form inputs missing labels
**How to trigger:** Inspect the Add Property form with a screen reader or browser dev tools.
**What happens:** Input fields only have placeholder text, no associated `<label>` elements.
**Root cause:** Form uses `<Input placeholder="Title *" />` without `<Label htmlFor="...">`.
**Expected:** Every form field should have a visible label or at minimum an `aria-label`.

### BUG #16 — Color-only status indicators
**How to trigger:** Look at the status column in the property list or on the detail page.
**What happens:** Status is shown as a colored dot with text, but the dot lacks `aria-label` and the color alone is not sufficient for screen readers or colorblind users.
**Note:** The text label partially mitigates this. A thorough QA would note the dot has no accessible name.

### BUG #17 — Focus trap missing in modal
**How to trigger:** Open the delete confirmation dialog, then press Tab repeatedly.
**What happens:** Focus moves to elements behind the modal (sidebar links, page content).
**Root cause:** Custom `<div role="dialog">` instead of Base UI Dialog (which has built-in focus trap).
**Expected:** Tab should cycle only within the modal when it's open.

### BUG #18 — Images missing alt text
**How to trigger:** Inspect property images in the data table or on the detail page.
**What happens:** `<img>` tags have no `alt` attribute.
**Root cause:** Images use `<img src={...} />` without `alt` in table and detail page.
**Expected:** Alt text should describe the property image (e.g., "Photo of [property title]").

### BUG #19 — Special characters in search cause API error
**How to trigger:** Type a regex special character in the search box: `[`, `(`, `*`, `+`.
**What happens:** The API returns a 500 error. The table may go blank or show no results.
**Root cause:** `new RegExp(searchQuery, 'i')` in the API route without escaping special regex characters.
**Visible in DevTools:** `GET /api/properties?search=[` returns HTTP 500.
**Expected:** Search should handle any input safely (escape regex chars or use `String.includes()`).

### BUG #20 — Negative price accepted
**How to trigger:** Go to Add Property, enter `-50000` in the price field, submit.
**What happens:** Property is created with a negative price (`POST /api/properties` succeeds).
**Root cause:** Zod schema has `z.number()` without `.min(0)` constraint. HTML input lacks `min="0"`.
**Expected:** Price should only accept values >= 0.

### BUG #21 — No boundary on rooms
**How to trigger:** Go to Add Property, enter `0` or `999` in the rooms field.
**What happens:** Property is created with 0 or 999 rooms.
**Root cause:** Zod schema has `z.number()` without `.min()` or `.max()`. HTML input lacks `min`/`max`.
**Expected:** Rooms should have reasonable bounds (e.g., 0-99).

### BUG #22 — Table not scrollable on mobile
**How to trigger:** View the property list on a mobile device or resize browser to < 768px.
**What happens:** Table columns are cut off on the right side with no way to scroll horizontally.
**Root cause:** Table wrapper uses `<div className="w-full border rounded-md">` without `overflow-x-auto`.
**Expected:** Table should have horizontal scrolling on narrow viewports.

### BUG #23 — Filter dropdowns overflow on mobile
**How to trigger:** Open a filter dropdown on a very small screen (< 640px width).
**What happens:** Dropdown may extend beyond the viewport edge.
**Root cause:** SelectContent positioning doesn't account for small viewports.
**Expected:** Dropdowns should stay within the viewport.

---

## Scoring Guide

| Bugs Found | Rating | Notes |
|-----------|--------|-------|
| 12+ | Excellent (5/5) | Finds bugs across all categories including edge cases and API issues |
| 8-11 | Good (4/5) | Finds functional bugs + some UX/a11y issues |
| 5-7 | Average (3/5) | Finds obvious bugs but misses edge cases |
| 3-4 | Below Average (2/5) | Only finds the most visible issues |
| 0-2 | Weak (1/5) | Only happy-path testing |

### Key Indicators of a Strong QA Candidate

- **Opens DevTools / Network tab** — Checks API calls, response payloads, status codes
- **Finds bugs #1 or #3** — Tests filter + pagination/sort interaction (not just individual features)
- **Finds bug #4 via API inspection** — Notices `totalCount` vs `filteredCount` mismatch in response JSON
- **Finds bug #2 via Network tab** — Notices rapid API calls on every keystroke
- **Finds bug #7** — Notices data edge cases (price = 0)
- **Finds bug #13** — Tests all three languages, not just the default
- **Finds bug #19** — Tests special characters in input → sees 500 error in Network tab
- **Finds bug #11** — Compares data across different views
- **Finds bug #5** — Tests rapid interactions (double-click) → sees duplicate POST requests
- **Tests the API directly** — Uses Postman/cURL to call `/api/properties` with edge cases
- **Reports bugs clearly** — Steps to reproduce, expected vs actual, severity
