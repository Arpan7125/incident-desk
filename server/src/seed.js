import { connectDatabase, disconnectDatabase } from './config/db.js';
import { env } from './config/env.js';
import { Incident } from './models/Incident.js';

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const now = Date.now();

/** Builds one incident. Each step is [minutes after start, author, message, new status]. */
function buildIncident({ startedAgo, steps, ...fields }) {
  const startedAt = new Date(now - startedAgo);
  const timeline = [
    { type: 'status_change', message: 'Incident reported', author: fields.owner, createdAt: startedAt },
  ];
  let status = 'open';
  let resolvedAt = null;

  for (const [minutes, author, message, newStatus] of steps) {
    const createdAt = new Date(startedAt.getTime() + minutes * MINUTE);
    if (newStatus) {
      const suffix = newStatus === 'resolved' ? `. Root cause: ${fields.rootCause}` : '';
      timeline.push({
        type: 'status_change',
        message: `Status changed from ${status} to ${newStatus}${suffix}`,
        author,
        createdAt,
      });
      status = newStatus;
      if (newStatus === 'resolved') resolvedAt = createdAt;
    } else {
      timeline.push({ type: 'note', message, author, createdAt });
    }
  }
  return { ...fields, startedAt, status, resolvedAt, timeline };
}

const sampleIncidents = [
  buildIncident({
    title: 'Checkout requests failing with 502',
    description: 'About 40% of checkout requests return 502 from the load balancer. Customers cannot pay.',
    service: 'payments-api',
    severity: 'SEV1',
    owner: 'Priya',
    startedAgo: 50 * MINUTE,
    steps: [
      [4, 'Priya', null, 'investigating'],
      [11, 'Priya', 'Two of five pods are restarting. Memory climbs to the limit before each restart.'],
      [23, 'Rahul', 'Rolled back to the previous release. Error rate is dropping.'],
    ],
  }),
  buildIncident({
    title: 'Search results are up to an hour old',
    description: 'New products do not show in search. The indexing queue has a growing backlog.',
    service: 'search',
    severity: 'SEV3',
    owner: 'Meera',
    startedAgo: 5 * HOUR,
    steps: [
      [20, 'Meera', null, 'investigating'],
      [65, 'Meera', 'Doubled the number of queue workers. Backlog is shrinking.'],
      [70, 'Meera', null, 'monitoring'],
    ],
  }),
  buildIncident({
    title: 'Typo in the password reset email',
    description: 'The reset email says "pasword" in the subject line.',
    service: 'notifications',
    severity: 'SEV4',
    owner: 'Rahul',
    startedAgo: 1 * DAY,
    steps: [],
  }),
  buildIncident({
    title: 'Login page timing out',
    description: 'Logins take more than 30 seconds and then fail.',
    service: 'auth',
    severity: 'SEV1',
    owner: 'Rahul',
    rootCause: 'The database connection pool was too small for the morning peak.',
    startedAgo: 3 * DAY,
    steps: [
      [3, 'Rahul', null, 'investigating'],
      [18, 'Rahul', 'All database connections are in use. Raising the pool size from 10 to 40.'],
      [27, 'Rahul', null, 'monitoring'],
      [48, 'Rahul', null, 'resolved'],
    ],
  }),
  buildIncident({
    title: 'Refunds processed twice',
    description: 'Seven customers were refunded twice after a network retry.',
    service: 'payments-api',
    severity: 'SEV2',
    owner: 'Priya',
    rootCause: 'The refund endpoint did not check for an idempotency key on retries.',
    startedAgo: 9 * DAY,
    steps: [
      [15, 'Priya', null, 'investigating'],
      [140, 'Priya', 'Added the idempotency check and corrected the seven accounts.'],
      [180, 'Priya', null, 'resolved'],
    ],
  }),
  buildIncident({
    title: 'Expired TLS certificate on the status page',
    description: 'Browsers show a security warning on the status page.',
    service: 'status-page',
    severity: 'SEV3',
    owner: 'Meera',
    rootCause: 'Automatic renewal had been failing silently since a DNS change.',
    startedAgo: 16 * DAY,
    steps: [
      [10, 'Meera', null, 'investigating'],
      [35, 'Meera', null, 'resolved'],
    ],
  }),
];

async function seed() {
  await connectDatabase(env.mongoUri);

  const existing = await Incident.estimatedDocumentCount();
  if (existing > 0 && !process.argv.includes('--force')) {
    console.log(`The database already has ${existing} incidents, so nothing was changed.`);
    console.log('To replace them with sample data, run: npm run seed -w server -- --force');
    return;
  }

  await Incident.deleteMany({});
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
