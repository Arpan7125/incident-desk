import { Link } from 'react-router-dom';
import { STATUS_LABELS } from '../constants.js';
import { incidentDuration } from '../utils/format.js';
import { SeverityBadge, StatusBadge } from './Badges.jsx';

/** One column per active status. `lanes` is a list of { status, total, items }. */
export default function IncidentBoard({ lanes }) {
  return (
    <div className="board">
      {lanes.map(({ status, total, items }) => (
        <section key={status} className="lane" aria-label={STATUS_LABELS[status]}>
          <h3 className="lane__title">
            <StatusBadge status={status} />
            <span>{total}</span>
          </h3>
          {items.map((incident) => (
            <article key={incident._id} className="ticket">
              <SeverityBadge severity={incident.severity} />
              <span className="ticket__time">{incidentDuration(incident)}</span>
              <Link to={`/incidents/${incident._id}`} className="ticket__link">
                {incident.title}
              </Link>
              <span className="muted">
                {incident.service} · {incident.owner}
              </span>
            </article>
          ))}
          {total === 0 && <p className="lane__empty">None</p>}
          {total > items.length && <Link to={`/incidents?status=${status}`}>View all {total}</Link>}
        </section>
      ))}
    </div>
  );
}
