const store = new Map();

const CLEANUP_INTERVAL = 60_000;
let lastCleanup = Date.now();

function cleanup(windowMs) {
  const now = Date.now();
  if (now - lastCleanup < CLEANUP_INTERVAL) return;
  lastCleanup = now;
  for (const [key, timestamps] of store) {
    const valid = timestamps.filter((t) => now - t < windowMs);
    if (valid.length === 0) {
      store.delete(key);
    } else {
      store.set(key, valid);
    }
  }
}

export function rateLimit(key, { maxRequests = 10, windowMs = 3600_000 } = {}) {
  cleanup(windowMs);

  const now = Date.now();
  const timestamps = store.get(key) || [];
  const valid = timestamps.filter((t) => now - t < windowMs);

  if (valid.length >= maxRequests) {
    return { allowed: false, remaining: 0, retryAfterMs: valid[0] + windowMs - now };
  }

  valid.push(now);
  store.set(key, valid);
  return { allowed: true, remaining: maxRequests - valid.length, retryAfterMs: 0 };
}
