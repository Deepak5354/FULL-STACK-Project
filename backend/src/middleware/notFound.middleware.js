const AppError = require('../utils/AppError');

/**
 * 404 handler — must be registered after all routes.
 */
function notFoundHandler(req, _res, next) {
  next(AppError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}

module.exports = notFoundHandler;
