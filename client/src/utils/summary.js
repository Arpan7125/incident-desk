import { STATUS_LABELS } from '../constants.js';
import { incidentDuration } from './format.js';

/** A short plain-text summary of an incident, one fact per line, for pasting into chat or a ticket. */
export function incidentSummary(incident) {
  const lines = [
    `[${incident.severity}] ${incident.title}`,
    `Status: ${STATUS_LABELS[incident.status]}`,
    `Service: ${incident.service}`,
    `Owner: ${incident.owner}`,
    `Duration: ${incidentDuration(incident)}`,
  ];
  // The page only shows the root cause once the incident is resolved, so the summary does the same.
  if (incident.status === 'resolved') lines.push(`Root cause: ${incident.rootCause}`);
  return lines.join('\n');
}
