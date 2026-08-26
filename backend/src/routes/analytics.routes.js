const { Router } = require('express');
const analyticsController = require('../controllers/analytics.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { requireViewer } = require('../middleware/role.middleware');

const router = Router();
router.use(authenticate, requireViewer);

router.get('/', analyticsController.getAnalytics);

module.exports = router;
