const { env } = require('../config/env');
const AppError = require('../utils/AppError');

/**
 * Centralized error handler.
 * Must be the last middleware in the Express stack.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let errors = err.errors || null;

  // PostgreSQL unique violation
  if (err.code === '23505') {
    statusCode = 409;
    message = 'A record with this value already exists';
  }

  // PostgreSQL foreign key violation
  if (err.code === '23503') {
    statusCode = 400;
    message = 'Referenced record does not exist';
  }

  // JWT errors (Phase 8)
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expired';
  }

  // Log unexpected errors
  if (statusCode >= 500) {
    console.error('[error]', {
      method: req.method,
      path: req.originalUrl,
      message: err.message,
      stack: env.isDevelopment ? err.stack : undefined,
    });
  }

  // Sanitize production 500 responses
  if (statusCode >= 500 && env.isProduction) {
    message = 'Internal server error';
    errors = null;
  }

  const body = {
    success: false,
    message,
  };

  if (errors) {
    body.errors = errors;
  }

  if (env.isDevelopment && statusCode >= 500 && err.stack) {
    body.stack = err.stack;
  }

  res.status(statusCode).json(body);
}

module.exports = errorHandler;
