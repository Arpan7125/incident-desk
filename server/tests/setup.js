import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';

/** Gives a test file its own temporary MongoDB, emptied after each test. */
export function useTestDatabase() {
  let mongo;

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    await connectDatabase(mongo.getUri());
  });

  afterEach(async () => {
    await mongoose.connection.db.dropDatabase();
  });

  afterAll(async () => {
    await disconnectDatabase();
    await mongo?.stop();
  });
}

export function buildIncident(overrides = {}) {
  return {
    title: 'API returning 500s',
    description: 'Every request to the orders endpoint fails.',
    service: 'orders-api',
    severity: 'SEV2',
    owner: 'Asha',
    startedAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
    ...overrides,
  };
}
