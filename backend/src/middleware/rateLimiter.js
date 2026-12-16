const rateLimitMap = new Map();

function cleanup() {
  const now = Date.now();
  for (const [key, { timestamp }] of rateLimitMap.entries()) {
    if (now - timestamp > 60000) {
      rateLimitMap.delete(key);
    }
  }
}

setInterval(cleanup, 30000);

export function rateLimiter(options = {}) {
  const {
    windowMs = 60000,
    maxRequests = 100,
    message = 'Too many requests, please try again later',
    statusCode = 429
  } = options;

  return (req, res, next) => {
    const key = req.ip || req.connection.remoteAddress;
    const now = Date.now();

    const record = rateLimitMap.get(key) || { count: 0, timestamp: now };

    if (now - record.timestamp > windowMs) {
      record.count = 1;
      record.timestamp = now;
    } else {
      record.count++;
    }

    rateLimitMap.set(key, record);

    res.set({
      'X-RateLimit-Limit': maxRequests,
      'X-RateLimit-Remaining': Math.max(0, maxRequests - record.count),
      'X-RateLimit-Reset': new Date(record.timestamp + windowMs).toISOString()
    });

    if (record.count > maxRequests) {
      return res.status(statusCode).json({ error: message });
    }

    next();
  };
}

export function strictRateLimiter(options = {}) {
  return rateLimiter({
    windowMs: 60000,
    maxRequests: 10,
    message: 'Too many requests from this IP, please try again later',
    ...options
  });
}