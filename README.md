# Game of Life Frontend

React + Vite + TypeScript UI that consumes the Conway’s Game of Life Rails API. It lets you build custom boards, step through generations, observe stability/cycles, inspect local history, and autoplay the simulation.

## Requirements

- Node.js 18+
- npm 10+
- Rails API running at `http://localhost:3000/api/v1`

## Environment

```bash
cp .env.example .env
# Optionally edit VITE_API_BASE_URL
```

## Scripts

```bash
npm install --include=dev   # install dependencies (include dev deps for tests)
npm run dev          # start Vite dev server
npm run build        # tsc + production build
npm run preview      # preview built app
npm run lint         # ESLint
npm run test         # Vitest component tests
```

Visit http://localhost:5173 after running `npm run dev`.

## Architecture

```
src/
  config/env.ts            # resolves API base URL
  services/http.ts         # axios instance + interceptors
  services/boards.api.ts   # API requests (create/next/advance/final)
  hooks/                   # TanStack Query mutations & autoplay helper
  components/              # Layout, board grid, controls, history, alerts
  pages/                   # Home (create board) & Board (manage evolution)
  utils/                   # board helpers, random states, history storage
  styles/index.css         # Tailwind base styles + shared utility classes
  router.tsx               # React Router configuration
  App.tsx / main.tsx       # Layout wrapper + providers
```

Key libraries:

- **React Router** manages `/` and `/boards/:id`.
- **TanStack Query** wraps POST mutations and request state.
- **Axios** centralizes HTTP configuration and normalizes API errors.
- **TailwindCSS** powers the responsive UI, buttons, and badges.

## Features

- Interactive board editor with Clear, Random, Blinker, and Block presets.
- Board creation that persists the initial state to session storage and navigates to `/boards/:id`.
- Board page shows metadata, renders the current grid, and exposes:
  - `Next`, `Advance`, and `Final` actions (with inputs + disabled state while loading).
  - Client-side history with Back/Forward/Reset to server state (the last response).
  - Autoplay with configurable interval, pause/cleanup, and UI indicator.
- Error alerts show API messages, while buttons/inputs display spinners and disable during requests.
- Session storage keeps local history so refreshing a board page resumes from the latest known generation.

## Backend Integration

The frontend talks directly to the Rails API endpoints:

- `POST /api/v1/boards`
- `POST /api/v1/boards/:id/next`
- `POST /api/v1/boards/:id/advance`
- `POST /api/v1/boards/:id/final`

Responses follow the `{ error: { code, message, details } }` contract; the Axios interceptor converts any server response/error into a friendly `ApiError`. Successful responses update the session history, ensuring the UI always reflects the server’s persisted state (no local Game of Life logic is executed on the client).

## Testing

Vitest + Testing Library validate the end-to-end flows the interview focuses on (`npm run test`):

- **HomePage**: toggling cells, validating dimensions, persisting the initial board, and redirecting to `/boards/:id` when creation succeeds.
- **BoardPage**: replaying session history, calling the Next mutation, surfacing API errors, bootstrapping from the server when no local history exists, and exercising the “Reset to server state” flow (which refetches the persisted board via the loader hook).

All network hooks are mocked, so the suite remains fast/deterministic while still asserting the critical user interactions.
