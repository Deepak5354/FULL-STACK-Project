const { Router } = require('express');
const contractController = require('../controllers/contract.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { requireViewer } = require('../middleware/role.middleware');

const router = Router();
router.use(authenticate, requireViewer);

router.get('/', contractController.list);
router.post('/:id/check', contractController.check);

module.exports = router;
