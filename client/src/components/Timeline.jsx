import { formatDateTime } from '../utils/format.js';

export default function Timeline({ entries }) {
  return (
    <ol className="timeline">
      {entries.map((entry) => (
        <li key={entry._id} className={`timeline__entry timeline__entry--${entry.type}`}>
          <p>{entry.message}</p>
          <p className="muted">
            {entry.author} · <time dateTime={entry.createdAt}>{formatDateTime(entry.createdAt)}</time>
          </p>
        </li>
      ))}
    </ol>
  );
}
