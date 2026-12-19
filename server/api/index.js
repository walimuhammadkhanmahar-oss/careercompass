import { env, validateEnv } from '../src/config/env.js';
import { connectDatabase } from '../src/config/db.js';
import { createApp } from '../src/app.js';
import { logger } from '../src/utils/logger.js';

const app = createApp();

export default async function handler(req, res) {
  try {
    validateEnv({ requireMongo: true });
    await connectDatabase(env.mongodbUri);
  } catch (err) {
    logger.error('Vercel API startup/DB error', { message: err.message });
    return res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_CONFIG_ERROR',
        message: 'Server configuration or database connection failed. Check Vercel environment variables and MongoDB Atlas Network Access.',
      },
    });
  }

  return app(req, res);
}
