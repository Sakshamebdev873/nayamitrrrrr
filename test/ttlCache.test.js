import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createTtlCache } from '../lib/ttlCache.js';

describe('createTtlCache', () => {
  it('returns a value until it expires', () => {
    let time = 0;
    const cache = createTtlCache({ ttlMs: 1000, now: () => time });
    cache.set('a', 1);
    time = 999;
    assert.equal(cache.get('a'), 1);
    time = 1000;
    assert.equal(cache.get('a'), undefined);
    assert.equal(cache.size, 0);
  });

  it('drops the oldest entry when full', () => {
    const cache = createTtlCache({ ttlMs: 1000, maxEntries: 2 });
    cache.set('a', 1);
    cache.set('b', 2);
    cache.set('c', 3);
    assert.equal(cache.get('a'), undefined);
    assert.equal(cache.get('b'), 2);
    assert.equal(cache.get('c'), 3);
  });
});
