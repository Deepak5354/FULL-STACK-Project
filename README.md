# API Sentinel

API Sentinel is a full-stack API reliability and developer platform for registering APIs, managing credentials, testing approved endpoints, and understanding API health from real request results.

The project focuses on a practical reliability question:

> Why is an API behaving badly, and how can a developer diagnose it quickly?

## Current Status

Implemented foundation and feature slices:

- React developer dashboard with responsive layouts and centralized mock data
- API registration with environment and monitoring configuration
- PostgreSQL-backed Express API architecture
- JWT authentication and role-based authorization
- API key creation, masking, revocation, hashing, and encrypted-at-rest credentials
- API Usage workspace for selecting authorized APIs and active keys
- Real registered-endpoint testing through the Express backend
- Response status, latency, size, timeout, and health analysis
- API status updates and request-result persistence
- Monitoring, incidents, analytics, logs, contracts, replay, team, and settings UI surfaces
- Security middleware, validation, rate limiting, centralized errors, and Swagger support

The frontend can run in mock demo mode. Real API Usage requests require the backend and PostgreSQL to be configured.

## Architecture

```text
React 
    |
    | HTTP/REST with JWT
    v
Express API
    |
    +-- Middleware: security, CORS, rate limiting, auth, validation
    +-- Controllers: HTTP request handling
    +-- Services: business logic
    v
PostgreSQL
```

For a real API Usage request:

```text
API Usage page
    -> POST /api/apis/:apiId/test
    -> authenticate user
    -> verify team, API, endpoint, environment, and active key
    -> validate registered target URL
    -> execute bounded request from Express
    -> analyze response health
    -> save request metadata
    -> update API status
    -> return normalized result to React
```

The browser never sends the target API credential directly to an arbitrary external service.

## Tech Stack

### Frontend

- React 18
- JavaScript and JSX
- Vite
- React Router
- Recharts
- Lucide React
- CSS with design tokens and responsive layouts

### Backend

- Node.js 18+
- Express.js
- PostgreSQL
- `pg` with parameterized SQL
- JWT authentication
- `bcryptjs` password hashing
- Helmet, CORS, and express-rate-limit
- Jest and Supertest
- Swagger/OpenAPI

## Repository Structure

```text
.
├── api-sentinel/              # React + Vite frontend
│   ├── src/
│   │   ├── components/        # Shared UI components
│   │   ├── data/mockData/     # Demo data for mock mode
│   │   ├── hooks/             # Application context and hooks
│   │   ├── layouts/            # Auth and dashboard layouts
│   │   ├── pages/              # Route-level screens
│   │   ├── routes/             # React Router configuration
│   │   ├── services/           # Frontend HTTP client
│   │   └── styles/              # Global styles and variables
│   └── package.json
├── backend/                   # Express + PostgreSQL backend
│   ├── src/
│   │   ├── config/             # Environment, database, Swagger
│   │   ├── controllers/        # Request handlers
│   │   ├── database/            # Migrations and seed scripts
│   │   ├── middleware/          # Auth, validation, security, errors
│   │   ├── routes/              # REST route modules
│   │   ├── services/            # Business logic
│   │   └── utils/               # JWT, passwords, keys, health helpers
│   ├── tests/
│   └── package.json
└── README.md
```

## Prerequisites

- Node.js 18 or newer
- PostgreSQL 14 or newer
- npm

## Local Setup

### 1. Create the database

Create a PostgreSQL database named `api_sentinel`.

```sql
CREATE DATABASE api_sentinel;
```

Alternatively, use the backend helper:

```powershell
cd backend
npm install
npm run db:create
```

### 2. Configure the backend

Create `backend/.env` from `backend/.env.example`:

```env
PORT=3000
NODE_ENV=development
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/api_sentinel
JWT_SECRET=replace-with-a-long-random-secret-min-32-chars
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:5173
DB_SSL=false
```

Run migrations and start the backend:

```powershell
cd backend
npm run migrate
npm run dev
```

Backend endpoints:

- `GET http://localhost:3000/health`
- `GET http://localhost:3000/health/ready`
- Swagger in development: `http://localhost:3000/api-docs`

### 3. Configure the frontend

Create `api-sentinel/.env`:

```env
VITE_API_URL=http://localhost:3000/api
```

Start the frontend:

```powershell
cd api-sentinel
npm install
npm run dev
```

Open `http://localhost:5173`.

If `VITE_API_URL` is not set, the frontend runs in mock demo mode and does not make real API requests.

## API Usage Workflow

1. Register or create an API with a public, approved target URL.
2. Register at least one endpoint, such as `GET /health`.
3. Create an API key for the same environment.
4. Open **API Usage** from the dashboard sidebar.
5. Select the API and an active authorized key.
6. Choose the registered endpoint and review the sample request.
7. Click **Test API**.
8. Inspect the actual status code, response body, latency, response size, key result, and health status.

Health states:

- `healthy`: successful response within the configured latency threshold
- `degraded`: redirect or response slower than the configured threshold
- `unhealthy`: client or server error response
- `timeout`: target did not respond within the request timeout
- `not_tested`: no test has been completed yet

## Security Design

- React never connects directly to PostgreSQL.
- Target URLs come from registered API records, not arbitrary request input.
- API ownership and endpoint ownership are checked by team ID.
- API keys must be active and match the selected API/environment.
- Passwords are hashed with `bcryptjs`.
- API key hashes are stored for verification; encrypted credentials are used only when a target request requires the secret.
- Full API secrets are not returned after creation or stored in request logs.
- Private, loopback, link-local, and reserved network targets are blocked to reduce SSRF risk.
- Outbound requests use a bounded timeout and response-size limit.
- Hop-by-hop and proxy-control headers are filtered.
- SQL queries use PostgreSQL parameters rather than string concatenation.
- Helmet, CORS, rate limiting, validation, and centralized error handling are enabled.
- Production configuration requires `DATABASE_URL` and `JWT_SECRET`.

## Backend API Modules

| Prefix | Purpose |
|---|---|
| `/api/auth` | Registration, login, and profile |
| `/api/apis` | API and endpoint management |
| `/api/apis/:id/test` | Real registered-endpoint testing and health analysis |
| `/api/monitoring` | Monitoring metrics and health data |
| `/api/incidents` | Incident management |
| `/api/analytics` | Reliability and usage analytics |
| `/api/logs` | Request logs |
| `/api/api-keys` | API key lifecycle |
| `/api/contracts` | Contract monitoring |
| `/api/replay` | Controlled request replay |
| `/api/team` | Team management |

## Database Model

Core tables include:

- `users`
- `teams`
- `team_members`
- `apis`
- `api_endpoints`
- `api_keys`
- `api_metrics`
- `api_health_checks`
- `incidents`
- `incident_events`
- `request_logs`
- `api_contracts`
- `request_replays`
- `anomalies`

Migrations are stored in `backend/src/database/migrations` and executed in filename order.

## Testing

Frontend production build:

```powershell
cd api-sentinel
npm run build
```

Backend tests:

```powershell
cd backend
npm test
```

Dependency security audit:

```powershell
cd backend
npm audit
```

## Resume-Ready Project Description

**API Sentinel | React, Node.js, Express, PostgreSQL**

Built a full-stack API reliability and developer platform that lets teams register APIs, manage environment-scoped credentials, execute real requests against approved endpoints, and analyze health from live status, latency, timeout, and response data. Implemented JWT authentication, role-based access control, parameterized PostgreSQL services, encrypted API credentials, SSRF protections, request rate limiting, centralized error handling, and a responsive React dashboard with API Usage, monitoring, incidents, logs, analytics, contracts, and replay workflows.

## Engineering Decisions

- PostgreSQL was selected for relational ownership, team membership, API, endpoint, key, metric, incident, and log relationships.
- Controller/service separation keeps HTTP concerns separate from business logic.
- Deterministic threshold-based health analysis is explainable and testable without unnecessary machine learning.
- Backend-mediated target requests prevent credential exposure and provide one place for authorization, SSRF protection, timeouts, and logging.
- Mock mode keeps the frontend demonstrable when PostgreSQL or external target APIs are unavailable.

## Future Improvements

- Add integration tests against a disposable PostgreSQL instance.
- Add persisted usage-history queries to the API Usage page.
- Add contract validation against configured response schemas.
- Add background monitoring scheduling separately from manual API Usage tests.
- Add production deployment configuration and observability dashboards.

## License

MIT
