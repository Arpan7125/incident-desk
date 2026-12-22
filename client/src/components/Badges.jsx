import { STATUS_LABELS } from '../constants.js';

/** Active incidents get the full colour. Resolved ones are outlined, so they stay quiet. */
export function SeverityBadge({ severity, isQuiet = false }) {
  return <span className={isQuiet ? 'badge badge--quiet' : `badge tone--${severity.toLowerCase()}`}>{severity}</span>;
}

/** The circle fills up as the incident moves through the workflow. */
export function StatusBadge({ status }) {
  return <span className={`status status--${status}`}>{STATUS_LABELS[status]}</span>;
}
