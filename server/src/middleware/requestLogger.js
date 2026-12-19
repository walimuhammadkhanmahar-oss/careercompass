import { logger } from '../utils/logger.js';

export function requestLogger(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    const durationMs = Date.now() - start;
    // Skip verbose logging for health checks in production
    if (req.path === '/api/health' && res.statusCode < 400) return;
    logger.info('HTTP request', {
      method: req.method,
      path: req.originalUrl.split('?')[0],
      status: res.statusCode,
      durationMs,
    });
  });
  next();
}
