const { Router } = require('express');
const logController = require('../controllers/log.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { requireViewer } = require('../middleware/role.middleware');

const router = Router();
router.use(authenticate, requireViewer);

router.get('/', logController.list);
router.get('/:id', logController.getById);

module.exports = router;
