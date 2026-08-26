const { query } = require('../config/database');
const AppError = require('../utils/AppError');

async function listLogs(teamId, filters = {}) {
  const { apiId, status, method, search, page = 1, limit = 50 } = filters;
  const offset = (page - 1) * limit;
  let where = 'WHERE a.team_id = $1';
  const params = [teamId];
  let idx = 2;

  if (apiId && apiId !== 'all') { where += ` AND rl.api_id = $${idx++}`; params.push(apiId); }
  if (status && status !== 'all') { where += ` AND rl.status_code::text LIKE $${idx++}`; params.push(`${status}%`); }
  if (method && method !== 'all') { where += ` AND rl.method = $${idx++}`; params.push(method); }
  if (search) { where += ` AND rl.path ILIKE $${idx++}`; params.push(`%${search}%`); }

  const result = await query(
    `SELECT rl.*, a.name AS api_name FROM request_logs rl
     JOIN apis a ON a.id = rl.api_id ${where}
     ORDER BY rl.timestamp DESC LIMIT $${idx++} OFFSET $${idx}`,
    [...params, limit, offset]
  );

  return result.rows.map(formatLog);
}

async function getLogById(teamId, logId) {
  const result = await query(
    `SELECT rl.*, a.name AS api_name FROM request_logs rl
     JOIN apis a ON a.id = rl.api_id
     WHERE rl.id = $1 AND a.team_id = $2`,
    [logId, teamId]
  );
  if (result.rowCount === 0) throw AppError.notFound('Log not found');
  return formatLog(result.rows[0], true);
}

function formatLog(row, detailed = false) {
  const log = {
    id: row.id,
    apiId: row.api_id,
    apiName: row.api_name,
    method: row.method,
    endpoint: row.path,
    status: row.status_code,
    latency: row.latency,
    timestamp: row.timestamp,
    url: row.url,
  };
  if (detailed) {
    Object.assign(log, {
      headers: row.headers || {},
      query: row.query_params || {},
      body: row.request_body,
      responseHeaders: row.response_headers || {},
      responseBody: row.response_body,
      processingTime: row.processing_time,
      responseSize: row.response_size,
    });
  }
  return log;
}

module.exports = { listLogs, getLogById };
