import { SEVERITIES, STATUSES } from '../constants/incident.js';
import { Incident } from '../models/Incident.js';

const DAY_MS = 24 * 60 * 60 * 1000;
export const STATS_WINDOW_DAYS = 30;

/** Turns [{ _id: 'open', count: 2 }] into { open: 2, resolved: 0, ... }. */
function toCounts(keys, rows) {
  const counts = Object.fromEntries(keys.map((key) => [key, 0]));
  for (const { _id, count } of rows) counts[_id] = count;
  return counts;
}

export async function getStats() {
  const since = new Date(Date.now() - STATS_WINDOW_DAYS * DAY_MS);

  // $facet runs all four summaries over the collection in one query.
  const [result] = await Incident.aggregate([
    {
      $facet: {
        byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
        activeBySeverity: [
          { $match: { status: { $ne: 'resolved' } } },
          { $group: { _id: '$severity', count: { $sum: 1 } } },
        ],
        resolution: [
          { $match: { status: 'resolved', resolvedAt: { $gte: since } } },
          {
            $group: {
              _id: null,
              count: { $sum: 1 },
              averageMs: { $avg: { $subtract: ['$resolvedAt', '$startedAt'] } },
            },
          },
        ],
        topServices: [
          { $match: { startedAt: { $gte: since } } },
          { $group: { _id: '$service', count: { $sum: 1 } } },
          { $sort: { count: -1, _id: 1 } },
          { $limit: 5 },
          { $project: { _id: 0, service: '$_id', count: 1 } },
        ],
      },
    },
  ]);

  const byStatus = toCounts(STATUSES, result.byStatus);
  const total = Object.values(byStatus).reduce((sum, count) => sum + count, 0);
  const [resolution] = result.resolution;

  return {
    windowDays: STATS_WINDOW_DAYS,
    total,
    active: total - byStatus.resolved,
    byStatus,
    activeBySeverity: toCounts(SEVERITIES, result.activeBySeverity),
    resolvedInWindow: resolution?.count ?? 0,
    averageResolutionMs: resolution?.averageMs ?? null,
    topServices: result.topServices,
  };
}
