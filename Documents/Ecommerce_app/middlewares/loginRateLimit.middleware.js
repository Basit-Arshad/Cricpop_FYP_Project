const attempts = new Map();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 8;

function limitLoginAttempts(req, res, next) {
  const key = req.ip || req.socket.remoteAddress || "unknown";
  const now = Date.now();
  const entry = attempts.get(key);

  if (!entry || now - entry.startedAt >= WINDOW_MS) {
    attempts.set(key, { startedAt: now, count: 1 });
    return next();
  }

  if (entry.count >= MAX_ATTEMPTS) {
    const retryAfter = Math.ceil((WINDOW_MS - (now - entry.startedAt)) / 1000);
    res.set("Retry-After", String(retryAfter));
    return res.status(429).json({ message: "Too many login attempts. Please try again later." });
  }

  entry.count += 1;
  return next();
}

module.exports = { limitLoginAttempts };
