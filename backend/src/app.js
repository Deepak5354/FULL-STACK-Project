const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const { env } = require('./config/env');
const requestLogger = require('./middleware/requestLogger.middleware');
const { apiRateLimiter } = require('./middleware/rateLimit.middleware');
const notFoundHandler = require('./middleware/notFound.middleware');
const errorHandler = require('./middleware/error.middleware');
const healthRoutes = require('./routes/health.routes');
const apiRoutes = require('./routes/index');
const { setupSwagger } = require('./config/swagger');

/**
 * Creates and configures the Express application.
 *
 * Middleware order (important):
 * 1. Security headers (helmet)
 * 2. CORS
 * 3. Request logging
 * 4. Body parsing
 * 5. Rate limiting
 * 6. Routes
 * 7. 404 handler
 * 8. Error handler (must be last)
 */
function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  // --- Security ---
  app.use(helmet());

  app.use(
    cors({
      origin: env.isDevelopment
        ? [env.frontendUrl, 'http://localhost:5173']
        : env.frontendUrl,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'x-api-key'],
    })
  );

  // --- Logging ---
  app.use(requestLogger);

  // --- Body parsing ---
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));

  // --- Rate limiting (applied to /api only) ---
  app.use('/api', apiRateLimiter);

  // --- Routes ---
  app.use('/health', healthRoutes);
  if (env.isDevelopment) {
    setupSwagger(app);
  }
  app.use('/api', apiRoutes);

  // --- Error handling ---
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
