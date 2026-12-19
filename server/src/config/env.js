import dotenv from 'dotenv';

dotenv.config();

function parsePositiveInt(value, fallback, max = Infinity) {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed) || parsed < 1) return fallback;
  return Math.min(parsed, max);
}

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';

export const env = {
  nodeEnv,
  isProduction,
  port: parsePositiveInt(process.env.PORT, 5000, 65535),
  mongodbUri: process.env.MONGODB_URI || '',
  jwtSecret: process.env.JWT_SECRET || (isProduction ? '' : 'dev-only-insecure-secret-change-in-env-file'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
  clientOrigins: (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean),
  cookieSecure: process.env.COOKIE_SECURE === 'true' || (isProduction && process.env.COOKIE_SECURE !== 'false'),
  cookieSameSite: ['lax', 'strict', 'none'].includes((process.env.COOKIE_SAME_SITE || 'lax').toLowerCase())
    ? (process.env.COOKIE_SAME_SITE || 'lax').toLowerCase()
    : 'lax',
  closingSoonDays: parsePositiveInt(process.env.CLOSING_SOON_DAYS, 7, 90),
  defaultPageSize: parsePositiveInt(process.env.DEFAULT_PAGE_SIZE, 12, 50),
  maxPageSize: parsePositiveInt(process.env.MAX_PAGE_SIZE, 50, 100),
  rateLimitWindowMs: parsePositiveInt(process.env.RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
  rateLimitMax: parsePositiveInt(process.env.RATE_LIMIT_MAX, 300),
  authRateLimitMax: parsePositiveInt(process.env.AUTH_RATE_LIMIT_MAX, 15),
};

export function validateEnv({ requireMongo = true } = {}) {
  const missing = [];
  if (requireMongo && !env.mongodbUri) {
    missing.push('MONGODB_URI');
  }
  if (env.isProduction) {
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
      missing.push('JWT_SECRET (at least 32 characters in production)');
    }
  }
  if (missing.length > 0) {
    throw new Error(`Missing required environment configuration: ${missing.join(', ')}`);
  }
}
