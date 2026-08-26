const { query } = require('../config/database');

async function listContracts(teamId) {
  const result = await query(
    `SELECT c.*, a.name AS api_name, a.version AS api_version,
            e.method, e.path AS endpoint_path
     FROM api_contracts c
     JOIN apis a ON a.id = c.api_id
     LEFT JOIN api_endpoints e ON e.id = c.endpoint_id
     WHERE a.team_id = $1 ORDER BY c.last_checked_at DESC`,
    [teamId]
  );

  const grouped = {};
  for (const row of result.rows) {
    if (!grouped[row.api_id]) {
      grouped[row.api_id] = {
        id: row.id,
        apiId: row.api_id,
        apiName: row.api_name,
        version: row.api_version,
        status: 'valid',
        lastChecked: row.last_checked_at,
        endpoints: [],
      };
    }
    const expected = row.expected_schema || [];
    const detected = row.detected_schema || [];
    const changeDetected = row.status === 'CHANGED' || row.status === 'BROKEN';
    if (changeDetected) grouped[row.api_id].status = 'warning';

    grouped[row.api_id].endpoints.push({
      path: row.endpoint_path ? `${row.method} ${row.endpoint_path}` : 'Unknown',
      status: changeDetected ? 'warning' : 'valid',
      expected,
      detected,
      changeDetected,
    });
  }

  return Object.values(grouped);
}

async function checkContract(contractId) {
  const result = await query('SELECT * FROM api_contracts WHERE id = $1', [contractId]);
  if (result.rowCount === 0) return null;

  const contract = result.rows[0];
  const expected = contract.expected_schema || [];
  const detected = contract.detected_schema || [];

  const missing = expected.filter((f) => !detected.includes(f));
  const extra = detected.filter((f) => !expected.includes(f));
  const status = missing.length || extra.length ? 'CHANGED' : 'COMPATIBLE';

  await query(
    `UPDATE api_contracts SET status = $1, last_checked_at = NOW() WHERE id = $2`,
    [status, contractId]
  );

  return { status, missing, extra, changeDetected: status === 'CHANGED' };
}

module.exports = { listContracts, checkContract };
