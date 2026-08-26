-- API Sentinel — Initial Schema (Phases 4-5)

-- USERS
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'DEVELOPER'
    CHECK (role IN ('OWNER', 'ADMIN', 'DEVELOPER', 'VIEWER')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- TEAMS
CREATE TABLE IF NOT EXISTS teams (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  owner_id INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_teams_owner_id ON teams(owner_id);

-- TEAM MEMBERS
CREATE TABLE IF NOT EXISTS team_members (
  id SERIAL PRIMARY KEY,
  team_id INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role VARCHAR(50) NOT NULL DEFAULT 'DEVELOPER'
    CHECK (role IN ('OWNER', 'ADMIN', 'DEVELOPER', 'VIEWER')),
  status VARCHAR(50) NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'pending', 'inactive')),
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (team_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_team_members_team_id ON team_members(team_id);
CREATE INDEX IF NOT EXISTS idx_team_members_user_id ON team_members(user_id);

-- APIS
CREATE TABLE IF NOT EXISTS apis (
  id SERIAL PRIMARY KEY,
  team_id INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(100) DEFAULT 'Core',
  base_url VARCHAR(500) NOT NULL,
  version VARCHAR(50) NOT NULL DEFAULT 'v1',
  environment VARCHAR(50) NOT NULL DEFAULT 'production'
    CHECK (environment IN ('production', 'staging', 'sandbox')),
  status VARCHAR(50) NOT NULL DEFAULT 'not_tested'
    CHECK (status IN ('not_tested', 'healthy', 'degraded', 'unhealthy', 'timeout', 'down')),
  health_check_url VARCHAR(500) DEFAULT '/health',
  check_frequency VARCHAR(50) DEFAULT '30s',
  latency_threshold INTEGER DEFAULT 500,
  error_threshold NUMERIC(5,2) DEFAULT 2.0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_apis_team_id ON apis(team_id);
CREATE INDEX IF NOT EXISTS idx_apis_status ON apis(status);

-- API ENDPOINTS
CREATE TABLE IF NOT EXISTS api_endpoints (
  id SERIAL PRIMARY KEY,
  api_id INTEGER NOT NULL REFERENCES apis(id) ON DELETE CASCADE,
  method VARCHAR(10) NOT NULL,
  path VARCHAR(500) NOT NULL,
  description TEXT,
  request_count BIGINT DEFAULT 0,
  avg_latency INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (api_id, method, path)
);

CREATE INDEX IF NOT EXISTS idx_api_endpoints_api_id ON api_endpoints(api_id);

-- API KEYS
CREATE TABLE IF NOT EXISTS api_keys (
  id SERIAL PRIMARY KEY,
  team_id INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  api_id INTEGER REFERENCES apis(id) ON DELETE SET NULL,
  name VARCHAR(255) NOT NULL,
  key_hash VARCHAR(255) NOT NULL,
  encrypted_key TEXT,
  key_prefix VARCHAR(20) NOT NULL,
  key_suffix VARCHAR(10) NOT NULL,
  environment VARCHAR(50) NOT NULL DEFAULT 'production'
    CHECK (environment IN ('production', 'staging', 'sandbox')),
  status VARCHAR(50) NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'revoked')),
  last_used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  revoked_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_api_keys_team_id ON api_keys(team_id);
CREATE INDEX IF NOT EXISTS idx_api_keys_key_hash ON api_keys(key_hash);

-- API METRICS
CREATE TABLE IF NOT EXISTS api_metrics (
  id SERIAL PRIMARY KEY,
  api_id INTEGER NOT NULL REFERENCES apis(id) ON DELETE CASCADE,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  request_count INTEGER NOT NULL DEFAULT 0,
  success_count INTEGER NOT NULL DEFAULT 0,
  error_count INTEGER NOT NULL DEFAULT 0,
  average_latency INTEGER NOT NULL DEFAULT 0,
  p95_latency INTEGER DEFAULT 0,
  p99_latency INTEGER DEFAULT 0,
  timeout_count INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_api_metrics_api_id ON api_metrics(api_id);
CREATE INDEX IF NOT EXISTS idx_api_metrics_timestamp ON api_metrics(timestamp);
CREATE INDEX IF NOT EXISTS idx_api_metrics_api_timestamp ON api_metrics(api_id, timestamp DESC);

-- API HEALTH CHECKS
CREATE TABLE IF NOT EXISTS api_health_checks (
  id SERIAL PRIMARY KEY,
  api_id INTEGER NOT NULL REFERENCES apis(id) ON DELETE CASCADE,
  status VARCHAR(50) NOT NULL CHECK (status IN ('healthy', 'degraded', 'down')),
  response_time INTEGER NOT NULL DEFAULT 0,
  http_status INTEGER,
  checked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  error_message TEXT
);

CREATE INDEX IF NOT EXISTS idx_api_health_checks_api_id ON api_health_checks(api_id);
CREATE INDEX IF NOT EXISTS idx_api_health_checks_checked_at ON api_health_checks(checked_at DESC);

-- INCIDENTS
CREATE TABLE IF NOT EXISTS incidents (
  id SERIAL PRIMARY KEY,
  api_id INTEGER NOT NULL REFERENCES apis(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  severity VARCHAR(50) NOT NULL DEFAULT 'MEDIUM'
    CHECK (severity IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
  status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE'
    CHECK (status IN ('ACTIVE', 'INVESTIGATING', 'RESOLVED')),
  error_rate_before NUMERIC(5,2),
  error_rate_after NUMERIC(5,2),
  affected_requests INTEGER DEFAULT 0,
  failed_requests INTEGER DEFAULT 0,
  affected_endpoints TEXT[],
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_incidents_api_id ON incidents(api_id);
CREATE INDEX IF NOT EXISTS idx_incidents_status ON incidents(status);
CREATE INDEX IF NOT EXISTS idx_incidents_severity ON incidents(severity);

-- INCIDENT EVENTS
CREATE TABLE IF NOT EXISTS incident_events (
  id SERIAL PRIMARY KEY,
  incident_id INTEGER NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
  event_type VARCHAR(100) NOT NULL DEFAULT 'info',
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_incident_events_incident_id ON incident_events(incident_id);

-- REQUEST LOGS
CREATE TABLE IF NOT EXISTS request_logs (
  id SERIAL PRIMARY KEY,
  api_id INTEGER NOT NULL REFERENCES apis(id) ON DELETE CASCADE,
  endpoint_id INTEGER REFERENCES api_endpoints(id) ON DELETE SET NULL,
  method VARCHAR(10) NOT NULL,
  path VARCHAR(500) NOT NULL,
  url VARCHAR(1000),
  status_code INTEGER NOT NULL,
  latency INTEGER NOT NULL DEFAULT 0,
  request_size INTEGER DEFAULT 0,
  response_size INTEGER DEFAULT 0,
  processing_time INTEGER DEFAULT 0,
  headers JSONB DEFAULT '{}',
  query_params JSONB DEFAULT '{}',
  request_body JSONB,
  response_headers JSONB DEFAULT '{}',
  response_body JSONB,
  health_status VARCHAR(50) NOT NULL DEFAULT 'not_tested'
    CHECK (health_status IN ('not_tested', 'healthy', 'degraded', 'unhealthy', 'timeout')),
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_request_logs_api_id ON request_logs(api_id);
CREATE INDEX IF NOT EXISTS idx_request_logs_timestamp ON request_logs(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_request_logs_status_code ON request_logs(status_code);
CREATE INDEX IF NOT EXISTS idx_request_logs_api_timestamp ON request_logs(api_id, timestamp DESC);

-- API CONTRACTS
CREATE TABLE IF NOT EXISTS api_contracts (
  id SERIAL PRIMARY KEY,
  api_id INTEGER NOT NULL REFERENCES apis(id) ON DELETE CASCADE,
  endpoint_id INTEGER REFERENCES api_endpoints(id) ON DELETE CASCADE,
  version VARCHAR(50) NOT NULL DEFAULT 'v1',
  expected_schema JSONB NOT NULL DEFAULT '[]',
  detected_schema JSONB NOT NULL DEFAULT '[]',
  status VARCHAR(50) NOT NULL DEFAULT 'COMPATIBLE'
    CHECK (status IN ('COMPATIBLE', 'CHANGED', 'BROKEN')),
  last_checked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_api_contracts_api_id ON api_contracts(api_id);

-- REQUEST REPLAYS
CREATE TABLE IF NOT EXISTS request_replays (
  id SERIAL PRIMARY KEY,
  request_log_id INTEGER NOT NULL REFERENCES request_logs(id) ON DELETE CASCADE,
  original_status INTEGER NOT NULL,
  original_latency INTEGER NOT NULL,
  replay_status INTEGER,
  replay_latency INTEGER,
  replay_response_body JSONB,
  replay_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_request_replays_log_id ON request_replays(request_log_id);

-- ANOMALIES (for monitoring)
CREATE TABLE IF NOT EXISTS anomalies (
  id SERIAL PRIMARY KEY,
  api_id INTEGER NOT NULL REFERENCES apis(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL CHECK (type IN ('latency', 'error_rate', 'timeout')),
  normal_value NUMERIC(10,2) NOT NULL,
  current_value NUMERIC(10,2) NOT NULL,
  increase_percent NUMERIC(10,2) NOT NULL,
  severity VARCHAR(50) NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  detected_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_anomalies_api_id ON anomalies(api_id);
