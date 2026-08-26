const AppError = require('../src/utils/AppError');

describe('AppError', () => {
  it('creates error with status code', () => {
    const err = AppError.notFound('User not found');
    expect(err.statusCode).toBe(404);
    expect(err.message).toBe('User not found');
    expect(err.isOperational).toBe(true);
  });

  it('factory methods return correct status codes', () => {
    expect(AppError.badRequest('bad').statusCode).toBe(400);
    expect(AppError.unauthorized().statusCode).toBe(401);
    expect(AppError.forbidden().statusCode).toBe(403);
    expect(AppError.conflict().statusCode).toBe(409);
    expect(AppError.unprocessable('invalid').statusCode).toBe(422);
    expect(AppError.tooManyRequests().statusCode).toBe(429);
  });
});
