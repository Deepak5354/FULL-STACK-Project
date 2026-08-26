# PostgreSQL Setup — API Sentinel

This guide covers installing and configuring PostgreSQL for local development on Windows.

## 1. Install PostgreSQL

1. Download from [https://www.postgresql.org/download/windows/](https://www.postgresql.org/download/windows/)
2. Run the installer (PostgreSQL 14+ recommended)
3. Set a password for the `postgres` superuser — remember this
4. Keep default port **5432**
5. Finish installation

Verify PostgreSQL is running:

```powershell
# Windows Services — look for "postgresql-x64-XX"
# Or from psql:
psql -U postgres -c "SELECT version();"
```

## 2. Configure Environment

```bash
cd backend
cp .env.example .env
```

Edit `.env`:

```env
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/api_sentinel
```

**Format:** `postgresql://USER:PASSWORD@HOST:PORT/DATABASE`

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | Full connection string | local default |
| `DB_POOL_MAX` | Max connections in pool | `20` |
| `DB_CONNECTION_TIMEOUT` | Connect timeout (ms) | `5000` |
| `DB_SSL` | Enable SSL (`true`/`false`) | `false` |

## 3. Create Database

```bash
npm run db:create
```

This connects to the default `postgres` database and creates `api_sentinel` if missing.

**Manual alternative (psql):**

```sql
CREATE DATABASE api_sentinel;
```

## 4. Test Connection

```bash
npm run db:test
```

Expected output:

```
[db:test] Connection successful
[db:test] Latency   : 12ms
[db:test] Version   : PostgreSQL 16.x
```

## 5. Health Endpoints

| Endpoint | Purpose | DB down behavior |
|----------|---------|------------------|
| `GET /health` | Liveness — app is running | Returns 200, status `degraded` |
| `GET /health/ready` | Readiness — ready for traffic | Returns **503** |

Example (DB connected):

```json
{
  "success": true,
  "message": "Service is healthy",
  "data": {
    "status": "ok",
    "database": {
      "status": "connected",
      "latencyMs": 8,
      "version": "PostgreSQL 16.2"
    }
  }
}
```

## 6. Connection Pool Architecture

```
Service Layer
     ↓
query() / withTransaction()
     ↓
pg Pool (max 20 connections)
     ↓
PostgreSQL
```

- **Never** concatenate SQL strings — always use `$1, $2` parameters
- **Never** import `getPool()` in route files — use services only
- Pool is created once at startup and closed on graceful shutdown

## 7. Troubleshooting

| Error | Fix |
|-------|-----|
| `ECONNREFUSED` | Start PostgreSQL service |
| `password authentication failed` | Fix password in `DATABASE_URL` |
| `database "api_sentinel" does not exist` | Run `npm run db:create` |
| SSL errors in production | Set `DB_SSL=true` |

## Next Step

After PostgreSQL is configured, proceed to **Phase 4 — Database Schema and Migrations**.
