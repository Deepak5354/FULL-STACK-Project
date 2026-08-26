ALTER TABLE apis DROP CONSTRAINT IF EXISTS apis_status_check;
ALTER TABLE apis ADD CONSTRAINT apis_status_check
  CHECK (status IN ('not_tested', 'healthy', 'degraded', 'unhealthy', 'timeout', 'down'));

ALTER TABLE request_logs ADD COLUMN IF NOT EXISTS health_status VARCHAR(50) NOT NULL DEFAULT 'not_tested';
ALTER TABLE request_logs DROP CONSTRAINT IF EXISTS request_logs_health_status_check;
ALTER TABLE request_logs ADD CONSTRAINT request_logs_health_status_check
  CHECK (health_status IN ('not_tested', 'healthy', 'degraded', 'unhealthy', 'timeout'));

CREATE INDEX IF NOT EXISTS idx_request_logs_health_status ON request_logs(health_status);