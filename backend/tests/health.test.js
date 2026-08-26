jest.mock('../src/config/database', () => ({
  getDatabaseHealth: jest.fn(),
  createPool: jest.fn(),
  testConnection: jest.fn(),
  closePool: jest.fn(),
  query: jest.fn(),
  getPool: jest.fn(),
  getSafeConnectionInfo: jest.fn(() => ({
    host: 'localhost',
    port: '5432',
    database: 'api_sentinel',
    user: 'postgres',
  })),
}));

const request = require('supertest');
const { createApp } = require('../src/app');
const { getDatabaseHealth } = require('../src/config/database');

describe('Phase 2 — Express Architecture', () => {
  const app = createApp();

  beforeEach(() => {
    getDatabaseHealth.mockResolvedValue({
      status: 'connected',
      latencyMs: 5,
      serverTime: new Date().toISOString(),
      version: 'PostgreSQL 16.2',
    });
  });

  describe('GET /health', () => {
    it('returns 200 with standardized success response', async () => {
      const res = await request(app).get('/health');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toMatchObject({
        status: 'ok',
        service: 'api-sentinel-backend',
      });
      expect(res.body.data.database.status).toBe('connected');
    });

    it('returns degraded status when database is down', async () => {
      getDatabaseHealth.mockResolvedValue({
        status: 'disconnected',
        latencyMs: 10,
        error: 'Connection refused',
      });

      const res = await request(app).get('/health');

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('degraded');
      expect(res.body.data.database.status).toBe('disconnected');
    });
  });

  describe('GET /health/ready', () => {
    it('returns 200 when database is connected', async () => {
      const res = await request(app).get('/health/ready');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('returns 503 when database is disconnected', async () => {
      getDatabaseHealth.mockResolvedValue({
        status: 'disconnected',
        latencyMs: 10,
        error: 'Connection refused',
      });

      const res = await request(app).get('/health/ready');

      expect(res.status).toBe(503);
      expect(res.body.success).toBe(false);
    });
  });

  describe('404 handling', () => {
    it('returns 404 JSON for unknown routes', async () => {
      const res = await request(app).get('/does-not-exist');

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });

  describe('API route mounting', () => {
    it('GET /api/apis requires authentication', async () => {
      const res = await request(app).get('/api/apis');
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe('Security headers', () => {
    it('includes helmet security headers', async () => {
      const res = await request(app).get('/health');
      expect(res.headers['x-content-type-options']).toBe('nosniff');
    });
  });
});
