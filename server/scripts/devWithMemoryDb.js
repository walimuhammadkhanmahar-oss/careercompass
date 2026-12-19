/**
 * Local development helper when a standalone MongoDB server is not installed on the machine.
 * Starts a REAL MongoDB instance via mongodb-memory-server, seeds clearly marked demo records,
 * and launches the CareerCompass Express API.
 * Production deployments always use server/src/server.js with MONGODB_URI.
 */
import dotenv from 'dotenv';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { env } from '../src/config/env.js';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { createApp } from '../src/app.js';
import { logger } from '../src/utils/logger.js';
import { seedDatabase } from './seed.js';

dotenv.config();

async function run() {
  const mongod = await MongoMemoryServer.create({
    instance: { dbName: 'careercompass' },
  });
  const uri = mongod.getUri();
  logger.info('Started local MongoDB memory instance for development/demo');

  await connectDatabase(uri);

  const demoEmail = process.env.SEED_ADMIN_EMAIL || 'admin@example.org';
  const demoPassword = process.env.SEED_ADMIN_PASSWORD || 'ChangeMe!2026Strong';

  await seedDatabase({
    adminName: process.env.SEED_ADMIN_NAME || 'Demo Administrator',
    adminEmail: demoEmail,
    adminPassword: demoPassword,
  });

  const app = createApp();
  const server = app.listen(env.port, () => {
    logger.info('CareerCompass API (dev:memory) listening', {
      port: env.port,
      adminEmail: demoEmail,
      note: 'Using in-memory MongoDB; data resets when server stops.',
    });
  });

  const shutdown = async () => {
    server.close(async () => {
      await disconnectDatabase();
      await mongod.stop();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

run().catch((err) => {
  logger.error('devWithMemoryDb failed', { message: err.message });
  process.exit(1);
});
