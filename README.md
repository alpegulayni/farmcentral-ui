# FarmCentral UI

React + TypeScript + Vite frontend for the FarmCentral API.

## Stack
- React 18 + TypeScript + Vite
- Bootstrap 5.3 + Bootstrap Icons
- Redux Toolkit + RTK Query
- React Router

## API environments

| Environment | Command | Environment file | API URL |
|---|---|---|---|
| Local | `npm run dev` | `.env.local` | `http://localhost:5000` |
| Shared dev | `npm run dev:dev` | `.env.dev` | EC2 development API |

### Run locally

Start the FarmCentral .NET API on port 5000, then run:

```bash
npm install
npm run dev
```

The local command uses `.env.local` automatically. No manual environment-file copying or switching is needed.

### Run against the shared dev API

```bash
npm run dev:dev
```

To build for the shared dev API:

```bash
npm run build:dev
```

The shared dev API must allow the frontend origin through CORS. It currently uses HTTP; use HTTPS for production deployments.

Environment variables prefixed with `VITE_` are bundled into the browser app. Never put secrets or credentials in these files.

## Current modules
- Overview dashboard with live livestock totals and latest records
- Livestock list with search, type/status filters, and pagination metadata
- Register livestock form connected to `POST /api/v1/livestock`
- Feeding, health, expenses, and reports navigation placeholders

## Build and lint

```bash
npm run build
npm run lint
```
