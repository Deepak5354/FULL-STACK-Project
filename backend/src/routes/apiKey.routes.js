const { Router } = require('express');
const apiKeyController = require('../controllers/apiKey.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { requireDeveloper } = require('../middleware/role.middleware');
const { validateBody } = require('../middleware/validation.middleware');

const router = Router();
router.use(authenticate);

router.get('/', apiKeyController.list);
router.post('/', requireDeveloper, validateBody({
  name: { required: true, minLength: 2 },
  environment: { enum: ['production', 'staging', 'sandbox'] },
}), apiKeyController.create);
router.delete('/:id', requireDeveloper, apiKeyController.revoke);

module.exports = router;
