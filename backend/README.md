# API Sentinel — Backend

Node.js + Express.js + PostgreSQL backend for the API Sentinel platform.

## Phase 3 — PostgreSQL Configuration ✅

PostgreSQL connection pool, health checks, and setup scripts.

See **[docs/DATABASE_SETUP.md](docs/DATABASE_SETUP.md)** for full installation guide.

```bash
npm run db:create   # Create api_sentinel database
npm run db:test     # Verify connection
```

| Endpoint | Purpose |
|----------|---------|
| `GET /health` | Liveness (200 even if DB down) |
| `GET /health/ready` | Readiness (503 if DB down) |

Layered Express setup with security middleware, centralized routing, and error handling.

### Middleware Stack (order matters)

```
Request → helmet → cors → requestLogger → bodyParser → rateLimit → routes → 404 → errorHandler
```

### API Route Prefix

All feature routes are mounted under `/api`:

| Prefix | Module | Phase |
|--------|--------|-------|
| `/api/auth` | Authentication | 7 |
| `/api/apis` | API management | 10 |
| `/api/monitoring` | Monitoring | 13 |
| `/api/incidents` | Incidents | 18 |
| `/api/analytics` | Analytics | 20 |
| `/api/logs` | Request logs | 19 |
| `/api/api-keys` | API keys | 12 |
| `/api/contracts` | Contracts | 21 |
| `/api/replay` | Request replay | 22 |
| `/api/team` | Team management | 23 |

Health check remains at `/health` (not under `/api`).

### Response Format

Success:
```json
{ "success": true, "message": "...", "data": { } }
```

Error:
```json
{ "success": false, "message": "..." }
```

## Tech Stack

- **Runtime:** Node.js 18+
- **Framework:** Express.js
- **Database:** PostgreSQL (`pg`)
- **Auth:** bcrypt + JWT
- **Security:** helmet, cors, express-rate-limit
- **Testing:** Jest + Supertest

## Project Structure

```
backend/
├── src/
│   ├── config/          # Environment & database configuration
│   ├── controllers/     # HTTP request handlers (Phase 7+)
│   ├── routes/          # Express route definitions (Phase 7+)
│   ├── services/        # Business logic (Phase 7+)
│   ├── middleware/      # Auth, validation, errors (Phase 8+)
│   ├── database/        # Migrations & seeds (Phase 4+)
│   ├── utils/           # Shared utilities (Phase 7+)
│   ├── app.js           # Express app factory
│   └── server.js        # HTTP server entry point
├── tests/               # Jest test suites (Phase 27)
├── .env.example         # Environment variable template
└── package.json
```

## Prerequisites

- [Node.js](https://nodejs.org/) 18 or higher
- [PostgreSQL](https://www.postgresql.org/) 14+ (required from Phase 3)

## Installation

```bash
cd backend
npm install
```

## Environment Setup

```bash
cp .env.example .env
```

Edit `.env` with your local values. **Never commit `.env`.**

| Variable | Description | Default (dev) |
|----------|-------------|---------------|
| `PORT` | HTTP server port | `3000` |
| `NODE_ENV` | Environment | `development` |
| `DATABASE_URL` | PostgreSQL connection string | local default |
| `JWT_SECRET` | JWT signing secret | dev placeholder |
| `JWT_EXPIRES_IN` | Token expiry | `7d` |
| `FRONTEND_URL` | CORS allowed origin | `http://localhost:5173` |

## Running Locally

```bash
# Development (auto-restart)
npm run dev

# Production mode
npm start
```

Verify the server:

```bash
curl http://localhost:3000/health
```

Expected response:

```json
{
  "status": "ok",
  "service": "api-sentinel-backend",
  "phase": "initialization"
}
```

## Architecture (Target)

```
HTTP Request → Route → Middleware → Controller → Service → PostgreSQL
```

Business logic lives in **services**. Routes stay thin. Controllers translate HTTP ↔ services.

## Development Phases

| Phase | Topic |
|-------|-------|
| 1 | ✅ Project initialization |
| 2 | ✅ Express application architecture |
| 3 | ✅ PostgreSQL configuration |
| 4 | Database schema and migrations |
| 7–9 | Authentication & authorization |
| 10+ | Feature modules |

Say **MOVE TO NEXT PHASE** to continue.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start with nodemon |
| `npm start` | Start production server |
| `npm test` | Run Jest tests |
| `npm run db:create` | Create PostgreSQL database |
| `npm run db:test` | Test database connection |
| `npm run migrate` | Run migrations (Phase 4) |
| `npm run seed` | Seed database (Phase 6) |

## Security Notes

- Passwords are never stored in plaintext (Phase 7).
- API keys are stored as hashes (Phase 12).
- Parameterized SQL queries only — no string concatenation.
- `.env` is gitignored.

## License

MIT
