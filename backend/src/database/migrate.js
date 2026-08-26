require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { createPool, query, closePool } = require('../config/database');

async function runMigrations() {
  createPool();

  await query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL UNIQUE,
      executed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  const migrationsDir = path.join(__dirname, 'migrations');
  const files = fs.readdirSync(migrationsDir).filter((f) => f.endsWith('.sql')).sort();

  for (const file of files) {
    const executed = await query(
      'SELECT 1 FROM schema_migrations WHERE name = $1',
      [file]
    );

    if (executed.rowCount > 0) {
      console.log(`[migrate] Skip ${file} (already executed)`);
      continue;
    }

    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
    console.log(`[migrate] Running ${file}...`);

    await query('BEGIN');
    try {
      await query(sql);
      await query('INSERT INTO schema_migrations (name) VALUES ($1)', [file]);
      await query('COMMIT');
      console.log(`[migrate] ✓ ${file}`);
    } catch (err) {
      await query('ROLLBACK');
      throw err;
    }
  }

  console.log('[migrate] All migrations complete.');
  await closePool();
}

runMigrations().catch((err) => {
  console.error('[migrate] Failed:', err.message);
  process.exit(1);
});
