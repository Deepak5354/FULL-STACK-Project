/**
 * Tests PostgreSQL connectivity and prints server info.
 *
 * Usage: npm run db:test
 */
require('dotenv').config();
const {
  createPool,
  testConnection,
  getDatabaseHealth,
  getSafeConnectionInfo,
  closePool,
} = require('../../config/database');

async function run() {
  const info = getSafeConnectionInfo();

  console.log('-------------------------------------------');
  console.log('  API Sentinel — Database Connection Test');
  console.log('-------------------------------------------');
  console.log(`  Host     : ${info.host}:${info.port}`);
  console.log(`  Database : ${info.database}`);
  console.log(`  User     : ${info.user}`);
  console.log('-------------------------------------------\n');

  try {
    createPool();

    const connected = await testConnection();
    if (!connected) {
      throw new Error('SELECT 1 did not return expected result');
    }

    const health = await getDatabaseHealth();

    console.log('[db:test] Connection successful');
    console.log(`[db:test] Latency   : ${health.latencyMs}ms`);
    console.log(`[db:test] Version   : ${health.version}`);
    console.log(`[db:test] Server time: ${health.serverTime}`);
    console.log('\n[db:test] PostgreSQL is ready.');
  } catch (err) {
    console.error('[db:test] Connection failed:', err.message);
    console.error('\nTroubleshooting:');
    console.error('  1. Start PostgreSQL service');
    console.error('  2. Run: npm run db:create');
    console.error('  3. Verify DATABASE_URL in .env');
    process.exit(1);
  } finally {
    await closePool();
  }
}

run();
