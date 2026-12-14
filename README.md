# FarmCentral UI

React + TypeScript + Vite frontend for the FarmCentral API.

## Stack
- React 18 + TypeScript + Vite
- Bootstrap 5.3 + Bootstrap Icons
- Redux Toolkit + RTK Query
- React Router

## Run locally
```bash
npm install
cp .env.example .env
npm run dev
```

Set `VITE_API_BASE_URL` in `.env` to the API origin. For the current EC2 deployment, use:

```env
VITE_API_BASE_URL=http://ec2-3-106-192-120.ap-southeast-2.compute.amazonaws.com:5000
```

The API must allow the frontend origin through CORS. Configure a production HTTPS origin before exposing the app publicly; do not use the development EC2 HTTP endpoint for a production deployment.

## Current modules
- Overview dashboard with live livestock totals and latest records
- Livestock list with search, type/status filters, and pagination metadata
- Register livestock form connected to `POST /api/v1/livestock`
- Feeding, health, expenses, and reports navigation placeholders

## Build
```bash
npm run build
npm run lint
```
