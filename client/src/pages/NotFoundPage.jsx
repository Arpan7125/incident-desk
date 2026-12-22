import { Link } from 'react-router-dom';

export default function NotFoundPage({ message = 'This address does not match any page.' }) {
  return (
    <section className="card empty">
      <title>Page not found · IncidentDesk</title>
      <h1>Page not found</h1>
      <p>{message}</p>
      <Link to="/" className="button button--primary">
        Go to the dashboard
      </Link>
    </section>
  );
}
