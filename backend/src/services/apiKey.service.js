const { query } = require('../config/database');
const { generateApiKey, hashApiKey, maskApiKey } = require('../utils/apiKey');
const { encryptSecret } = require('../utils/secret');
const AppError = require('../utils/AppError');

async function listKeys(teamId) {
  const result = await query(
    `SELECT k.*, a.name AS api_name FROM api_keys k
     LEFT JOIN apis a ON a.id = k.api_id
     WHERE k.team_id = $1 ORDER BY k.created_at DESC`,
    [teamId]
  );

  return result.rows.map((k) => ({
    id: k.id,
    name: k.name,
    prefix: k.key_prefix,
    suffix: k.key_suffix,
    maskedKey: maskApiKey(k.key_prefix, k.key_suffix),
    environment: k.environment,
    status: k.status,
    apiId: k.api_id,
    apiName: k.api_name,
    createdAt: k.created_at,
    lastUsed: k.last_used_at,
  }));
}

async function createKey(teamId, { name, environment, apiId }) {
  const { rawKey, prefix, suffix } = generateApiKey(environment);
  const keyHash = hashApiKey(rawKey);

  const result = await query(
    `INSERT INTO api_keys (team_id, api_id, name, key_hash, encrypted_key, key_prefix, key_suffix, environment)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
    [teamId, apiId || null, name, keyHash, encryptSecret(rawKey), prefix, suffix, environment || 'production']
  );

  const key = result.rows[0];
  return {
    id: key.id,
    name: key.name,
    rawKey,
    maskedKey: maskApiKey(prefix, suffix),
    environment: key.environment,
    status: key.status,
    createdAt: key.created_at,
  };
}

async function revokeKey(teamId, keyId) {
  const result = await query(
    `UPDATE api_keys SET status = 'revoked', revoked_at = NOW()
     WHERE id = $1 AND team_id = $2 AND status = 'active' RETURNING id`,
    [keyId, teamId]
  );
  if (result.rowCount === 0) throw AppError.notFound('API key not found or already revoked');
}

module.exports = { listKeys, createKey, revokeKey };
