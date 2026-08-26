const { Router } = require('express');
const apiController = require('../controllers/api.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { requireViewer, requireDeveloper } = require('../middleware/role.middleware');
const { validateBody } = require('../middleware/validation.middleware');
const { apiTestRateLimiter } = require('../middleware/rateLimit.middleware');

const router = Router();

router.use(authenticate);

router.get('/', requireViewer, apiController.list);
router.get('/:id', requireViewer, apiController.getById);
router.post('/:id/test', requireViewer, apiTestRateLimiter, validateBody({
  endpointId: { required: true },
  method: { required: true, enum: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] },
}), apiController.test);
router.post('/', requireDeveloper, validateBody({
  name: { required: true, minLength: 2 },
  baseUrl: { required: true, type: 'url' },
  environment: { enum: ['production', 'staging', 'sandbox'] },
}), apiController.create);
router.put('/:id', requireDeveloper, apiController.update);
router.delete('/:id', requireDeveloper, apiController.remove);
router.post('/:id/endpoints', requireDeveloper, validateBody({
  method: { required: true },
  path: { required: true },
}), apiController.addEndpoint);

module.exports = router;
