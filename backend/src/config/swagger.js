const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./swagger.json');

function setupSwagger(app) {
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument, {
    customSiteTitle: 'API Sentinel Docs',
  }));
}

module.exports = { setupSwagger };
