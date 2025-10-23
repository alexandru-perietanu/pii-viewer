# PiiViewer

A simple Angular app to explore detected PII per person, filter by PII types, view aggregate stats, and inspect each person's data sources.

## Components

- **`AppComponent`** (`src/app/app.component.ts`)
  - Root component hosting the router outlet.
- **`DashboardComponent`** (`src/app/pages/dashboard/`)
  - List view with search and multi-select PII-type filters.
  - Displays stats (total persons, total PII items, average data sources/person).
  - Navigates to person detail.
- **`PersonDetailComponent`** (`src/app/pages/person-detail/`)
  - Detail view showing all PII items grouped by type.
  - Lists data sources grouped by category (documents, databases, emails, chats).

## Data & Services

- **`PiiService`** (`src/app/services/pii.service.ts`)
  - Loads persons from `assets/piis.json` via `HttpClient`.
  - Caches results in-memory to avoid repeated HTTP requests.
  - `getPersonById(id)` resolves from the cached list (supports direct navigation by lazy loading when cache is empty).

## Utilities (Why some functions were moved)

To improve readability, reusability, and unit test coverage, shared logic lives in `src/app/utils/stats.ts`:

- `countPiiItems(pii)` – counts total values across all PII keys.
- `countDataSources(person)` – sums all data source arrays.
- `updateStats(list)` – computes total PII items and average data sources/person.
- `computeAvailableTypes(list)` – collects and sorts unique PII keys for filters.

These were extracted from `DashboardComponent` to:
- **Reduce component complexity** and keep it focused on presentation/flow.
- **Enable isolated unit tests** for data logic.
- **Promote reuse** if other components need the same calculations.

## Styling

- Dashboard styles: `src/app/pages/dashboard/dashboard.component.scss`
- Person detail styles: `src/app/pages/person-detail/person-detail.component.scss`

## How to Run

- Development server:
```bash
npm start
# Open http://localhost:4200
```

- Production build:
```bash
npm run build
```

## How to Run Unit Tests

Karma + Jasmine are configured by Angular CLI.
```bash
npm test
```

Utility tests live in `src/app/utils/stats.spec.ts` and cover:
- `countPiiItems`
- `countDataSources`
- `updateStats`
- `computeAvailableTypes`

## Linting and Formatting

ESLint and Prettier are configured:
- ESLint config: `.eslintrc.json`
- Prettier config: `.prettierrc.json`

Commands:
```bash
npm run lint      # Lint .ts and template .html files
npm run format    # Format using Prettier
```

## Routing

- `''` → `DashboardComponent`
- `'person/:id'` → `PersonDetailComponent`

Configured in `src/app/app-routing.module.ts`.

### Query parameters (filter retention and sharing)

The dashboard encodes filters in the URL so they persist across navigation and can be shared/bookmarked.

- **`q`**: search term for person name.
- **`type`**: repeated param for selected PII types.

Examples:

```text
/?q=alex&type=email&type=ssn
/?type=credit_card
/?q=
```

Notes:

- The app listens to `queryParamMap` in `dashboard.component.ts` and applies filters on change.
- When filters change, the component replaces the entire query string with a fresh set (no stale keys).
- Navigating to a person and back via the browser back button or the page "Back" (uses `Location.back()`) restores the previous dashboard URL and filters.

## Versions

- Angular 15
- RxJS 7
- TypeScript 4.9

## Project Structure Highlights

- `src/app/models/person.ts` – Type definitions for `Person`, `PiiRecord`, and `DataSources`.
- `src/app/services/pii.service.ts` – Data loading and caching.
- `src/app/utils/stats.ts` – Shared calculations and helpers.
- `src/app/pages/...` – Feature components (dashboard, detail) and their styles/templates.

## Notes

- The app reads from `src/assets/piis.json`. Ensure this file exists and matches the `Person` model shape.
- Service-side caching keeps the UI snappy while navigating between list and detail views.
