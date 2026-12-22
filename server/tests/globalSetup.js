import { MongoMemoryServer } from 'mongodb-memory-server';

/**
 * Runs once before the test files. On a new machine this downloads the MongoDB
 * binary, which can take several minutes. Doing it here keeps the download out
 * of the hooks, which have a time limit.
 */
export default async function downloadMongoOnce() {
  const mongo = await MongoMemoryServer.create();
  await mongo.stop();
}
