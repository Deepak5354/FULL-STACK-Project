const { createPool, testConnection, getSafeConnectionInfo, closePool } = require('./config/database');
const { env, validateEnv } = require('./config/env');

validateEnv();

async function verifyDatabaseOnStartup() {
  const info = getSafeConnectionInfo();

  try {
    createPool();
    await testConnection();
    console.log(`[database] Connected to ${info.host}:${info.port}/${info.database}`);
  } catch (err) {
    if (env.isProduction) {
      console.error('[database] Failed to connect in production:', err.message);
      process.exit(1);
    }
    console.warn('[database] Connection failed (dev mode — server still starting)');
    console.warn(`[database] ${err.message}`);
    console.warn('[database] Run: npm run db:test');
  }
}

module.exports = { verifyDatabaseOnStartup, closePool };
