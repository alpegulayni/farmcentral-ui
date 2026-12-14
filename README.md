# FarmCentral UI

Corporate farm management frontend built with React, TypeScript, Vite, Bootstrap 5, and Redux Toolkit.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Getting started

```bash
npm install
cp .env.example .env
npm run dev
```

The development server runs at http://localhost:5173.

## Available scripts

- `npm run dev` — start the Vite development server
- `npm run build` — type-check and build for production
- `npm run lint` — run ESLint
- `npm run preview` — preview the production build

## API configuration

Set `VITE_API_URL` in `.env`. The default points to the FarmCentral API at http://localhost:5000.

## Architecture

Feature-oriented application structure:

- `src/app` — Redux store, typed hooks, and routing
- `src/core/api` — shared RTK Query API configuration
- `src/features` — domain modules such as dashboard and livestock
- `src/layouts` — authenticated application shell
- `src/shared` — reusable components and utilities
- `src/styles` — Bootstrap theme overrides and global styles
