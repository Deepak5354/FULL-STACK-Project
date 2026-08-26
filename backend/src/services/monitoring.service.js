const { query } = require('../config/database');

async function getMonitoringSummary(teamId) {
  const statusCounts = await query(
    `SELECT status, COUNT(*)::int AS count FROM apis WHERE team_id = $1 GROUP BY status`,
    [teamId]
  );

  const counts = { healthy: 0, degraded: 0, down: 0 };
  statusCounts.rows.forEach((r) => { counts[r.status] = r.count; });

  const availability = await query(
    `SELECT
       COALESCE(AVG(CASE WHEN m.request_count > 0 THEN (m.success_count::float/m.request_count)*100 END), 99.9) AS avail
     FROM api_metrics m JOIN apis a ON a.id = m.api_id
     WHERE a.team_id = $1 AND m.timestamp > NOW() - INTERVAL '24 hours'`,
    [teamId]
  );

  const latency = await query(
    `SELECT
       PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY m.average_latency)::int AS p50,
       PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY m.average_latency)::int AS p95,
       PERCENTILE_CONT(0.99) WITHIN GROUP (ORDER BY m.average_latency)::int AS p99
     FROM api_metrics m JOIN apis a ON a.id = m.api_id
     WHERE a.team_id = $1 AND m.timestamp > NOW() - INTERVAL '24 hours'`,
    [teamId]
  );

  return {
    healthy: counts.healthy,
    degraded: counts.degraded,
    down: counts.down,
    availability24h: Math.round(parseFloat(availability.rows[0]?.avail || 99.9) * 10) / 10,
    latencyP50: latency.rows[0]?.p50 || 0,
    latencyP95: latency.rows[0]?.p95 || 0,
    latencyP99: latency.rows[0]?.p99 || 0,
  };
}

async function getAnomalies(teamId) {
  const result = await query(
    `SELECT an.*, a.name AS api_name FROM anomalies an
     JOIN apis a ON a.id = an.api_id
     WHERE a.team_id = $1 AND an.resolved_at IS NULL
     ORDER BY an.detected_at DESC LIMIT 20`,
    [teamId]
  );

  return result.rows.map((a) => ({
    id: a.id,
    apiId: a.api_id,
    apiName: a.api_name,
    type: a.type,
    normalValue: parseFloat(a.normal_value),
    currentValue: parseFloat(a.current_value),
    increase: parseFloat(a.increase_percent),
    severity: a.severity,
    detectedAt: a.detected_at,
  }));
}

async function getMetricsTimeSeries(teamId, range = '24h') {
  const intervals = { '1h': '1 hour', '6h': '6 hours', '24h': '24 hours', '7d': '7 days', '30d': '30 days' };
  const interval = intervals[range] || '24 hours';

  const result = await query(
    `SELECT
       date_trunc('hour', m.timestamp) AS bucket,
       SUM(m.request_count)::int AS requests,
       SUM(m.success_count)::int AS successful,
       SUM(m.error_count)::int AS failed,
       AVG(m.average_latency)::int AS latency,
       CASE WHEN SUM(m.request_count) > 0
         THEN ROUND((SUM(m.error_count)::float / SUM(m.request_count)) * 100, 2)
         ELSE 0 END AS error_rate
     FROM api_metrics m
     JOIN apis a ON a.id = m.api_id
     WHERE a.team_id = $1 AND m.timestamp > NOW() - $2::interval
     GROUP BY bucket ORDER BY bucket`,
    [teamId, interval]
  );

  return result.rows.map((r) => ({
    time: r.bucket,
    label: new Date(r.bucket).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    requests: r.requests,
    successful: r.successful,
    failed: r.failed,
    latency: r.latency,
    errorRate: parseFloat(r.error_rate),
  }));
}

async function detectAnomalies(teamId) {
  const apis = await query('SELECT id, name, latency_threshold, error_threshold FROM apis WHERE team_id = $1', [teamId]);

  for (const api of apis.rows) {
    const recent = await query(
      `SELECT AVG(average_latency)::int AS avg_latency,
              CASE WHEN SUM(request_count)>0 THEN (SUM(error_count)::float/SUM(request_count))*100 ELSE 0 END AS error_rate,
              CASE WHEN SUM(request_count)>0 THEN (SUM(timeout_count)::float/SUM(request_count))*100 ELSE 0 END AS timeout_rate
       FROM api_metrics WHERE api_id = $1 AND timestamp > NOW() - INTERVAL '1 hour'`,
      [api.id]
    );

    const baseline = await query(
      `SELECT AVG(average_latency)::int AS avg_latency,
              CASE WHEN SUM(request_count)>0 THEN (SUM(error_count)::float/SUM(request_count))*100 ELSE 0 END AS error_rate
       FROM api_metrics WHERE api_id = $1 AND timestamp BETWEEN NOW() - INTERVAL '7 days' AND NOW() - INTERVAL '1 day'`,
      [api.id]
    );

    const cur = recent.rows[0];
    const base = baseline.rows[0];
    if (!cur || !base) continue;

    const checks = [
      { type: 'latency', normal: base.avg_latency || 100, current: cur.avg_latency || 0 },
      { type: 'error_rate', normal: parseFloat(base.error_rate) || 0.5, current: parseFloat(cur.error_rate) || 0 },
      { type: 'timeout', normal: 0.3, current: parseFloat(cur.timeout_rate) || 0 },
    ];

    for (const check of checks) {
      if (check.normal <= 0) continue;
      const increase = ((check.current - check.normal) / check.normal) * 100;
      if (increase > 200) {
        const severity = increase > 700 ? 'critical' : increase > 400 ? 'high' : increase > 200 ? 'medium' : 'low';
        const existing = await query(
          `SELECT id FROM anomalies WHERE api_id = $1 AND type = $2 AND resolved_at IS NULL`,
          [api.id, check.type]
        );
        if (existing.rowCount === 0) {
          await query(
            `INSERT INTO anomalies (api_id, type, normal_value, current_value, increase_percent, severity)
             VALUES ($1, $2, $3, $4, $5, $6)`,
            [api.id, check.type, check.normal, check.current, Math.round(increase), severity]
          );
        }
      }
    }
  }
}

module.exports = {
  getMonitoringSummary, getAnomalies, getMetricsTimeSeries, detectAnomalies,
};
