const { Router } = require('express');
const monitoringController = require('../controllers/monitoring.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { requireViewer } = require('../middleware/role.middleware');

const router = Router();
router.use(authenticate, requireViewer);

router.get('/', monitoringController.getSummary);
router.get('/metrics', monitoringController.getMetrics);

module.exports = router;
