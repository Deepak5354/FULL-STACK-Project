# API Sentinel

A developer-focused API Reliability, Monitoring, and Developer Platform — frontend-only portfolio project.

## Tech Stack

- React 18 + Vite
- React Router
- Recharts
- Lucide React
- Normal CSS (design tokens + component styles)

## Getting Started

```bash
cd api-sentinel
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

To enable real API Usage requests through the backend, start the backend and set
`VITE_API_URL=http://localhost:3000/api` in a local `.env` file before running Vite.
Without this setting, the portfolio demo remains in mock mode and does not send
requests to external APIs.

## Demo Login

Use any email/password (min 6 chars) on the login page — authentication is frontend-only mock.

## Features

- **Landing Page** — SaaS marketing site with features, pricing, CTA
- **Auth UI** — Login, register, forgot password with validation
- **Dashboard** — Metrics, request charts, API health, active incidents
- **API Management** — List, search, filter, create (multi-step), details
- **Monitoring** — Health summary, anomalies, latency/error charts
- **Incidents** — List, filters, detailed investigation with timeline
- **Analytics** — Traffic, usage, status codes, top endpoints
- **Logs** — Filterable request log viewer with detail view
- **API Keys** — Create, list, revoke with confirmation
- **Contracts** — Schema monitoring with change detection
- **Request Replay** — Failed request inspection and simulated replay
- **Team** — Member management with invite flow
- **Settings** — Profile, security, notifications, preferences
- **API Usage** — Select an authorized API/key, send a real registered-endpoint request, and inspect immediate health results

## Project Structure

```
src/
├── components/     # Reusable UI components
├── layouts/        # Auth & Dashboard layouts
├── pages/          # Route-level pages
├── data/mockData/  # Centralized mock data
├── hooks/          # Context & custom hooks
├── routes/         # Route definitions
├── styles/         # Global CSS & design tokens
└── utils/          # Helpers
```

## Note

This is **frontend-only**. No backend, API calls, or database connections. All data is mock/simulated local state.
