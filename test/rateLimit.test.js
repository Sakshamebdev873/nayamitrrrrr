import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { HttpError } from '../lib/httpError.js';
import { rateLimit } from '../middleware/rateLimit.js';

const fakeResponse = () => {
  const headers = {};
  return { headers, set: (name, value) => (headers[name] = value) };
};

describe('rateLimit', () => {
  it('lets requests through up to the limit, then answers 429 with Retry-After', () => {
    const limiter = rateLimit({ windowMs: 60_000, max: 2, message: 'Slow down' });
    const req = { ip: '203.0.113.1' };
    let passed = 0;

    limiter(req, fakeResponse(), () => passed++);
    limiter(req, fakeResponse(), () => passed++);
    assert.equal(passed, 2);

    const res = fakeResponse();
    assert.throws(
      () => limiter(req, res, () => passed++),
      (error) => error instanceof HttpError && error.status === 429 && error.message === 'Slow down',
    );
    assert.equal(passed, 2);
    assert.ok(Number(res.headers['Retry-After']) > 0);
  });

  it('counts each visitor separately', () => {
    const limiter = rateLimit({ windowMs: 60_000, max: 1, message: 'Slow down' });
    let passed = 0;
    limiter({ ip: '203.0.113.1' }, fakeResponse(), () => passed++);
    limiter({ ip: '203.0.113.2' }, fakeResponse(), () => passed++);
    assert.equal(passed, 2);
  });
});
