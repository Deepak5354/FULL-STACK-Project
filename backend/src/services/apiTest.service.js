const { query } = require('../config/database');
const { assertSafeTarget } = require('../utils/targetUrl');
const AppError = require('../utils/AppError');
const { decryptSecret } = require('../utils/secret');

const MAX_TIMEOUT = 10000;
const MAX_RESPONSE_BYTES = 1024 * 1024;

function healthFor(statusCode, latency, threshold) {
  if (!statusCode) return 'timeout';
  if (statusCode >= 500 || statusCode >= 400) return 'unhealthy';
  if (statusCode >= 300 || latency > threshold) return 'degraded';
  return 'healthy';
}

function latencyLabel(latency, threshold) {
  if (latency <= Math.min(200, threshold)) return 'excellent';
  if (latency <= threshold) return 'good';
  if (latency <= threshold * 2) return 'slow';
  return 'critical';
}

async function testApi(teamId, apiId, { endpointId, method, apiKeyId, headers = {}, body, timeout = 5000 }) {
  const result = await query(
    `SELECT a.*, e.id AS endpoint_id, e.method AS endpoint_method, e.path AS endpoint_path
     FROM apis a JOIN api_endpoints e ON e.api_id = a.id
     WHERE a.id = $1 AND a.team_id = $2 AND e.id = $3`,
    [apiId, teamId, endpointId]
  );
  if (result.rowCount === 0) throw AppError.notFound('Registered API or endpoint not found');

  const api = result.rows[0];
  const keyResult = await query(
    `SELECT id, encrypted_key, environment FROM api_keys
    WHERE id = $1 AND team_id = $2 AND status = 'active' AND encrypted_key IS NOT NULL
       AND (api_id = $3 OR api_id IS NULL) AND environment = $4`,
    [apiKeyId, teamId, apiId, api.environment]
  );
  if (keyResult.rowCount === 0) throw AppError.unauthorized('Active API key is not authorized for this API');
  if (method !== api.endpoint_method) throw AppError.unprocessable('Method does not match the registered endpoint');
  const base = new URL(api.base_url);
  base.pathname = `${base.pathname.replace(/\/$/, '')}/${api.endpoint_path.replace(/^\//, '')}`;
  base.search = '';
  const target = await assertSafeTarget(base.toString());
  const requestTimeout = Math.min(Math.max(Number(timeout) || 5000, 100), MAX_TIMEOUT);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), requestTimeout);
  const started = Date.now();
  let response;
  let responseBody = '';
  let timedOut = false;
  let networkError = null;

  try {
    const blockedHeaders = new Set(['host', 'content-length', 'connection', 'transfer-encoding', 'forwarded', 'x-forwarded-for']);
    const requestHeaders = Object.fromEntries(
      Object.entries(headers || {}).filter(([name]) => !blockedHeaders.has(name.toLowerCase()))
    );
    requestHeaders.Accept = requestHeaders.Accept || 'application/json';
    requestHeaders['x-api-key'] = decryptSecret(keyResult.rows[0].encrypted_key);
    response = await fetch(target, {
      method,
      headers: requestHeaders,
      body: ['GET', 'DELETE'].includes(method) ? undefined : body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
      redirect: 'error',
    });
    const contentLength = Number(response.headers.get('content-length') || 0);
    if (contentLength > MAX_RESPONSE_BYTES) throw AppError.unprocessable('Target response is too large');
    responseBody = await response.text();
    if (Buffer.byteLength(responseBody) > MAX_RESPONSE_BYTES) throw AppError.unprocessable('Target response is too large');
  } catch (error) {
    timedOut = error.name === 'AbortError';
    if (!timedOut && error.status) throw error;
    if (!timedOut) networkError = 'Target API could not be reached';
  } finally {
    clearTimeout(timer);
  }

  const latency = Date.now() - started;
  const statusCode = response ? response.status : null;
  const healthStatus = timedOut ? 'timeout' : healthFor(statusCode, latency, api.latency_threshold);
  const responseHeaders = response ? Object.fromEntries(response.headers.entries()) : {};
  const parsedBody = (() => { try { return responseBody ? JSON.parse(responseBody) : null; } catch { return responseBody || null; } })();

  await query('UPDATE api_keys SET last_used_at = NOW() WHERE id = $1', [apiKeyId]);
  await query(
    `INSERT INTO request_logs
      (api_id, endpoint_id, method, path, url, status_code, latency, request_size, response_size,
       headers, request_body, response_headers, response_body, health_status)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)`,
    [apiId, endpointId, method, api.endpoint_path, target.toString(), statusCode || 0, latency,
      body ? Buffer.byteLength(JSON.stringify(body)) : 0, Buffer.byteLength(responseBody),
      {}, body || null, responseHeaders, parsedBody, healthStatus]
  );
  await query('UPDATE apis SET status = $2, updated_at = NOW() WHERE id = $1 AND team_id = $3', [apiId, healthStatus, teamId]);

  return {
    status: healthStatus,
    statusCode,
    latency,
    responseSize: Buffer.byteLength(responseBody),
    headers: responseHeaders,
    body: parsedBody,
    error: networkError,
    timestamp: new Date().toISOString(),
    healthDetails: {
      httpStatus: statusCode >= 200 && statusCode < 300 ? 'pass' : 'fail',
      latency: latencyLabel(latency, api.latency_threshold),
      timeout: timedOut ? 'fail' : 'pass',
      response: response ? 'valid' : 'unavailable',
    },
  };
}

module.exports = { testApi, healthFor, latencyLabel };