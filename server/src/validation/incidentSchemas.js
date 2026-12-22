import { z } from 'zod';
import { SEVERITIES, SORT_ORDERS, STATUSES } from '../constants/incident.js';

// Allows for small clock differences between the browser and the server.
const CLOCK_SKEW_MS = 60_000;

const requiredText = (label, max) =>
  z
    .string({ error: `${label} is required` })
    .trim()
    .min(1, `${label} is required`)
    .max(max, `${label} must be ${max} characters or fewer`);

const severity = z.enum(SEVERITIES, {
  error: `Severity must be one of: ${SEVERITIES.join(', ')}`,
});

const status = z.enum(STATUSES, {
  error: `Status must be one of: ${STATUSES.join(', ')}`,
});

const editableFields = {
  title: requiredText('Title', 120),
  description: requiredText('Description', 2000),
  service: requiredText('Service', 60),
  severity,
  owner: requiredText('Owner', 60),
};

export const idParamsSchema = z.object({
  id: z.string().regex(/^[0-9a-f]{24}$/i, 'Incident id is not valid'),
});

export const createIncidentSchema = z.strictObject({
  ...editableFields,
  startedAt: z.iso
    .datetime({ offset: true, error: 'Start time must be a valid date' })
    .transform((value) => new Date(value))
    .refine((date) => date.getTime() <= Date.now() + CLOCK_SKEW_MS, 'Start time cannot be in the future'),
});

export const updateIncidentSchema = z
  .strictObject(editableFields)
  .partial()
  .refine((changes) => Object.keys(changes).length > 0, 'Send at least one field to update');

export const changeStatusSchema = z
  .strictObject({
    status,
    author: requiredText('Your name', 60),
    rootCause: z.string().trim().max(2000, 'Root cause must be 2000 characters or fewer').optional(),
  })
  .refine((body) => body.status !== 'resolved' || Boolean(body.rootCause), {
    path: ['rootCause'],
    message: 'Root cause is required to resolve an incident',
  });

export const addNoteSchema = z.strictObject({
  message: requiredText('Note', 1000),
  author: requiredText('Your name', 60),
});

export const listQuerySchema = z.object({
  status: status.optional(),
  severity: severity.optional(),
  search: z
    .string()
    .trim()
    .max(100, 'Search must be 100 characters or fewer')
    // MongoDB cannot run a pattern that contains a null character.
    .refine((text) => !text.includes('\0'), 'Search contains an invalid character')
    .optional(),
  sort: z
    .enum(SORT_ORDERS, { error: `Sort must be one of: ${SORT_ORDERS.join(', ')}` })
    .default('newest'),
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});
