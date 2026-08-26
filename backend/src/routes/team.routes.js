const { Router } = require('express');
const teamController = require('../controllers/team.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { requireAdmin } = require('../middleware/role.middleware');
const { validateBody } = require('../middleware/validation.middleware');

const router = Router();
router.use(authenticate);

router.get('/', teamController.list);
router.post('/invite', requireAdmin, validateBody({
  name: { required: true, minLength: 2 },
  email: { required: true, type: 'email' },
  role: { enum: ['admin', 'developer', 'viewer', 'owner'] },
}), teamController.invite);

module.exports = router;
