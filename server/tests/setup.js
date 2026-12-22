import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';

const serverUri = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017';

/**
 * Gives a test file its own new database, emptied after each test and dropped
 * at the end. The random name keeps the tests away from real data.
 * Returns a function that connects to that database again.
 */
export function useTestDatabase() {
  const uri = new URL(serverUri);
  uri.pathname = `/incident-desk-test-${randomUUID()}`;
  const connect = () => connectDatabase(uri.href);

  beforeAll(connect);

  afterEach(async () => {
    await mongoose.connection.dropDatabase();
  });

  afterAll(disconnectDatabase);

  return connect;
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
