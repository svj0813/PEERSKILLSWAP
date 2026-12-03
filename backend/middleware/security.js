const rateLimitMap = new Map();

function sanitizeObject(obj) {
  if (!obj || typeof obj !== 'object') return;
  for (const key of Object.keys(obj)) {
    if (key.startsWith('$') || key.includes('.')) {
      delete obj[key];
    } else if (typeof obj[key] === 'object') {
      sanitizeObject(obj[key]);
    }
  }
}

module.exports = function securityGuard(req, res, next) {
  // Hardened HTTP security headers
  res.removeHeader('X-Powered-By');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(self), microphone=(self), geolocation=()');

  // NoSQL injection sanitization
  sanitizeObject(req.body);
  sanitizeObject(req.query);

  // Brute-force rate limiter on auth endpoints
  if (req.path.includes('/auth')) {
    const ip = req.ip || req.connection.remoteAddress || 'local';
    const now = Date.now();
    const record = rateLimitMap.get(ip) || { count: 0, start: now };
    if (now - record.start > 10 * 60 * 1000) {
      record.count = 1;
      record.start = now;
    } else {
      record.count += 1;
    }
    rateLimitMap.set(ip, record);
    if (record.count > 30) {
      return res.status(429).json({ message: 'Too many authentication attempts. Try again later.' });
    }
  }

  // Enforce @reva.edu.in campus domain on registration
  if (req.path.includes('/register') && req.method === 'POST') {
    const email = (req.body?.email || '').trim().toLowerCase();
    if (!email.endsWith('@reva.edu.in')) {
      return res.status(403).json({ message: 'Access restricted to verified @reva.edu.in university emails.' });
    }
  }

  next();
};
