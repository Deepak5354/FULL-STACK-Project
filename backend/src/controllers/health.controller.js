const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');
const { getApplicationHealth, isReady } = require('../services/health.service');

/**
 * GET /health — Liveness check (app is running).
 * Includes database status but returns 200 even if DB is down.
 */
const getHealth = asyncHandler(async (_req, res) => {
  const health = await getApplicationHealth();

  sendSuccess(
    res,
    health,
    health.database.status === 'connected'
      ? 'Service is healthy'
      : 'Service running — database unavailable'
  );
});

/**
 * GET /health/ready — Readiness check (app + database ready for traffic).
 * Returns 503 if PostgreSQL is not reachable.
 */
const getReadiness = asyncHandler(async (_req, res) => {
  const health = await getApplicationHealth();

  if (!isReady(health)) {
    return res.status(503).json({
      success: false,
      message: 'Service not ready — database unavailable',
      data: health,
    });
  }

  sendSuccess(res, health, 'Service is ready');
});

module.exports = { getHealth, getReadiness };
