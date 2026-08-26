/**
 * @jest-environment node
 */
const { getSafeConnectionInfo } = require('../src/config/database');

describe('Phase 3 — Database Configuration', () => {
  describe('getSafeConnectionInfo', () => {
    it('parses connection URL without exposing password', () => {
      const original = process.env.DATABASE_URL;
      process.env.DATABASE_URL =
        'postgresql://myuser:secretpass@db.example.com:5433/mydb';

      jest.resetModules();
      const db = require('../src/config/database');
      const info = db.getSafeConnectionInfo();

      expect(info.host).toBe('db.example.com');
      expect(info.port).toBe('5433');
      expect(info.database).toBe('mydb');
      expect(info.user).toBe('myuser');
      expect(JSON.stringify(info)).not.toContain('secretpass');

      process.env.DATABASE_URL = original;
    });
  });

  describe('query helper contract', () => {
    it('exports required database functions', () => {
      expect(typeof getSafeConnectionInfo).toBe('function');
      expect(typeof require('../src/config/database').query).toBe('function');
      expect(typeof require('../src/config/database').withTransaction).toBe('function');
      expect(typeof require('../src/config/database').getDatabaseHealth).toBe('function');
    });
  });
});
