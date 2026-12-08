// Request-level checks for routes that need neither the database nor the AI
// service: they must reject bad input before calling out to anything.
import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import app from '../app.js';

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}/api/v1`;
});

after(() => server.close());

const post = (path, body) =>
  fetch(`${baseUrl}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

describe('API input validation', () => {
  it('GET /check without a login cookie is 401', async () => {
    const res = await fetch(`${baseUrl}/check`);
    assert.equal(res.status, 401);
  });

  it('POST /court rejects a missing or out-of-range location', async () => {
    assert.equal((await post('/court', {})).status, 400);
    assert.equal((await post('/court', { lat: 91, lng: 77 })).status, 400);
    assert.equal((await post('/court', { lat: 28.6, lng: 'abc' })).status, 400);
  });

  it('POST /court rejects a radius outside 1-25 km', async () => {
    const res = await post('/court', { lat: 28.6, lng: 77.2, radiusKm: 100 });
    assert.equal(res.status, 400);
    assert.match((await res.json()).msg, /radius/i);
  });

  it('POST /dispute needs a description, and not an endless one', async () => {
    assert.equal((await post('/dispute', { details: '   ' })).status, 400);
    assert.equal((await post('/dispute', { details: 'x'.repeat(4001) })).status, 400);
  });

  it('POST /submitSurvey needs every answer', async () => {
    assert.equal((await post('/submitSurvey', { responses: ['yes'] })).status, 400);
  });

  it('unknown routes are a JSON 404', async () => {
    const res = await fetch(`${baseUrl}/no-such-route`);
    assert.equal(res.status, 404);
    assert.equal((await res.json()).success, false);
  });
});
