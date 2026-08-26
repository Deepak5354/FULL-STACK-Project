const { Router } = require('express');
const authController = require('../controllers/auth.controller');
const { validateBody } = require('../middleware/validation.middleware');
const { authenticate } = require('../middleware/auth.middleware');
const { authRateLimiter } = require('../middleware/rateLimit.middleware');

const router = Router();

router.post('/register', authRateLimiter, validateBody({
  name: { required: true, minLength: 2 },
  email: { required: true, type: 'email' },
  password: { required: true, minLength: 8 },
}), authController.register);

router.post('/login', authRateLimiter, validateBody({
  email: { required: true, type: 'email' },
  password: { required: true, minLength: 6 },
}), authController.login);

router.get('/profile', authenticate, authController.getProfile);

module.exports = router;
