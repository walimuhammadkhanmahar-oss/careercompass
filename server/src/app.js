import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { requestLogger } from './middleware/requestLogger.js';
import { generalLimiter } from './middleware/rateLimiters.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import publicRoutes from './routes/publicRoutes.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  // Security headers
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  // CORS configuration
  const isLocalDevOrigin = (origin) => {
    if (env.isProduction) return false;
    return /^http:\/\/(localhost|127\.0\.0\.1)(:\d{1,5})?$/.test(origin);
  };

  app.use(
    cors({
      origin(origin, callback) {
        // Allow server-to-server / curl / same-origin requests without Origin header
        if (!origin) return callback(null, true);
        if (env.clientOrigins.includes(origin) || isLocalDevOrigin(origin)) {
          return callback(null, true);
        }
        return callback(new Error('Origin not allowed by CORS policy.'));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  // Parsing & middleware
  app.use(express.json({ limit: '100kb' }));
  app.use(cookieParser());
  app.use(requestLogger);
  app.use('/api', generalLimiter);

  // Silence browser favicon 404 logs on API domain
  app.get('/favicon.ico', (_req, res) => res.status(204).end());

  // Root health/info route (serves clean HTML status page in browsers, JSON for API clients)
  app.get('/', (req, res) => {
    const payload = {
      success: true,
      service: 'CareerCompass API',
      status: 'running',
      health: '/api/health',
      endpoints: {
        health: '/api/health',
        categories: '/api/categories',
        cities: '/api/cities',
        opportunities: '/api/opportunities',
      },
    };

    const acceptsHtml = (req.headers.accept || '').includes('text/html');
    if (acceptsHtml) {
      const frontendUrl = env.clientOrigins[0] || 'https://careercompass-roan.vercel.app';
      return res.status(200).type('html').send(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>CareerCompass API — Status</title>
  <style>
    body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#06223d;color:#f8fafc;display:flex;min-height:100vh;align-items:center;justify-content:center;padding:20px}
    .card{max-width:520px;width:100%;background:#ffffff;color:#0f172a;border-radius:18px;padding:32px;box-shadow:0 20px 50px rgba(0,0,0,.28)}
    .badge{display:inline-flex;align-items:center;gap:8px;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;padding:6px 12px;border-radius:999px;font-weight:700;font-size:13px}
    .dot{width:8px;height:8px;border-radius:50%;background:#10b981}
    h1{margin:16px 0 8px;color:#0b3b66;font-size:26px}
    p{margin:0 0 20px;color:#475569;line-height:1.55;font-size:14px}
    .links{display:grid;gap:8px;margin-bottom:22px}
    .links a{display:flex;justify-content:space-between;text-decoration:none;color:#0b3b66;background:#f0f6fc;border:1px solid #dbeafe;padding:10px 14px;border-radius:10px;font-size:13px;font-weight:600}
    .links a:hover{border-color:#f06d18}
    .btn{display:inline-block;text-decoration:none;background:#d95810;color:#fff;font-weight:700;padding:12px 20px;border-radius:10px;font-size:14px}
    .btn:hover{background:#b8440a}
    code{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;color:#64748b}
  </style>
</head>
<body>
  <main class="card">
    <span class="badge"><span class="dot"></span>API Running</span>
    <h1>CareerCompass Backend API</h1>
    <p>This URL hosts the Express.js &amp; MongoDB REST API powering CareerCompass. To browse jobs, forms, scholarships, and admissions, open the main website below.</p>
    <div class="links">
      <a href="/api/health"><span>Health &amp; Database Status</span><code>/api/health</code></a>
      <a href="/api/categories"><span>Categories &amp; Live Counts</span><code>/api/categories</code></a>
      <a href="/api/opportunities"><span>Published Opportunities</span><code>/api/opportunities</code></a>
    </div>
    <a class="btn" href="${frontendUrl}">Open CareerCompass Website →</a>
  </main>
</body>
</html>`);
    }

    return res.status(200).json(payload);
  });

  // Routes
  app.use('/api', publicRoutes);
  app.use('/api/auth', authRoutes);
  app.use('/api/user', userRoutes);
  app.use('/api/admin', adminRoutes);

  // 404 & centralized error handler
  app.use('/api/*', notFoundHandler);
  app.use(errorHandler);

  return app;
}
