const { Router } = require('express');

const authRoutes = require('./auth.routes');
const apiRoutes = require('./api.routes');
const monitoringRoutes = require('./monitoring.routes');
const incidentRoutes = require('./incident.routes');
const analyticsRoutes = require('./analytics.routes');
const logRoutes = require('./log.routes');
const apiKeyRoutes = require('./apiKey.routes');
const contractRoutes = require('./contract.routes');
const replayRoutes = require('./replay.routes');
const teamRoutes = require('./team.routes');
const apiController = require('../controllers/api.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { requireViewer } = require('../middleware/role.middleware');

const router = Router();

router.get('/dashboard/overview', authenticate, requireViewer, apiController.getDashboard);

/**
 * All REST API routes are mounted under /api.
 * Feature implementations are added phase by phase.
 */
router.use('/auth', authRoutes);
router.use('/apis', apiRoutes);
router.use('/monitoring', monitoringRoutes);
router.use('/incidents', incidentRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/logs', logRoutes);
router.use('/api-keys', apiKeyRoutes);
router.use('/contracts', contractRoutes);
router.use('/replay', replayRoutes);
router.use('/team', teamRoutes);

module.exports = router;
