import { Link } from 'react-router-dom';
import Band from '../components/Band.jsx';

export default function NotFoundPage({ message = 'This address does not match any page.' }) {
  return (
    <Band>
      <title>Page not found · IncidentDesk</title>
      <h1>Page not found</h1>
      <p className="band__lead">{message}</p>
      <Link to="/" className="button button--primary">
        Go to the dashboard
      </Link>
    </Band>
  );
}
