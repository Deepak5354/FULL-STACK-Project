const { Router } = require('express');
const incidentController = require('../controllers/incident.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { requireViewer, requireDeveloper } = require('../middleware/role.middleware');

const router = Router();
router.use(authenticate, requireViewer);

router.get('/', incidentController.list);
router.get('/:id', incidentController.getById);
router.patch('/:id/resolve', requireDeveloper, incidentController.resolve);

module.exports = router;
