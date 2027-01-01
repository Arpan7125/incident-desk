import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { env } from './config/env.js';

async function start() {
  try {
    await connectDatabase(env.mongoUri);
  } catch (error) {
    console.error(`Could not connect to MongoDB: ${error.message}`);
    console.error('Check that MongoDB is running and that MONGODB_URI is correct.');
    process.exit(1);
  }

  const server = createApp().listen(env.port, (error) => {
    if (error) {
      console.error(`Could not start the server: ${error.message}`);
      process.exit(1);
    }
    console.log(`IncidentDesk API listening on http://localhost:${env.port}`);
  });

  const shutDown = () => {
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
    server.closeIdleConnections();
    // Proxies keep connections open. Give running requests a moment, then go.
    setTimeout(() => server.closeAllConnections(), 8000).unref();
    setTimeout(() => process.exit(1), 12_000).unref();
  };
  process.once('SIGINT', shutDown);
  process.once('SIGTERM', shutDown);
}

start();
