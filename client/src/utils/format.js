const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const dateTimeFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

export function formatDateTime(value) {
  return dateTimeFormat.format(new Date(value));
}

/** Formats milliseconds with the two largest units, such as "2h 5m" or "3d 4h". */
export function formatDuration(ms) {
  if (ms < MINUTE) return 'under 1m';

  const days = Math.floor(ms / DAY);
  const hours = Math.floor((ms % DAY) / HOUR);
  const minutes = Math.floor((ms % HOUR) / MINUTE);

  if (days > 0) return hours > 0 ? `${days}d ${hours}h` : `${days}d`;
  if (hours > 0) return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  return `${minutes}m`;
}

/** How long an incident lasted, or how long it has been running so far. */
export function incidentDuration({ startedAt, resolvedAt }) {
  const end = resolvedAt ? new Date(resolvedAt).getTime() : Date.now();
  return formatDuration(end - new Date(startedAt).getTime());
}

/** Formats a date for <input type="datetime-local">, in the user's time zone. */
export function toDateTimeInput(date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * MINUTE);
  return local.toISOString().slice(0, 16);
}
