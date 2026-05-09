import { describe, it, expect } from 'vitest';
import { APIError, AuthenticationError, RateLimitError, NotFoundError } from '../src/error';

describe('Error classes', () => {
  it('should create APIError', () => {
    const error = new APIError(400, { code: 'BadRequest', message: 'Invalid input', request_id: 'req-1' }, 'Bad request');
    expect(error.status).toBe(400);
    expect(error.code).toBe('BadRequest');
    expect(error.request_id).toBe('req-1');
    expect(error.message).toContain('Invalid input');
  });

  it('should generate AuthenticationError for 401', () => {
    const error = APIError.generate(401, { code: 'Unauthorized', message: 'Invalid token', request_id: 'req-2' }, 'Auth failed');
    expect(error).toBeInstanceOf(AuthenticationError);
    expect(error.status).toBe(401);
  });

  it('should generate RateLimitError for 429', () => {
    const error = APIError.generate(429, { code: 'TooManyRequests', message: 'Rate limited', request_id: 'req-3' }, 'Too many');
    expect(error).toBeInstanceOf(RateLimitError);
    expect(error.status).toBe(429);
  });

  it('should generate NotFoundError for 404', () => {
    const error = APIError.generate(404, { code: 'NotFound', message: 'Not found', request_id: 'req-4' }, 'Missing');
    expect(error).toBeInstanceOf(NotFoundError);
    expect(error.status).toBe(404);
  });

  it('should generate generic APIError for other status codes', () => {
    const error = APIError.generate(500, { code: 'InternalError', message: 'Server error', request_id: 'req-5' }, 'Error');
    expect(error).toBeInstanceOf(APIError);
    expect(error.status).toBe(500);
  });
});
