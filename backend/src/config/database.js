const { Pool } = require('pg');
const { env } = require('./env');

/**
 * PostgreSQL connection pool — single shared instance for the application.
 * Services import query()/getPool(); routes must never access the pool directly.
 */
let pool = null;

function getPoolConfig() {
  const config = {
    connectionString: env.databaseUrl,
    max: env.dbPoolMax,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: env.dbConnectionTimeout,
  };

  if (env.dbSsl) {
    config.ssl = { rejectUnauthorized: env.isProduction };
  }

  return config;
}

function createPool() {
  if (pool) {
    return pool;
  }

  pool = new Pool(getPoolConfig());

  pool.on('connect', () => {
    if (env.isDevelopment) {
      console.log('[database] New client connected to pool');
    }
  });

  pool.on('error', (err) => {
    console.error('[database] Unexpected idle client error:', err.message);
  });

  return pool;
}

function getPool() {
  if (!pool) {
    return createPool();
  }
  return pool;
}

/**
 * Parameterized query helper — always use $1, $2 placeholders (never string concat).
 */
async function query(text, params = []) {
  return getPool().query(text, params);
}

/**
 * Run multiple queries in a single transaction.
 * callback receives a client with .query() bound to the transaction.
 */
async function withTransaction(callback) {
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function testConnection() {
  const result = await query('SELECT 1 AS ok');
  return result.rows[0].ok === 1;
}

/**
 * Returns database health metadata for monitoring endpoints.
 */
async function getDatabaseHealth() {
  const start = Date.now();

  try {
    const result = await query(
      'SELECT NOW() AS server_time, version() AS version'
    );
    const row = result.rows[0];

    return {
      status: 'connected',
      latencyMs: Date.now() - start,
      serverTime: row.server_time,
      version: row.version.split(' ').slice(0, 2).join(' '),
    };
  } catch (err) {
    return {
      status: 'disconnected',
      latencyMs: Date.now() - start,
      error: env.isProduction
        ? 'Database connection failed'
        : err.message,
    };
  }
}

/**
 * Mask password in connection string for safe logging.
 */
function getSafeConnectionInfo() {
  try {
    const url = new URL(env.databaseUrl);
    return {
      host: url.hostname,
      port: url.port || '5432',
      database: url.pathname.replace('/', '') || 'unknown',
      user: url.username || 'unknown',
    };
  } catch {
    return { host: 'unknown', port: 'unknown', database: 'unknown', user: 'unknown' };
  }
}

async function closePool() {
  if (pool) {
    await pool.end();
    pool = null;
    console.log('[database] Connection pool closed');
  }
}

module.exports = {
  createPool,
  getPool,
  query,
  withTransaction,
  testConnection,
  getDatabaseHealth,
  getSafeConnectionInfo,
  closePool,
};
