import { connectDatabase, disconnectDatabase } from './config/db.js';
import { env } from './config/env.js';
import { Incident } from './models/Incident.js';
import { buildSampleIncidents } from './sampleIncidents.js';

async function seed() {
  await connectDatabase(env.mongoUri);

  const existing = await Incident.estimatedDocumentCount();
  if (existing > 0 && !process.argv.includes('--force')) {
    console.log(`The database already has ${existing} incidents, so nothing was changed.`);
    console.log('To replace them with sample data, run: npm run seed -w server -- --force');
    return;
  }

  await Incident.deleteMany({});
  const sampleIncidents = buildSampleIncidents();
  await Incident.insertMany(sampleIncidents);
  console.log(`Added ${sampleIncidents.length} sample incidents.`);
}

try {
  await seed();
} catch (error) {
  console.error(`Seeding failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await disconnectDatabase();
}
