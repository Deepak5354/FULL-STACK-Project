require('dotenv').config();
const { createPool, query, withTransaction, closePool } = require('../config/database');
const { hashPassword } = require('../utils/password');
const { hashApiKey, generateApiKey } = require('../utils/apiKey');

async function seed() {
  createPool();
  console.log('[seed] Starting...');

  const existing = await query('SELECT id FROM users WHERE email = $1', ['demo@apisentinel.com']);
  if (existing.rowCount > 0) {
    console.log('[seed] Demo data already exists. Skipping.');
    await closePool();
    return;
  }

  const passwordHash = await hashPassword('password123');

  const { userId, teamId } = await withTransaction(async (client) => {
    const user = await client.query(
      `INSERT INTO users (name, email, password_hash, role) VALUES ($1,$2,$3,'OWNER') RETURNING id`,
      ['Alex Morgan', 'demo@apisentinel.com', passwordHash]
    );
    const uid = user.rows[0].id;

    const team = await client.query(
      `INSERT INTO teams (name, owner_id) VALUES ($1, $2) RETURNING id`,
      ['API Sentinel Team', uid]
    );
    const tid = team.rows[0].id;

    await client.query(
      `INSERT INTO team_members (team_id, user_id, role, status) VALUES ($1,$2,'OWNER','active')`,
      [tid, uid]
    );

    return { userId: uid, teamId: tid };
  });

  const apisData = [
    { name: 'Payment API', category: 'Finance', base_url: 'https://api.example.com/payments', version: 'v2', environment: 'sandbox', status: 'degraded' },
    { name: 'Users API', category: 'Core', base_url: 'https://api.example.com/users', version: 'v2', environment: 'production', status: 'healthy' },
    { name: 'Orders API', category: 'Commerce', base_url: 'https://api.example.com/orders', version: 'v3', environment: 'production', status: 'healthy' },
    { name: 'Search API', category: 'Discovery', base_url: 'https://api.example.com/search', version: 'v1', environment: 'production', status: 'healthy' },
    { name: 'Authentication API', category: 'Security', base_url: 'https://api.example.com/auth', version: 'v3', environment: 'staging', status: 'down' },
  ];

  const apiIds = [];
  for (const api of apisData) {
    const r = await query(
      `INSERT INTO apis (team_id, name, description, category, base_url, version, environment, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id`,
      [teamId, api.name, `${api.name} for monitoring`, api.category, api.base_url, api.version, api.environment, api.status]
    );
    apiIds.push({ id: r.rows[0].id, ...api });
  }

  for (const api of apiIds) {
    const endpoints = [
      { method: 'GET', path: '/health' },
      { method: 'POST', path: '/resource' },
      { method: 'GET', path: '/resource/:id' },
    ];
    for (const ep of endpoints) {
      await query(
        `INSERT INTO api_endpoints (api_id, method, path, request_count, avg_latency)
         VALUES ($1,$2,$3,$4,$5)`,
        [api.id, ep.method, ep.path, Math.floor(Math.random() * 100000), Math.floor(Math.random() * 500) + 50]
      );
    }

    for (let h = 0; h < 24; h++) {
      const requests = Math.floor(Math.random() * 5000) + 1000;
      const errors = Math.floor(requests * (api.status === 'down' ? 0.12 : api.status === 'degraded' ? 0.05 : 0.008));
      await query(
        `INSERT INTO api_metrics (api_id, timestamp, request_count, success_count, error_count,
          average_latency, p95_latency, p99_latency, timeout_count)
         VALUES ($1, NOW() - ($2 || ' hours')::interval, $3, $4, $5, $6, $7, $8, $9)`,
        [api.id, h, requests, requests - errors, errors,
          100 + Math.floor(Math.random() * 400), 300 + Math.floor(Math.random() * 600),
          500 + Math.floor(Math.random() * 900), Math.floor(errors * 0.3)]
      );
    }
  }

  const paymentApi = apiIds[0];
  const authApi = apiIds[4];

  await query(
    `INSERT INTO incidents (api_id, title, description, severity, status,
      error_rate_before, error_rate_after, affected_requests, failed_requests, affected_endpoints, started_at)
     VALUES ($1,'High Error Rate','Error rate spiked above threshold','HIGH','ACTIVE',0.7,8.7,1284,892,$2,NOW()-INTERVAL '18 minutes')`,
    [paymentApi.id, ['POST /resource', 'POST /refunds']]
  );

  const incident = await query('SELECT id FROM incidents WHERE api_id = $1 LIMIT 1', [paymentApi.id]);
  const incidentId = incident.rows[0].id;
  const events = [
    'Error rate started increasing',
    'Threshold exceeded',
    'Incident detected and alert sent',
    'On-call engineer acknowledged',
  ];
  for (const msg of events) {
    await query('INSERT INTO incident_events (incident_id, message) VALUES ($1,$2)', [incidentId, msg]);
  }

  await query(
    `INSERT INTO anomalies (api_id, type, normal_value, current_value, increase_percent, severity)
     VALUES ($1,'latency',105,950,804,'high')`,
    [paymentApi.id]
  );

  const logs = [
    { api_id: paymentApi.id, method: 'POST', path: '/payments', status: 500, latency: 842 },
    { api_id: apiIds[1].id, method: 'GET', path: '/users/u_789', status: 200, latency: 98 },
    { api_id: authApi.id, method: 'POST', path: '/token', status: 503, latency: 2100 },
  ];
  for (const log of logs) {
    await query(
      `INSERT INTO request_logs (api_id, method, path, url, status_code, latency, processing_time, response_size,
        request_body, response_body, timestamp)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,NOW()-INTERVAL '1 hour')`,
      [log.api_id, log.method, log.path, `https://api.example.com${log.path}`, log.status, log.latency,
        log.latency - 20, 256,
        JSON.stringify({ sample: true }), JSON.stringify({ error: log.status >= 500 ? 'Server Error' : 'OK' })]
    );
  }

  const usersEndpoint = await query(
    `SELECT e.id FROM api_endpoints e JOIN apis a ON a.id = e.api_id WHERE a.name = 'Users API' LIMIT 1`
  );
  if (usersEndpoint.rowCount > 0) {
    await query(
      `INSERT INTO api_contracts (api_id, endpoint_id, expected_schema, detected_schema, status)
       VALUES ($1,$2,$3,$4,'CHANGED')`,
      [apiIds[1].id, usersEndpoint.rows[0].id,
        JSON.stringify(['id', 'name', 'email']),
        JSON.stringify(['id', 'name', 'contactEmail'])]
    );
  }

  const { rawKey, prefix, suffix } = generateApiKey('production');
  await query(
    `INSERT INTO api_keys (team_id, api_id, name, key_hash, key_prefix, key_suffix, environment)
     VALUES ($1,$2,'Demo Production Key',$3,$4,$5,'production')`,
    [teamId, paymentApi.id, hashApiKey(rawKey), prefix, suffix]
  );

  await query(
    `INSERT INTO team_members (team_id, user_id, role, status)
     SELECT $1, u.id, 'DEVELOPER', 'active' FROM users u WHERE u.email = 'sarah@apisentinel.com'
     ON CONFLICT DO NOTHING`,
    [teamId]
  ).catch(() => {});

  console.log('[seed] ✓ Demo data created');
  console.log('[seed] Login: demo@apisentinel.com / password123');
  await closePool();
}

seed().catch((err) => {
  console.error('[seed] Failed:', err.message);
  process.exit(1);
});
