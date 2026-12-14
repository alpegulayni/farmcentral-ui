# FarmCentral UI

React + TypeScript + Vite frontend for the FarmCentral API.

## Stack
- React 18 + TypeScript + Vite
- Bootstrap 5.3 + Bootstrap Icons
- Redux Toolkit + RTK Query
- React Router

## API environments

| Environment | Command | API URL |
|---|---|---|
| Local (default) | `npm run dev` | `http://localhost:5000` |
| Shared dev | `npm run dev:dev` | `http://ec2-3-106-192-120.ap-southeast-2.compute.amazonaws.com:5000` |

### Run locally

Start the FarmCentral .NET API on port 5000, then run:

```bash
npm install
npm run dev
```

Vite automatically loads `.env.development`, so local development connects to `http://localhost:5000` without copying an environment file.

### Run against the shared dev API

```bash
npm run dev:dev
```

To create a build configured for the shared dev API:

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
