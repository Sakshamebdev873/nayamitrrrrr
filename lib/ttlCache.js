/**
 * A tiny in-memory cache whose entries expire after `ttlMs`. When full, the
 * oldest entry is dropped. Per process only: fine for caching public data.
 */
export function createTtlCache({ ttlMs, maxEntries = 100, now = Date.now }) {
  const entries = new Map(); // key -> { value, expiresAt }, in insertion order

  return {
    get(key) {
      const entry = entries.get(key);
      if (!entry) return undefined;
      if (entry.expiresAt <= now()) {
        entries.delete(key);
        return undefined;
      }
      return entry.value;
    },
    set(key, value) {
      entries.delete(key);
      if (entries.size >= maxEntries) entries.delete(entries.keys().next().value);
      entries.set(key, { value, expiresAt: now() + ttlMs });
    },
    get size() {
      return entries.size;
    },
  };
}
