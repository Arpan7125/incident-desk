import { Link } from 'react-router-dom';
import { formatDateTime, incidentDuration } from '../utils/format.js';
import { SeverityBadge, StatusBadge } from './Badges.jsx';

export default function IncidentTable({ incidents }) {
  return (
    <div className="table-wrap">
      <table>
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
              <td>
                <Link to={`/incidents/${incident._id}`}>{incident.title}</Link>
                <div className="muted">{incident.service}</div>
              </td>
              <td>
                <SeverityBadge severity={incident.severity} />
              </td>
              <td>
                <StatusBadge status={incident.status} />
              </td>
              <td>{incident.owner}</td>
              <td className="nowrap">{formatDateTime(incident.startedAt)}</td>
              <td className="nowrap">{incidentDuration(incident)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
