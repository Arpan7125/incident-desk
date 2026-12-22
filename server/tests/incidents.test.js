import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { Incident } from '../src/models/Incident.js';
import { buildIncident, useTestDatabase } from './setup.js';

const app = createApp();
const UNKNOWN_ID = '64b000000000000000000000';

async function createIncident(overrides) {
  const response = await request(app).post('/api/incidents').send(buildIncident(overrides));
  expect(response.status).toBe(201);
  return response.body;
}

function changeStatus(id, body) {
  return request(app).patch(`/api/incidents/${id}/status`).send({ author: 'Asha', ...body });
}

useTestDatabase();

describe('creating an incident', () => {
  it('saves it as open with a first timeline entry', async () => {
    const created = await createIncident();

    const saved = await Incident.findById(created._id);
    expect(saved.status).toBe('open');
    expect(saved.timeline).toHaveLength(1);
    expect(saved.timeline[0].message).toBe('Incident reported');
  });

  it('reports every invalid field at once and saves nothing', async () => {
    const response = await request(app)
      .post('/api/incidents')
      .send(buildIncident({ title: '   ', severity: 'SEV9' }));

    expect(response.status).toBe(400);
    expect(response.body.error.details.map(({ field }) => field).sort()).toEqual(['severity', 'title']);
    expect(await Incident.countDocuments()).toBe(0);
  });

  it('rejects a start time in the future', async () => {
    const startedAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    const response = await request(app).post('/api/incidents').send(buildIncident({ startedAt }));

    expect(response.status).toBe(400);
    expect(response.body.error.details[0].field).toBe('startedAt');
  });

  it('does not let the caller set the status directly', async () => {
    const response = await request(app)
      .post('/api/incidents')
      .send({ ...buildIncident(), status: 'resolved' });

    expect(response.status).toBe(400);
  });

  it('rejects a body that is not valid JSON', async () => {
    const response = await request(app)
      .post('/api/incidents')
      .set('Content-Type', 'application/json')
      .send('{"title":');

    expect(response.status).toBe(400);
    expect(response.body.error.message).toBe('Request body is not valid JSON');
  });
});

describe('listing incidents', () => {
  it('returns the newest first, without the long fields', async () => {
    await createIncident({ title: 'Older', startedAt: '2025-01-01T10:00:00Z' });
    await createIncident({ title: 'Newer', startedAt: '2025-01-02T10:00:00Z' });

    const { body } = await request(app).get('/api/incidents');

    expect(body.items.map(({ title }) => title)).toEqual(['Newer', 'Older']);
    expect(body.items[0]).not.toHaveProperty('timeline');
  });

  it('returns the oldest first when asked', async () => {
    await createIncident({ title: 'Newer', startedAt: '2025-01-02T10:00:00Z' });
    await createIncident({ title: 'Older', startedAt: '2025-01-01T10:00:00Z' });

    const { body } = await request(app).get('/api/incidents?sort=oldest');

    expect(body.items.map(({ title }) => title)).toEqual(['Older', 'Newer']);
  });

  it('returns the newest first when asked', async () => {
    await createIncident({ title: 'Older', startedAt: '2025-01-01T10:00:00Z' });
    await createIncident({ title: 'Newer', startedAt: '2025-01-02T10:00:00Z' });

    const { body } = await request(app).get('/api/incidents?sort=newest');

    expect(body.items.map(({ title }) => title)).toEqual(['Newer', 'Older']);
  });

  it('rejects an unknown sort order', async () => {
    const response = await request(app).get('/api/incidents?sort=random');

    expect(response.status).toBe(400);
    expect(response.body.error.details[0].field).toBe('sort');
  });

  it('combines filters', async () => {
    await createIncident({ title: 'Match', severity: 'SEV1' });
    await createIncident({ title: 'Wrong severity', severity: 'SEV4' });
    const resolved = await createIncident({ title: 'Wrong status', severity: 'SEV1' });
    await changeStatus(resolved._id, { status: 'resolved', rootCause: 'Bad deploy' });

    const { body } = await request(app).get('/api/incidents?severity=SEV1&status=open');

    expect(body.items.map(({ title }) => title)).toEqual(['Match']);
  });

  it('treats search text as plain text, not as a pattern', async () => {
    await createIncident({ title: 'Disk 100% full (db-1)' });
    await createIncident({ title: 'Something else' });

    const match = await request(app).get('/api/incidents').query({ search: '(DB-1)' });
    const wildcard = await request(app).get('/api/incidents').query({ search: '.*' });

    expect(match.body.total).toBe(1);
    expect(wildcard.body.total).toBe(0);
  });

  it('splits results into pages', async () => {
    for (let i = 0; i < 5; i += 1) await createIncident({ title: `Incident ${i}` });

    const { body } = await request(app).get('/api/incidents?limit=2&page=3');

    expect(body).toMatchObject({ total: 5, totalPages: 3, page: 3 });
    expect(body.items).toHaveLength(1);
  });

  it('rejects search text that MongoDB cannot handle', async () => {
    const response = await request(app).get('/api/incidents?search=a%00b');
    expect(response.status).toBe(400);
  });

  it('rejects an unknown status and a bad page number', async () => {
    const response = await request(app).get('/api/incidents?status=broken&page=0');

    expect(response.status).toBe(400);
    expect(response.body.error.details).toHaveLength(2);
  });
});

describe('reading, editing and deleting one incident', () => {
  it('changes only the fields that were sent', async () => {
    const { _id, title } = await createIncident();

    const response = await request(app).patch(`/api/incidents/${_id}`).send({ severity: 'SEV1' });

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ severity: 'SEV1', title });
  });

  it('rejects an empty edit', async () => {
    const { _id } = await createIncident();
    const response = await request(app).patch(`/api/incidents/${_id}`).send({});
    expect(response.status).toBe(400);
  });

  it('does not let an edit change the status', async () => {
    const { _id } = await createIncident({ title: 'Original title' });

    const response = await request(app)
      .patch(`/api/incidents/${_id}`)
      .send({ title: 'New title', status: 'resolved' });

    expect(response.status).toBe(400);
    expect(response.body.error.details[0].field).toBe('body');
    expect(response.body.error.details[0].message).toContain('status');
    const saved = await Incident.findById(_id);
    expect(saved.status).toBe('open');
    expect(saved.resolvedAt).toBeNull();
    expect(saved.title).toBe('Original title');
  });

  it('does not let an edit change the start time', async () => {
    const { _id, startedAt } = await createIncident({ title: 'Original title' });
    const otherStart = new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString();

    const response = await request(app)
      .patch(`/api/incidents/${_id}`)
      .send({ title: 'New title', startedAt: otherStart });

    expect(response.status).toBe(400);
    expect(response.body.error.details[0].field).toBe('body');
    const saved = await Incident.findById(_id);
    expect(saved.startedAt.toISOString()).toBe(startedAt);
    expect(saved.title).toBe('Original title');
  });

  it('rejects a title longer than 120 characters', async () => {
    const { _id, title } = await createIncident();

    const response = await request(app).patch(`/api/incidents/${_id}`).send({ title: 'x'.repeat(121) });

    expect(response.status).toBe(400);
    expect(response.body.error.details[0].field).toBe('title');
    expect((await Incident.findById(_id)).title).toBe(title);
  });

  it('accepts a title of exactly 120 characters', async () => {
    const { _id } = await createIncident();
    const title = 'x'.repeat(120);

    const response = await request(app).patch(`/api/incidents/${_id}`).send({ title });

    expect(response.status).toBe(200);
    expect(response.body.title).toBe(title);
  });

  it('answers 404 when editing an unknown incident', async () => {
    const response = await request(app)
      .patch(`/api/incidents/${UNKNOWN_ID}`)
      .send({ severity: 'SEV1' });

    expect(response.status).toBe(404);
  });

  it('deletes an incident', async () => {
    const { _id } = await createIncident();

    expect((await request(app).delete(`/api/incidents/${_id}`)).status).toBe(204);
    expect((await request(app).get(`/api/incidents/${_id}`)).status).toBe(404);
  });

  it('answers 400 for a malformed id and 404 for an unknown one', async () => {
    expect((await request(app).get('/api/incidents/not-an-id')).status).toBe(400);
    expect((await request(app).get(`/api/incidents/${UNKNOWN_ID}`)).status).toBe(404);
    expect((await request(app).delete(`/api/incidents/${UNKNOWN_ID}`)).status).toBe(404);
    expect((await changeStatus(UNKNOWN_ID, { status: 'investigating' })).status).toBe(404);
  });
});

describe('changing the status', () => {
  it('moves through the whole workflow and records each step', async () => {
    const { _id } = await createIncident();

    await changeStatus(_id, { status: 'investigating' });
    await changeStatus(_id, { status: 'monitoring' });
    const { body } = await changeStatus(_id, { status: 'resolved', rootCause: 'Bad deploy' });

    expect(body.status).toBe('resolved');
    expect(body.rootCause).toBe('Bad deploy');
    expect(new Date(body.resolvedAt).getTime()).toBeGreaterThan(new Date(body.startedAt).getTime());
    expect(body.timeline).toHaveLength(4);
  });

  it('needs a root cause to resolve', async () => {
    const { _id } = await createIncident();
    const response = await changeStatus(_id, { status: 'resolved' });

    expect(response.status).toBe(400);
    expect(response.body.error.details[0].field).toBe('rootCause');
  });

  it('accepts a root cause of the maximum length', async () => {
    const { _id } = await createIncident();
    const rootCause = 'x'.repeat(2000);
    const response = await changeStatus(_id, { status: 'resolved', rootCause });

    expect(response.status).toBe(200);
    expect(response.body.rootCause).toBe(rootCause);
  });

  it('never resolves an incident before it started', async () => {
    const startedAt = new Date(Date.now() + 50_000).toISOString();
    const { _id } = await createIncident({ startedAt });
    const { body } = await changeStatus(_id, { status: 'resolved', rootCause: 'Clock drift' });

    expect(body.resolvedAt).toBe(startedAt);
  });

  it('refuses a step that the workflow does not allow', async () => {
    const { _id } = await createIncident();
    const response = await changeStatus(_id, { status: 'monitoring' });

    expect(response.status).toBe(409);
    expect((await Incident.findById(_id)).status).toBe('open');
  });

  it('clears the resolved time when an incident is reopened', async () => {
    const { _id } = await createIncident();
    await changeStatus(_id, { status: 'resolved', rootCause: 'Bad deploy' });
    const { body } = await changeStatus(_id, { status: 'investigating' });

    expect(body.status).toBe('investigating');
    expect(body.resolvedAt).toBeNull();
  });

  it('lets only one of two simultaneous changes through', async () => {
    const { _id } = await createIncident();

    const responses = await Promise.all([
      changeStatus(_id, { status: 'investigating', author: 'Asha' }),
      changeStatus(_id, { status: 'investigating', author: 'Ben' }),
    ]);

    expect(responses.map(({ status }) => status).sort()).toEqual([200, 409]);
    expect((await Incident.findById(_id)).timeline).toHaveLength(2);
  });
});

describe('adding a note', () => {
  it('appends it to the timeline', async () => {
    const { _id } = await createIncident();
    const response = await request(app)
      .post(`/api/incidents/${_id}/notes`)
      .send({ message: 'Restarted the pod', author: 'Ben' });

    expect(response.status).toBe(201);
    expect(response.body.timeline.at(-1)).toMatchObject({
      type: 'note',
      message: 'Restarted the pod',
      author: 'Ben',
    });
  });

  it('rejects an empty note', async () => {
    const { _id } = await createIncident();
    const response = await request(app)
      .post(`/api/incidents/${_id}/notes`)
      .send({ message: '', author: 'Ben' });
    expect(response.status).toBe(400);
  });
});
