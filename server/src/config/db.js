import mongoose from 'mongoose';
import { logger } from '../utils/logger.js';

const cache = globalThis.__careerCompassMongo || { conn: null, promise: null, listenersBound: false };
globalThis.__careerCompassMongo = cache;

export async function connectDatabase(uri) {
  if (!uri) {
    throw new Error('MONGODB_URI is not configured.');
  }

  if (mongoose.connection.readyState === 1) {
    cache.conn = mongoose.connection;
    return cache.conn;
  }

  if (!cache.listenersBound) {
    mongoose.connection.on('error', (err) => {
      logger.error('MongoDB connection error', { message: err.message });
    });

    mongoose.connection.on('disconnected', () => {
      logger.warn('MongoDB disconnected');
      cache.conn = null;
      cache.promise = null;
    });

    cache.listenersBound = true;
  }

  mongoose.set('strictQuery', true);

  if (!cache.promise) {
    cache.promise = mongoose
      .connect(uri, {
        autoIndex: true,
        serverSelectionTimeoutMS: 10000,
      })
      .then((m) => {
        logger.info('MongoDB connected', {
          db: m.connection.name,
        });
        cache.conn = m.connection;
        return m.connection;
      })
      .catch((err) => {
        cache.promise = null;
        throw err;
      });
  }

  return cache.promise;
}

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  cache.conn = null;
  cache.promise = null;
}
