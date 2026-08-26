const { query } = require('../config/database');

async function getDashboardMetrics(teamId) {
  const result = await query(
    `SELECT
       COUNT(DISTINCT a.id)::int AS total_apis,
       COALESCE(SUM(m.request_count), 0)::bigint AS total_requests,
       COALESCE(SUM(m.success_count), 0)::bigint AS successful_requests,
       COALESCE(SUM(m.error_count), 0)::bigint AS failed_requests,
       COALESCE(AVG(m.average_latency), 0)::int AS avg_latency,
       CASE WHEN SUM(m.request_count) > 0
         THEN ROUND((SUM(m.error_count)::float / SUM(m.request_count)) * 100, 1)
         ELSE 0 END AS error_rate,
       CASE WHEN SUM(m.request_count) > 0
         THEN ROUND((SUM(m.success_count)::float / SUM(m.request_count)) * 100, 1)
         ELSE 99.9 END AS uptime
     FROM apis a
     LEFT JOIN api_metrics m ON m.api_id = a.id AND m.timestamp > NOW() - INTERVAL '24 hours'
     WHERE a.team_id = $1`,
    [teamId]
  );
  return result.rows[0];
}

async function getAnalytics(teamId, range = '7d') {
  const intervals = { '24h': '24 hours', '7d': '7 days', '30d': '30 days' };
  const interval = intervals[range] || '7 days';

  const metrics = await getDashboardMetrics(teamId);

  const statusCodes = await query(
    `SELECT
       CASE
         WHEN rl.status_code < 300 THEN '2xx'
         WHEN rl.status_code < 400 THEN '3xx'
         WHEN rl.status_code < 500 THEN '4xx'
         ELSE '5xx'
       END AS category,
       rl.status_code AS code,
       COUNT(*)::int AS count
     FROM request_logs rl
     JOIN apis a ON a.id = rl.api_id
     WHERE a.team_id = $1 AND rl.timestamp > NOW() - $2::interval
     GROUP BY rl.status_code ORDER BY count DESC`,
    [teamId, interval]
  );

  const apiUsage = await query(
    `SELECT a.name, COALESCE(SUM(m.request_count), 0)::bigint AS requests
     FROM apis a
     LEFT JOIN api_metrics m ON m.api_id = a.id AND m.timestamp > NOW() - $2::interval
     WHERE a.team_id = $1 GROUP BY a.name ORDER BY requests DESC`,
    [teamId, interval]
  );

  const topEndpoints = await query(
    `SELECT rl.method || ' ' || rl.path AS endpoint,
            COUNT(*)::int AS requests,
            AVG(rl.latency)::int AS avg_latency
     FROM request_logs rl
     JOIN apis a ON a.id = rl.api_id
     WHERE a.team_id = $1 AND rl.timestamp > NOW() - $2::interval
     GROUP BY rl.method, rl.path ORDER BY requests DESC LIMIT 10`,
    [teamId, interval]
  );

  return {
    metrics,
    statusCodeDistribution: statusCodes.rows.map((r, i) => ({
      code: String(r.code),
      count: r.count,
      fill: ['#059669', '#10b981', '#d97706', '#f59e0b', '#dc2626'][i % 5],
    })),
    apiUsage: apiUsage.rows.map((r) => ({ name: r.name, requests: parseInt(r.requests, 10) })),
    topEndpoints: topEndpoints.rows.map((r) => ({
      endpoint: r.endpoint,
      requests: r.requests,
      avgLatency: r.avg_latency,
    })),
  };
}

module.exports = { getDashboardMetrics, getAnalytics };
