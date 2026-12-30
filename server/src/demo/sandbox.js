import { randomUUID } from 'node:crypto';
import { Incident } from '../models/Incident.js';
import { buildSampleIncidents } from '../sampleIncidents.js';
import { AppError } from '../utils/AppError.js';
import { currentSandbox } from './sandboxPlugin.js';

const LIFETIME_MS = 2 * 60 * 60 * 1000;
const COOKIE_SECONDS = 24 * 60 * 60;
export const MAX_SANDBOXES = 200;
export const MAX_CHANGES = 200;

const COOKIE = /(?:^|;\s*)demo=([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})(?:;|$)/;

// id -> { ready, expiresAt, changes }. The demo runs as one process, next to a
// database that starts empty, so memory is enough. Oldest first.
const sandboxes = new Map();

/**
 * Gives each visitor an id. This also runs for the page itself, so the
 * requests a page sends at the same time already share one id.
 */
export function demoCookie(req, res, next) {
  req.sandboxId = COOKIE.exec(req.headers.cookie ?? '')?.[1];
  if (!req.sandboxId) {
    req.sandboxId = randomUUID();
    res.cookie('demo', req.sandboxId, {
      httpOnly: true,
      sameSite: 'lax',
      secure: req.secure,
      maxAge: COOKIE_SECONDS * 1000,
    });
  }
  next();
}

function clear(id) {
  sandboxes.delete(id);
  return currentSandbox.run(id, () => Incident.deleteMany({}).exec());
}

async function fill(id) {
  await currentSandbox.run(id, async () => {
    await Incident.deleteMany({});
    await Incident.insertMany(buildSampleIncidents());
  });
}

async function open(id) {
  let sandbox = sandboxes.get(id);
  if (sandbox && sandbox.expiresAt > Date.now()) return sandbox;

  sandboxes.delete(id);
  sandbox = { ready: fill(id), expiresAt: Date.now() + LIFETIME_MS, changes: 0 };
  sandboxes.set(id, sandbox);
  sandbox.ready.catch(() => sandboxes.delete(id));

  const old = [...sandboxes].filter(
    ([, { expiresAt }], index) => expiresAt <= Date.now() || index < sandboxes.size - MAX_SANDBOXES,
  );
  await Promise.all(old.map(([oldId]) => clear(oldId)));
  return sandbox;
}

/** Runs the rest of the request inside the visitor's own copy of the data. */
export async function demoSandbox(req, res, next) {
  const sandbox = await open(req.sandboxId);
  await sandbox.ready;

  if (req.method !== 'GET' && ++sandbox.changes > MAX_CHANGES) {
    throw new AppError(429, 'This demo allows a limited number of changes. Come back later for a fresh copy.');
  }
  currentSandbox.run(req.sandboxId, next);
}
