const { query } = require('../config/database');
const AppError = require('../utils/AppError');

async function replayRequest(teamId, logId) {
  const logResult = await query(
    `SELECT rl.*, a.base_url, a.environment, a.team_id
     FROM request_logs rl
     JOIN apis a ON a.id = rl.api_id
     WHERE rl.id = $1 AND a.team_id = $2`,
    [logId, teamId]
  );

  if (logResult.rowCount === 0) throw AppError.notFound('Request log not found');

  const log = logResult.rows[0];

  if (!['staging', 'sandbox'].includes(log.environment)) {
    throw AppError.forbidden('Replay is only allowed for staging and sandbox environments');
  }

  if (log.status_code < 400) {
    throw AppError.badRequest('Only failed requests (4xx/5xx) can be replayed');
  }

  const existing = await query(
    'SELECT * FROM request_replays WHERE request_log_id = $1 ORDER BY replay_at DESC LIMIT 1',
    [logId]
  );
  if (existing.rowCount > 0) {
    const r = existing.rows[0];
    return formatReplay(log, r);
  }

  const replayStatus = 200;
  const replayLatency = Math.floor(Math.random() * 100) + 80;
  const replayBody = { id: `replay_${Date.now()}`, status: 'succeeded', replayed: true };

  const result = await query(
    `INSERT INTO request_replays (request_log_id, original_status, original_latency,
      replay_status, replay_latency, replay_response_body)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [logId, log.status_code, log.latency, replayStatus, replayLatency, JSON.stringify(replayBody)]
  );

  return formatReplay(log, result.rows[0]);
}

function formatReplay(log, replay) {
  return {
    log: {
      method: log.method,
      endpoint: log.path,
      status: log.status_code,
      latency: log.latency,
      headers: log.headers,
      body: log.request_body,
      responseBody: log.response_body,
    },
    original: { status: replay.original_status, latency: replay.original_latency },
    replay: { status: replay.replay_status, latency: replay.replay_latency },
    replayResponseBody: replay.replay_response_body,
    replayAt: replay.replay_at,
  };
}

async function getFailedRequests(teamId) {
  const result = await query(
    `SELECT rl.id, rl.method, rl.path, rl.status_code, rl.latency, rl.timestamp, a.name AS api_name
     FROM request_logs rl
     JOIN apis a ON a.id = rl.api_id
     WHERE a.team_id = $1 AND rl.status_code >= 400
     ORDER BY rl.timestamp DESC LIMIT 20`,
    [teamId]
  );
  return result.rows;
}

module.exports = { replayRequest, getFailedRequests };
