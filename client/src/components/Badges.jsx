import { STATUS_LABELS } from '../constants.js';

export function SeverityBadge({ severity }) {
  return <span className={`badge badge--${severity.toLowerCase()}`}>{severity}</span>;
}

export function StatusBadge({ status }) {
  return <span className={`status status--${status}`}>{STATUS_LABELS[status]}</span>;
}
