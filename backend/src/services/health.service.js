const { getDatabaseHealth } = require('../config/database');
const { env } = require('../config/env');

async function getApplicationHealth() {
  const database = await getDatabaseHealth();

  const overallStatus =
    database.status === 'connected' ? 'ok' : 'degraded';

  return {
    status: overallStatus,
    service: 'api-sentinel-backend',
    environment: env.nodeEnv,
    timestamp: new Date().toISOString(),
    database,
  };
}

function isReady(health) {
  return health.database.status === 'connected';
}

module.exports = {
  getApplicationHealth,
  isReady,
};
