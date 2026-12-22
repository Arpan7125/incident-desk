import { Link } from 'react-router-dom';
import { formatDateTime, incidentDuration } from '../utils/format.js';
import { SeverityBadge, StatusBadge } from './Badges.jsx';

export default function IncidentTable({ incidents }) {
  return (
    <div className="card card--flush">
      <table className="incident-table">
        <thead>
          <tr>
            <th scope="col">Incident</th>
            <th scope="col">Severity</th>
            <th scope="col">Status</th>
            <th scope="col">Owner</th>
            <th scope="col">Started</th>
            <th scope="col">Duration</th>
          </tr>
        </thead>
        <tbody>
          {incidents.map((incident) => (
            <tr key={incident._id}>
              <td className="incident-table__title">
                {/* CSS stretches this link over the row, so the whole row can be clicked. */}
                <Link to={`/incidents/${incident._id}`}>{incident.title}</Link>
                <div className="code">{incident.service}</div>
              </td>
              <td>
                <SeverityBadge severity={incident.severity} />
              </td>
              <td>
                <StatusBadge status={incident.status} />
              </td>
              <td className="incident-table__owner">{incident.owner}</td>
              <td className="incident-table__started">{formatDateTime(incident.startedAt)}</td>
              <td className="incident-table__duration code">{incidentDuration(incident)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
