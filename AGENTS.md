# Agent Instructions

## Project Overview

- This is a small Vite + React client for testing Metabase dashboard embedding.
- The app is intentionally compact: `src/main.jsx` contains the React UI, Metabase embed setup, and JWT creation helper; `src/styles.css` contains all styling.
- The browser loads Metabase's modular embedding script from `VITE_METABASE_SITE_URL` and renders a `<metabase-dashboard>` custom element.

## Tech Stack

- Use React 19 with function components and hooks.
- Use Vite for local development, builds, and preview.
- Use plain CSS in `src/styles.css`; there is no CSS framework.
- Use JavaScript/JSX, not TypeScript files, unless the project is intentionally migrated.

## Common Commands

- Install dependencies: `npm install`
- Start the dev server: `npm run dev`
- Build production assets: `npm run build`
- Preview a production build: `npm run preview`

## Environment Configuration

- Copy `.env.example` to `.env` for local configuration.
- Expected Vite variables:
  - `VITE_METABASE_SITE_URL`
  - `VITE_METABASE_DASHBOARD_ID`
  - `VITE_METABASE_SECRET_KEY`
- Do not commit real `.env` files or production Metabase secret keys.
- Treat the current in-browser token signing as development/POC behavior. For production-like work, prefer moving JWT signing to a trusted backend so secrets are not exposed to clients.

## Code Style

- Match the existing style: 2-space indentation, double quotes, semicolons, and trailing commas in multiline calls/objects.
- Keep components small enough to read, but avoid premature file splitting in this tiny app.
- Prefer descriptive names over abbreviations.
- Keep changes minimal and targeted to the requested behavior.
- Avoid adding new dependencies unless they clearly reduce complexity.

## React Guidelines

- Keep side effects inside `useEffect`.
- Keep derived values in `useMemo` only when it improves clarity or avoids unnecessary recomputation.
- Preserve accessibility attributes already present on landmark sections, buttons, and navigation.
- When adding Metabase embed options, keep `window.metabaseConfig` initialization easy to audit.

## Styling Guidelines

- Reuse the existing visual language: simple cards, rounded corners, slate/teal/blue palette, and responsive grid behavior.
- Add styles in `src/styles.css` near related selectors.
- Keep responsive changes inside the existing `@media (max-width: 840px)` block when possible.

## Validation

- Run `npm run build` after meaningful code changes.
- If a change affects local embedding behavior, also run `npm run dev` and verify the dashboard loads against the configured Metabase instance.
- Do not attempt to fix unrelated issues discovered during validation; mention them in the final handoff instead.

## Repository Hygiene

- Do not commit generated folders such as `node_modules` or `dist`.
- Keep `package-lock.json` in sync when changing dependencies.
- Do not create commits or branches unless explicitly asked.
