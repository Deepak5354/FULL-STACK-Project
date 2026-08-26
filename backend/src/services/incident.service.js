const { query, withTransaction } = require('../config/database');
const AppError = require('../utils/AppError');

async function listIncidents(teamId, { status, severity, page = 1, limit = 20 } = {}) {
  const offset = (page - 1) * limit;
  let where = 'WHERE a.team_id = $1';
  const params = [teamId];
  let idx = 2;

  if (status && status !== 'all') {
    where += ` AND i.status = $${idx++}`;
    params.push(status.toUpperCase());
  }
  if (severity && severity !== 'all') {
    where += ` AND i.severity = $${idx++}`;
    params.push(severity.toUpperCase());
  }

  const result = await query(
    `SELECT i.*, a.name AS api_name FROM incidents i
     JOIN apis a ON a.id = i.api_id ${where}
     ORDER BY i.started_at DESC LIMIT $${idx++} OFFSET $${idx}`,
    [...params, limit, offset]
  );

  return result.rows.map(formatIncident);
}

async function getIncidentById(teamId, incidentId) {
  const result = await query(
    `SELECT i.*, a.name AS api_name FROM incidents i
     JOIN apis a ON a.id = i.api_id
     WHERE i.id = $1 AND a.team_id = $2`,
    [incidentId, teamId]
  );
  if (result.rowCount === 0) throw AppError.notFound('Incident not found');

  const events = await query(
    'SELECT * FROM incident_events WHERE incident_id = $1 ORDER BY created_at',
    [incidentId]
  );

  const incident = formatIncident(result.rows[0]);
  incident.timeline = events.rows.map((e) => ({
    time: new Date(e.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    event: e.message,
  }));
  incident.causes = [
    'Database connection pool exhaustion',
    'Recent deployment may have introduced regression',
    'Increased traffic from promotional campaign',
  ];

  return incident;
}

function formatIncident(row) {
  const started = new Date(row.started_at);
  const ended = row.resolved_at ? new Date(row.resolved_at) : new Date();
  const durationMs = ended - started;
  const minutes = Math.floor(durationMs / 60000);

  return {
    id: row.id,
    apiId: row.api_id,
    apiName: row.api_name,
    title: row.title,
    severity: row.severity.toLowerCase(),
    status: row.status.toLowerCase(),
    startedAt: row.started_at,
    resolvedAt: row.resolved_at,
    duration: `${minutes} minutes`,
    errorRateBefore: parseFloat(row.error_rate_before || 0),
    errorRateAfter: parseFloat(row.error_rate_after || 0),
    affectedRequests: row.affected_requests,
    failedRequests: row.failed_requests,
    affectedEndpoints: row.affected_endpoints || [],
    description: row.description,
  };
}

async function createIncident(apiId, data) {
  const active = await query(
    `SELECT id FROM incidents WHERE api_id = $1 AND status IN ('ACTIVE', 'INVESTIGATING') AND title = $2`,
    [apiId, data.title]
  );
  if (active.rowCount > 0) return active.rows[0];

  return withTransaction(async (client) => {
    const result = await client.query(
      `INSERT INTO incidents (api_id, title, description, severity, status,
        error_rate_before, error_rate_after, affected_requests, failed_requests, affected_endpoints)
       VALUES ($1,$2,$3,$4,'ACTIVE',$5,$6,$7,$8,$9) RETURNING *`,
      [apiId, data.title, data.description, data.severity || 'HIGH',
        data.errorRateBefore, data.errorRateAfter, data.affectedRequests || 0,
        data.failedRequests || 0, data.affectedEndpoints || []]
    );
    const incident = result.rows[0];
    await client.query(
      `INSERT INTO incident_events (incident_id, event_type, message) VALUES ($1, 'detected', $2)`,
      [incident.id, 'Incident detected and alert sent']
    );
    return incident;
  });
}

async function resolveIncident(incidentId) {
  await query(
    `UPDATE incidents SET status = 'RESOLVED', resolved_at = NOW() WHERE id = $1 AND status != 'RESOLVED'`,
    [incidentId]
  );
  await query(
    `INSERT INTO incident_events (incident_id, event_type, message) VALUES ($1, 'resolved', $2)`,
    [incidentId, 'Error rate normalized — incident resolved']
  );
}

module.exports = { listIncidents, getIncidentById, createIncident, resolveIncident };
