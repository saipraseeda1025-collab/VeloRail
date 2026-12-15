# VeloRail React frontend

This is the React + Vite + React Router migration shell for the existing VeloRail frontend.

## Run locally

```bash
npm install
npm run dev
```

Open the URL printed by Vite (normally http://localhost:5173).

## Backend configuration

The default API base URL is `https://velorail-backend.onrender.com/api`.
To override it, create `.env`:

```env
VITE_API_BASE_URL=https://your-backend-host/api
```

## Routes

All existing passenger and admin pages are routed through React Router. Original HTML, CSS and page scripts are retained under `public/legacy` so the existing UI and feature behavior can be carried over while the pages are incrementally refactored into native React components.

## Important migration note

The React app owns the application entry point and client-side routing. The existing page UI and interactions are currently mounted through a compatibility layer to avoid losing the existing features during the deadline-driven migration. This is a transitional step, not a completed component-by-component rewrite. Refactor individual screens to JSX/state/effects in later passes and remove their legacy scripts as each screen is converted.
