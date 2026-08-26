const { query } = require('../config/database');
const { calculateReliabilityScore, deriveApiStatus } = require('../utils/reliabilityScore');
const AppError = require('../utils/AppError');

async function getApiMetricsSummary(apiId) {
  const metrics = await query(
    `SELECT
       COALESCE(AVG(CASE WHEN request_count > 0 THEN (success_count::float / request_count) * 100 END), 100) AS uptime,
       COALESCE(AVG(CASE WHEN request_count > 0 THEN (error_count::float / request_count) * 100 END), 0) AS error_rate,
       COALESCE(AVG(average_latency), 0)::int AS latency,
       COALESCE(AVG(CASE WHEN request_count > 0 THEN (timeout_count::float / request_count) * 100 END), 0) AS timeout_rate,
       COALESCE(SUM(request_count), 0)::bigint AS request_count
     FROM api_metrics WHERE api_id = $1 AND timestamp > NOW() - INTERVAL '24 hours'`,
    [apiId]
  );
  return metrics.rows[0];
}

function formatApiRow(row, summary = {}) {
  const uptime = parseFloat(summary.uptime || 100);
  const errorRate = parseFloat(summary.error_rate || 0);
  const latency = parseInt(summary.latency || 0, 10);
  const timeoutRate = parseFloat(summary.timeout_rate || 0);
  const reliabilityScore = calculateReliabilityScore({
    uptime, errorRate, latency, timeoutRate,
    latencyThreshold: row.latency_threshold,
  });

  return {
    id: row.id,
    name: row.name,
    description: row.description,
    category: row.category,
    version: row.version,
    status: row.status || deriveApiStatus(reliabilityScore, errorRate),
    baseUrl: row.base_url,
    environment: row.environment,
    uptime: Math.round(uptime * 10) / 10,
    latency,
    errorRate: Math.round(errorRate * 10) / 10,
    timeoutRate: Math.round(timeoutRate * 10) / 10,
    reliabilityScore,
    requestCount: parseInt(summary.request_count || 0, 10),
    healthCheckUrl: row.health_check_url,
    checkFrequency: row.check_frequency,
    latencyThreshold: row.latency_threshold,
    errorThreshold: parseFloat(row.error_threshold),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function listApis(teamId, { search, status, page = 1, limit = 20 } = {}) {
  const offset = (page - 1) * limit;
  let where = 'WHERE a.team_id = $1';
  const params = [teamId];
  let idx = 2;

  if (search) {
    where += ` AND a.name ILIKE $${idx++}`;
    params.push(`%${search}%`);
  }
  if (status && status !== 'all') {
    where += ` AND a.status = $${idx++}`;
    params.push(status);
  }

  const countResult = await query(`SELECT COUNT(*) FROM apis a ${where}`, params);
  const result = await query(
    `SELECT a.* FROM apis a ${where} ORDER BY a.name LIMIT $${idx++} OFFSET $${idx}`,
    [...params, limit, offset]
  );

  const apis = await Promise.all(
    result.rows.map(async (row) => {
      const summary = await getApiMetricsSummary(row.id);
      return formatApiRow(row, summary);
    })
  );

  return {
    data: apis,
    pagination: {
      page, limit,
      totalItems: parseInt(countResult.rows[0].count, 10),
      totalPages: Math.ceil(parseInt(countResult.rows[0].count, 10) / limit),
    },
  };
}

async function getApiById(teamId, apiId) {
  const result = await query(
    'SELECT * FROM apis WHERE id = $1 AND team_id = $2',
    [apiId, teamId]
  );
  if (result.rowCount === 0) throw AppError.notFound('API not found');

  const endpoints = await query(
    'SELECT * FROM api_endpoints WHERE api_id = $1 ORDER BY path',
    [apiId]
  );

  const summary = await getApiMetricsSummary(apiId);
  const api = formatApiRow(result.rows[0], summary);
  api.endpoints = endpoints.rows.map((e) => ({
    id: e.id,
    method: e.method,
    path: e.path,
    requests: parseInt(e.request_count, 10),
    avgLatency: e.avg_latency,
  }));

  return api;
}

async function createApi(teamId, data) {
  const result = await query(
    `INSERT INTO apis (team_id, name, description, category, base_url, version, environment,
      health_check_url, check_frequency, latency_threshold, error_threshold)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
    [
      teamId, data.name, data.description, data.category || 'Core',
      data.baseUrl, data.version || 'v1', data.environment || 'production',
      data.healthCheckUrl || '/health', data.checkFrequency || '30s',
      data.latencyThreshold || 500, data.errorThreshold || 2,
    ]
  );
  return formatApiRow(result.rows[0], {});
}

async function updateApi(teamId, apiId, data) {
  const result = await query(
    `UPDATE apis SET
       name = COALESCE($3, name),
       description = COALESCE($4, description),
       category = COALESCE($5, category),
       base_url = COALESCE($6, base_url),
       version = COALESCE($7, version),
       environment = COALESCE($8, environment),
       status = COALESCE($9, status),
       updated_at = NOW()
     WHERE id = $1 AND team_id = $2 RETURNING *`,
    [apiId, teamId, data.name, data.description, data.category,
      data.baseUrl, data.version, data.environment, data.status]
  );
  if (result.rowCount === 0) throw AppError.notFound('API not found');
  const summary = await getApiMetricsSummary(apiId);
  return formatApiRow(result.rows[0], summary);
}

async function deleteApi(teamId, apiId) {
  const result = await query(
    'DELETE FROM apis WHERE id = $1 AND team_id = $2 RETURNING id',
    [apiId, teamId]
  );
  if (result.rowCount === 0) throw AppError.notFound('API not found');
}

async function addEndpoint(teamId, apiId, data) {
  await verifyApiOwnership(teamId, apiId);
  const result = await query(
    `INSERT INTO api_endpoints (api_id, method, path, description)
     VALUES ($1, $2, $3, $4) RETURNING *`,
    [apiId, data.method.toUpperCase(), data.path, data.description]
  );
  return result.rows[0];
}

async function verifyApiOwnership(teamId, apiId) {
  const result = await query(
    'SELECT id FROM apis WHERE id = $1 AND team_id = $2',
    [apiId, teamId]
  );
  if (result.rowCount === 0) throw AppError.notFound('API not found');
}

module.exports = {
  listApis, getApiById, createApi, updateApi, deleteApi, addEndpoint,
  getApiMetricsSummary, formatApiRow,
};
