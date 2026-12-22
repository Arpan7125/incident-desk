import mongoose from 'mongoose';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { Incident } from '../src/models/Incident.js';
import { buildIncident, useTestDatabase } from './setup.js';

const app = createApp();
const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

useTestDatabase();

describe('GET /api/stats', () => {
  it('returns zeros when there are no incidents', async () => {
    const { status, body } = await request(app).get('/api/stats');

    expect(status).toBe(200);
    expect(body).toMatchObject({ total: 0, active: 0, averageResolutionMs: null, topServices: [] });
  });

  it('counts incidents and averages the recent resolution times', async () => {
    const resolvedAfter = (startedAgo, duration) => ({
      status: 'resolved',
      startedAt: new Date(Date.now() - startedAgo),
      resolvedAt: new Date(Date.now() - startedAgo + duration),
    });
    await Incident.create([
      buildIncident({ severity: 'SEV1' }),
      buildIncident(resolvedAfter(2 * DAY, 1 * HOUR)),
      buildIncident(resolvedAfter(3 * DAY, 3 * HOUR)),
      // Outside the 30 day window, so it must not change the average.
      buildIncident({ ...resolvedAfter(60 * DAY, 20 * HOUR), service: 'old-service' }),
    ]);

    const { body } = await request(app).get('/api/stats');

    expect(body).toMatchObject({ total: 4, active: 1, resolvedInWindow: 2 });
    expect(body.averageResolutionMs).toBe(2 * HOUR);
    expect(body.activeBySeverity).toEqual({ SEV1: 1, SEV2: 0, SEV3: 0, SEV4: 0 });
    expect(body.topServices).toEqual([{ service: 'orders-api', count: 3 }]);
  });
});

describe('service health', () => {
  it('reports that the database is connected', async () => {
    const { status, body } = await request(app).get('/api/health');
    expect(status).toBe(200);
    expect(body.database).toBe('connected');
  });

  it('answers 503 while the database is down', async () => {
    const { host, port } = mongoose.connection;
    await mongoose.disconnect();

    const health = await request(app).get('/api/health');
    const incidents = await request(app).get('/api/incidents');
    await mongoose.connect(`mongodb://${host}:${port}/`);

    expect(health.status).toBe(503);
    expect(incidents.status).toBe(503);
  });

  it('answers 400 for a URL that cannot be decoded', async () => {
    const { status } = await request(app).get('/api/incidents/%E0%A4%A');
    expect(status).toBe(400);
  });

  it('answers 404 as JSON for an unknown API route', async () => {
    const { status, body } = await request(app).get('/api/nope');
    expect(status).toBe(404);
    expect(body.error.message).toContain('/api/nope');
  });
});
