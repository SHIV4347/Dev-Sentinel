# Frontend Architecture — DevSentinel

## Framework and Tooling

- **Framework**: React 18
- **Language**: TypeScript (strict mode)
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios (via shared API client wrapper)
- **State**: React Query (server state) + React Context (global UI state)
- **Testing**: Vitest + React Testing Library

---

## Directory Structure

```
frontend/
├── src/
│   ├── components/
│   │   └── shared/              # Reusable UI primitives
│   │       ├── Button/
│   │       ├── Input/
│   │       ├── Card/
│   │       ├── Modal/
│   │       ├── DataTable/
│   │       ├── Pagination/
│   │       ├── LoadingState/
│   │       ├── EmptyState/
│   │       └── ErrorState/
│   │
│   ├── features/                # Feature-specific components (one folder per domain)
│   │   ├── violations/
│   │   ├── analyzer/
│   │   ├── registry/
│   │   └── reporter/
│   │
│   ├── pages/                   # Top-level page components (one per route)
│   │   ├── DashboardPage.tsx
│   │   ├── ViolationsPage.tsx
│   │   ├── RegistryPage.tsx
│   │   └── AnalyzerPage.tsx
│   │
│   ├── hooks/                   # Shared React hooks
│   │   ├── useViolations.ts
│   │   ├── usePagination.ts
│   │   └── useProjectAnalysis.ts
│   │
│   ├── lib/
│   │   ├── api/
│   │   │   ├── client.ts        # Shared Axios instance, interceptors
│   │   │   ├── violations.ts    # Violations API calls
│   │   │   ├── analyzer.ts      # Analyzer API calls
│   │   │   └── registry.ts      # Registry API calls
│   │   └── utils/               # General utility functions
│   │       ├── format.ts        # Date/number formatting
│   │       └── strings.ts       # String utilities
│   │
│   ├── types/                   # Shared TypeScript type definitions
│   │   ├── api.ts               # API response/request types
│   │   ├── violations.ts
│   │   └── registry.ts
│   │
│   ├── context/                 # React Context providers
│   │   └── AppContext.tsx       # Global UI state (selected project, etc.)
│   │
│   ├── App.tsx                  # Root component, routing
│   ├── main.tsx                 # Entry point
│   └── index.css                # Tailwind directives + global styles
│
├── public/
├── index.html
├── vite.config.ts
├── tsconfig.json
└── package.json
```

---

## Component Architecture

### Shared Components (components/shared/)

Shared components are reusable UI primitives with no business logic. They accept props and render UI.

**Rules:**
- No API calls inside shared components.
- No business logic inside shared components.
- Props must have explicit TypeScript interfaces.
- Each component gets its own subdirectory with an `index.ts` barrel export.
- Accessibility attributes (ARIA) are required.

**Example structure:**
```
components/shared/Button/
├── Button.tsx        # Component implementation
├── Button.test.tsx   # Unit tests
└── index.ts          # Barrel export
```

### Feature Components (features/)

Feature components combine shared UI primitives with domain-specific behavior. They may use hooks that call APIs.

**Rules:**
- Feature components coordinate behavior, they do not implement it.
- API calls go through hooks in `hooks/`, not directly in components.
- Do not duplicate a feature component from another feature; extract to shared if needed.

### Pages (pages/)

Page components are the top-level components rendered by the router. They orchestrate feature components and manage page-level state.

**Rules:**
- Pages are thin — they mainly compose features.
- Page-level data fetching is permitted via React Query hooks.

---

## API Client Pattern

All HTTP communication goes through the shared client in `lib/api/client.ts`.

```typescript
// lib/api/client.ts
import axios from 'axios';

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 10000,
});

// Attach request interceptor for auth headers (when auth is added)
// Attach response interceptor for standardized error handling
```

Module-specific API functions live in separate files under `lib/api/`:

```typescript
// lib/api/violations.ts
import { apiClient } from './client';
import type { ViolationList, ApiResponse } from '../types/api';

export async function listViolations(page: number): Promise<ApiResponse<ViolationList>> {
  const { data } = await apiClient.get('/violations', { params: { page } });
  return data;
}
```

No component or hook calls `axios` directly — only the API module functions.

---

## State Management

| State type | Solution |
|---|---|
| Server data (violations, analysis results) | React Query (`useQuery`, `useMutation`) |
| Global UI state (selected workspace, theme) | React Context (AppContext) |
| Local component state | `useState`, `useReducer` |

Do not use Redux or Zustand unless a concrete requirement justifies the complexity.

---

## Styling Conventions

- Use Tailwind CSS utility classes.
- Extract repeated utility combinations into component-scoped class strings.
- Do not use inline `style` attributes for layout/spacing — use Tailwind.
- Follow Tailwind's mobile-first responsive design.
- Do not mix CSS Modules with Tailwind (pick one per component).

---

## TypeScript Conventions

- Enable `strict: true` in `tsconfig.json`.
- Never use `any` — use `unknown` and narrow types explicitly.
- Define all API response shapes in `types/api.ts`.
- Use `interface` for object shapes that may be extended; `type` for unions and aliases.
- Prefer named exports over default exports for components (aids refactoring).

---

## Component Registry

All shared components must be registered in `docs/standards/reusable-components.md`.

Before building a new UI element, check this registry. If the component already exists, use it. If it needs modification, extend it in a backward-compatible way.
