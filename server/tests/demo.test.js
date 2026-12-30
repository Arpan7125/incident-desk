import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';

vi.hoisted(() => {
  process.env.DEMO_MODE = 'true';
});

const { createApp } = await import('../src/app.js');
const { Incident } = await import('../src/models/Incident.js');
const { MAX_CHANGES, MAX_SANDBOXES } = await import('../src/demo/sandbox.js');
const { buildIncident, useTestDatabase } = await import('./setup.js');

useTestDatabase();
const app = createApp();

/** A browser that keeps its cookie, after opening one page. */
async function visitor() {
  const agent = request.agent(app);
  await agent.get('/api/health');
  return agent;
}
const list = async (agent) => (await agent.get('/api/incidents').expect(200)).body;

describe('demo mode', () => {
  it('starts each visitor with the sample incidents', async () => {
    const { total, items } = await list(await visitor());
    expect(total).toBe(6);
    expect(items[0].title).toBe('Checkout requests failing with 502');
    expect(items[0]).not.toHaveProperty('sandbox');
  });

  it('fills the data once when a page sends several requests together', async () => {
    const agent = await visitor();
    const answers = await Promise.all([1, 2, 3, 4].map(() => list(agent)));
    expect(answers.map(({ total }) => total)).toEqual([6, 6, 6, 6]);
    expect((await agent.get('/api/stats')).body.total).toBe(6);
  });

  it('shows a new incident only to the visitor who reported it', async () => {
    const [ann, ben] = [await visitor(), await visitor()];
    await list(ben);
    const created = await ann.post('/api/incidents').send(buildIncident()).expect(201);
    expect(created.body).not.toHaveProperty('sandbox');

    expect((await list(ann)).total).toBe(7);
    expect((await list(ben)).total).toBe(6);
    expect((await ann.get('/api/stats')).body.total).toBe(7);
    expect((await ben.get('/api/stats')).body.total).toBe(6);
  });

  it("does not let a visitor read, change or delete another visitor's incident", async () => {
    const [ann, ben] = [await visitor(), await visitor()];
    const { _id } = (await ann.post('/api/incidents').send(buildIncident())).body;
    const url = `/api/incidents/${_id}`;

    await ben.get(url).expect(404);
    await ben.patch(url).send({ title: 'Changed' }).expect(404);
    await ben.patch(`${url}/status`).send({ status: 'investigating', author: 'Ben' }).expect(404);
    await ben.post(`${url}/notes`).send({ message: 'Hi', author: 'Ben' }).expect(404);
    await ben.delete(url).expect(404);
    expect((await ann.get(url).expect(200)).body.title).toBe(buildIncident().title);
  });

  it('lets a visitor work through an incident', async () => {
    const agent = await visitor();
    const [{ _id }] = (await list(agent)).items;
    await agent.post(`/api/incidents/${_id}/notes`).send({ message: 'Fixed', author: 'Ann' }).expect(201);
    const done = await agent
      .patch(`/api/incidents/${_id}/status`)
      .send({ status: 'resolved', author: 'Ann', rootCause: 'Memory leak' })
      .expect(200);
    expect(done.body.status).toBe('resolved');
    await agent.delete(`/api/incidents/${_id}`).expect(204);
    expect((await list(agent)).total).toBe(5);
  });

  it('stops after a fixed number of changes, but still allows reading', async () => {
    const agent = await visitor();
    for (let i = 0; i < MAX_CHANGES; i++) await agent.post('/api/incidents').send({}).expect(400);
    await agent.post('/api/incidents').send(buildIncident()).expect(429);
    expect((await list(agent)).total).toBe(6);
  });

  it('ignores a made-up cookie', async () => {
    const answer = await request(app).get('/api/incidents').set('Cookie', 'demo=everyone').expect(200);
    expect(answer.headers['set-cookie'][0]).toMatch(/^demo=[0-9a-f-]{36}; .*HttpOnly/);
    expect(answer.body.total).toBe(6);
  });

  it('removes the oldest copies when there are too many', async () => {
    for (let i = 0; i < MAX_SANDBOXES + 3; i++) await request(app).get('/api/incidents').expect(200);
    expect(await Incident.estimatedDocumentCount()).toBeLessThanOrEqual(MAX_SANDBOXES * 6);
  }, 60_000);

  it('refuses a query outside a sandbox', async () => {
    await expect(Incident.find()).rejects.toThrow('outside a visitor sandbox');
  });
});
