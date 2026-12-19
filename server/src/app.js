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

  // Root health/info route (helpful on Vercel backend URL)
  app.get('/', (_req, res) => {
    res.status(200).json({
      success: true,
      service: 'CareerCompass API',
      status: 'running',
      health: '/api/health',
    });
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
