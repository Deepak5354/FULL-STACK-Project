require('dotenv').config();

const requiredInProduction = ['DATABASE_URL', 'JWT_SECRET'];

function getEnv(key, defaultValue = undefined) {
  const value = process.env[key];
  if (value === undefined || value === '') {
    return defaultValue;
  }
  return value;
}

function validateEnv() {
  const isProduction = getEnv('NODE_ENV', 'development') === 'production';
  const missing = [];

  if (isProduction) {
    for (const key of requiredInProduction) {
      if (!getEnv(key)) {
        missing.push(key);
      }
    }
  }

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}`
    );
  }
}

const env = {
  port: parseInt(getEnv('PORT', '3000'), 10),
  nodeEnv: getEnv('NODE_ENV', 'development'),
  databaseUrl: getEnv(
    'DATABASE_URL',
    'postgresql://postgres:password@localhost:5432/api_sentinel'
  ),
  dbPoolMax: parseInt(getEnv('DB_POOL_MAX', '20'), 10),
  dbConnectionTimeout: parseInt(getEnv('DB_CONNECTION_TIMEOUT', '5000'), 10),
  dbSsl: getEnv('DB_SSL', 'false') === 'true',
  jwtSecret: getEnv('JWT_SECRET', 'dev-only-change-in-production'),
  jwtExpiresIn: getEnv('JWT_EXPIRES_IN', '7d'),
  frontendUrl: getEnv('FRONTEND_URL', 'http://localhost:5173'),
  isProduction: getEnv('NODE_ENV', 'development') === 'production',
  isDevelopment: getEnv('NODE_ENV', 'development') === 'development',
  isTest: getEnv('NODE_ENV', 'development') === 'test',
};

module.exports = {
  env,
  getEnv,
  validateEnv,
};
