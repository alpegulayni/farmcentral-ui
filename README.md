# FarmCentral UI

React + TypeScript + Vite frontend for the FarmCentral API.

## Application architecture

The browser application uses React for the UI, React Router for navigation, Redux Toolkit for shared state, and RTK Query for API communication.

```mermaid
flowchart TB
    USER["Farm administrator"] --> APP["React application"]
    APP --> ROUTER["React Router<br/>Pages and navigation"]
    ROUTER --> PAGES["Feature pages<br/>Dashboard · Livestock · Feeding<br/>Health · Production · Expenses"]
    PAGES --> STORE["Redux Toolkit store"]
    STORE --> RTK["RTK Query API service"]
    RTK --> HTTP["HTTP / JSON"]
    HTTP --> API["FarmCentral .NET API"]
    API --> DB[("SQL Server")]
    API --> S3[("Private S3<br/>Livestock photos")]
```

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

## Feature overview

The diagram below groups the FarmCentral workspace by the farm workflows it supports. It is a feature map, not a process sequence.

```mermaid
flowchart TB
    FC["FarmCentral"]

    FC --> OVERVIEW["Farm overview"]
    FC --> ANIMALS["Livestock management"]
    FC --> CARE["Animal care"]
    FC --> OPERATIONS["Farm operations"]
    FC --> FINANCE["Farm finances"]
    FC --> INSIGHTS["Insights and administration"]

    OVERVIEW --> DASH["Dashboard and farm snapshot"]

    ANIMALS --> REG["Animal profiles and registration"]
    ANIMALS --> PHOTO["Livestock photos"]
    ANIMALS --> PRICE["Smart livestock pricing"]

    CARE --> FEED["Feeding records"]
    CARE --> HEALTH["Health records"]
    CARE --> PREVENT["Preventive treatments"]
    CARE --> REPRO["Reproduction"]

    OPERATIONS --> PROD["Production groups and records"]

    FINANCE --> INDIV["Individual livestock expenses"]
    FINANCE --> GROUP["Production-group expenses"]
    FINANCE --> GENERAL["General livestock expenses"]
    FINANCE --> FIFO["Feed purchases and FIFO consumption"]

    INSIGHTS --> REPORTS["Reports"]
    INSIGHTS --> SETTINGS["Farm settings"]

    PRICE -. "cost inputs" .-> INDIV
    PRICE -. "cost inputs" .-> GROUP
    PRICE -. "feed costing" .-> FIFO
```

## Current modules

- Overview dashboard with livestock summaries and recent records
- Livestock management
- Livestock pricing
- Feeding
- Health records and preventive treatments
- Reproduction
- Production groups and production records
- Expenses
- General livestock expenses ledger, including expense entry and recorded / allocated / remaining totals
- Reports and settings navigation

### General livestock expenses

The General Livestock Expenses page records overhead by livestock type and category and displays the ledger balances returned by the API. The backend also provides manual per-animal allocation and allocation-history endpoints; allocation management and history controls are not yet available in this frontend page.

General livestock expenses remain a separate ledger from individual livestock expenses and production-group expenses.

## Build and lint

```bash
npm run build
npm run lint
```
