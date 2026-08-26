const rateLimit = require('express-rate-limit');
const { env } = require('../config/env');

/**
 * General API rate limiter.
 * Architecture is modular — swap store (e.g. Redis) later without changing routes.
 */
const apiRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: env.isDevelopment ? 1000 : 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests. Please try again later.',
  },
  skip: () => env.nodeEnv === 'test',
});

/**
 * Stricter limiter for authentication endpoints (Phase 7).
 */
const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: env.isDevelopment ? 100 : 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again later.',
  },
  skip: () => env.nodeEnv === 'test',
});

const apiTestRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: env.isDevelopment ? 30 : 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many API test requests. Please try again shortly.' },
  skip: () => env.nodeEnv === 'test',
});

module.exports = {
  apiRateLimiter,
  authRateLimiter,
  apiTestRateLimiter,
};
