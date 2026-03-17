# Omnicasa — Property Management System (Staging)

Welcome to the Omnicasa Property Management System. This is a staging environment for our property management module used by real estate agents across Belgium.

## Getting Started

```bash
# Install dependencies
pnpm install

# Start the development server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Features

- **Dashboard** — Overview of all properties with summary statistics
- **Property List** — Browse, search, filter, sort, and paginate properties
- **Property Detail** — View full property information with images and details
- **Add/Edit Property** — Create new properties or edit existing ones
- **Multi-language** — Supports English, Dutch (Nederlands), and French (Français)

## Pages

| Page | URL | Description |
|------|-----|-------------|
| Dashboard | `/` | Overview with stats and quick actions |
| Property List | `/property` | Data table with search, filters, sorting, pagination |
| Property Detail | `/property/[id]` | Full property information |
| Add Property | `/property/new` | Create a new property |
| Edit Property | `/property/edit/[id]` | Modify an existing property |

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/properties` | List properties (search, filter, sort, paginate) |
| `GET` | `/api/properties/:id` | Get a single property |
| `POST` | `/api/properties` | Create a new property |
| `PATCH` | `/api/properties/:id` | Update a property |
| `DELETE` | `/api/properties/:id` | Delete a property |

### Query Parameters for `GET /api/properties`

| Param | Type | Description |
|-------|------|-------------|
| `search` | string | Search by title, reference, city, address |
| `status` | string | Filter by status (`active`, `sold`, `option`, `rented`, `withdrawn`) |
| `propertyType` | string | Filter by type (`house`, `apartment`, `land`, `commercial`, `garage`) |
| `purpose` | string | Filter by purpose (`sale`, `rent`) |
| `priceMin` | number | Minimum price |
| `priceMax` | number | Maximum price |
| `sortBy` | string | Column to sort by |
| `sortDirection` | string | `asc` or `desc` |
| `page` | number | Page number (default: 1) |
| `pageSize` | number | Items per page (default: 10) |

## Tech Stack

- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS v4
- shadcn/ui components
- React Hook Form + Zod (form validation)
- i18next (internationalization)
