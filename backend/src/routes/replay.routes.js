const { Router } = require('express');
const replayController = require('../controllers/replay.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { requireDeveloper } = require('../middleware/role.middleware');

const router = Router();
router.use(authenticate, requireDeveloper);

router.get('/failed', replayController.getFailed);
router.post('/:logId', replayController.replay);

module.exports = router;
