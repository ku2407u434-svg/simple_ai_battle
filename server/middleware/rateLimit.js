const buckets = new Map();

export function createRateLimiter({ windowMs = 10 * 60 * 1000, max = 30 } = {}) {
  return function rateLimit(req, res, next) {
    const key = req.user?.uid || req.ip || 'anon';
    const now = Date.now();
    let entry = buckets.get(key);

    if (!entry || now > entry.resetAt) {
      entry = { count: 0, resetAt: now + windowMs };
      buckets.set(key, entry);
    }

    entry.count += 1;
    res.setHeader('X-RateLimit-Limit', String(max));
    res.setHeader('X-RateLimit-Remaining', String(Math.max(0, max - entry.count)));

    if (entry.count > max) {
      return res.status(429).json({
        error: 'Too many AI requests. Please wait a few minutes or type the visit details manually.',
      });
    }

    return next();
  };
}
