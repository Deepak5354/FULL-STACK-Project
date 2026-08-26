/**
 * Creates the api_sentinel database if it does not exist.
 * Connects to the default "postgres" database to run CREATE DATABASE.
 *
 * Usage: npm run db:create
 */
require('dotenv').config();
const { Client } = require('pg');
const { env } = require('../config/env');

async function createDatabase() {
  const dbUrl = new URL(env.databaseUrl);
  const targetDb = dbUrl.pathname.replace(/^\//, '');

  if (!targetDb) {
    console.error('[db:create] DATABASE_URL must include a database name');
    process.exit(1);
  }

  dbUrl.pathname = '/postgres';

  const client = new Client({
    connectionString: dbUrl.toString(),
    connectionTimeoutMillis: 10000,
  });

  try {
    await client.connect();
    console.log('[db:create] Connected to PostgreSQL server');

    const exists = await client.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [targetDb]
    );

    if (exists.rowCount > 0) {
      console.log(`[db:create] Database "${targetDb}" already exists`);
    } else {
      await client.query(`CREATE DATABASE "${targetDb}"`);
      console.log(`[db:create] Created database "${targetDb}"`);
    }

    console.log('[db:create] Done. Next: npm run migrate (Phase 4)');
  } catch (err) {
    console.error('[db:create] Failed:', err.message);
    console.error('\nTroubleshooting:');
    console.error('  1. Is PostgreSQL installed and running?');
    console.error('  2. Check DATABASE_URL in your .env file');
    console.error('  3. Verify username/password are correct');
    process.exit(1);
  } finally {
    await client.end();
  }
}

createDatabase();
