import { STATUS_TRANSITIONS } from '../constants/incident.js';
import { Incident } from '../models/Incident.js';
import { AppError } from '../utils/AppError.js';
import { escapeRegex } from '../utils/escapeRegex.js';

function assertFound(incident) {
  if (!incident) throw new AppError(404, 'Incident not found');
  return incident;
}

export async function listIncidents({ status, severity, search, sort, page, limit }) {
  const filter = {};
  if (status) filter.status = status;
  if (severity) filter.severity = severity;
  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ title: pattern }, { service: pattern }, { owner: pattern }];
  }

  const direction = sort === 'oldest' ? 1 : -1;

  const [items, total] = await Promise.all([
    Incident.find(filter)
      .select('-timeline -description -rootCause')
      // _id breaks ties, so an incident never shows on two pages.
      .sort({ startedAt: direction, _id: direction })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Incident.countDocuments(filter),
  ]);

  return { items, total, page, totalPages: Math.max(1, Math.ceil(total / limit)) };
}

export async function getIncident(id) {
  return assertFound(await Incident.findById(id).lean());
}

export function createIncident(data) {
  return Incident.create({
    ...data,
    timeline: [{ type: 'status_change', message: 'Incident reported', author: data.owner }],
  });
}

export async function updateIncident(id, changes) {
  const incident = await Incident.findByIdAndUpdate(
    id,
    { $set: changes },
    { returnDocument: 'after', runValidators: true },
  );
  return assertFound(incident);
}

export async function deleteIncident(id) {
  assertFound(await Incident.findByIdAndDelete(id));
}

export async function addNote(id, { message, author }) {
  const incident = await Incident.findByIdAndUpdate(
    id,
    { $push: { timeline: { type: 'note', message, author } } },
    { returnDocument: 'after', runValidators: true },
  );
  return assertFound(incident);
}

export async function changeStatus(id, { status, author, rootCause }) {
  const current = await getIncident(id);

  if (!STATUS_TRANSITIONS[current.status].includes(status)) {
    throw new AppError(409, `An incident cannot move from "${current.status}" to "${status}"`);
  }

  const isResolving = status === 'resolved';
  // The start time may be slightly ahead of our clock, so never resolve before it.
  const resolvedAt = isResolving ? new Date(Math.max(Date.now(), current.startedAt.getTime())) : null;
  const message = isResolving
    ? `Status changed from ${current.status} to resolved. Root cause: ${rootCause}`
    : `Status changed from ${current.status} to ${status}`;

  // Matching on the status we just read makes this safe when two people act at
  // once: the second update finds no document, instead of overwriting the first.
  const updated = await Incident.findOneAndUpdate(
    { _id: id, status: current.status },
    {
      $set: {
        status,
        resolvedAt,
        ...(isResolving && { rootCause }),
      },
      $push: { timeline: { type: 'status_change', message, author } },
    },
    { returnDocument: 'after', runValidators: true },
  );

  if (!updated) {
    throw new AppError(409, 'Someone else just updated this incident. Reload it and try again.');
  }
  return updated;
}
