const { createApp } = require('./app');
const { env, validateEnv } = require('./config/env');
const { verifyDatabaseOnStartup, closePool } = require('./config/startup');

validateEnv();

async function startServer() {
  await verifyDatabaseOnStartup();

  const app = createApp();

  const server = app.listen(env.port, () => {
    console.log('-------------------------------------------');
    console.log('  API Sentinel Backend');
    console.log(`  Environment : ${env.nodeEnv}`);
    console.log(`  Port        : ${env.port}`);
    console.log(`  Health      : http://localhost:${env.port}/health`);
    console.log(`  Readiness   : http://localhost:${env.port}/health/ready`);
    console.log(`  API Base    : http://localhost:${env.port}/api`);
    console.log('  Phase       : 3 — PostgreSQL Configuration');
    console.log('-------------------------------------------');
  });

  async function shutdown(signal) {
    console.log(`\n[server] Received ${signal}. Shutting down gracefully...`);

    server.close(async () => {
      console.log('[server] HTTP server closed.');
      try {
        await closePool();
      } catch (err) {
        console.error('[server] Error closing database pool:', err.message);
      }
      process.exit(0);
    });

    setTimeout(() => {
      console.error('[server] Forced shutdown after timeout.');
      process.exit(1);
    }, 10000);
  }

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  process.on('unhandledRejection', (reason) => {
    console.error('[server] Unhandled rejection:', reason);
  });

  process.on('uncaughtException', (err) => {
    console.error('[server] Uncaught exception:', err);
    process.exit(1);
  });

  return { app, server };
}

if (require.main === module) {
  startServer();
}

module.exports = { startServer };
