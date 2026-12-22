import { useCallback, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { SeverityBadge, StatusBadge } from '../components/Badges.jsx';
import CopySummaryButton from '../components/CopySummaryButton.jsx';
import { ErrorMessage, Loading } from '../components/Feedback.jsx';
import Icon from '../components/Icon.jsx';
import NoteForm from '../components/NoteForm.jsx';
import StatusPanel from '../components/StatusPanel.jsx';
import Timeline from '../components/Timeline.jsx';
import WorkflowSteps from '../components/WorkflowSteps.jsx';
import { useApiData } from '../hooks/useApiData.js';
import { useAuthorName } from '../hooks/useAuthorName.js';
import { formatDateTime, incidentDuration } from '../utils/format.js';
import NotFoundPage from './NotFoundPage.jsx';

export default function IncidentDetailPage() {
  const { id } = useParams();
  // The key gives each incident a fresh component, so a half-finished delete or
  // draft never carries over to the next incident.
  return <IncidentDetail key={id} id={id} />;
}

function IncidentDetail({ id }) {
  const navigate = useNavigate();
  const load = useCallback((signal) => api.getIncident(id, signal), [id]);
  const { data: incident, error, reload, setData } = useApiData(load);
  const [author, setAuthor] = useAuthorName();
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  // 400 means the id in the address is malformed, so no such incident can exist.
  if (error?.status === 404 || error?.status === 400) return <NotFoundPage message="Incident not found." />;
  if (error) return <ErrorMessage error={error} onRetry={reload} />;
  if (!incident) return <Loading />;

  async function handleDelete() {
    setDeleteError(null);
    setIsDeleting(true);
    try {
      await api.deleteIncident(id);
      navigate('/incidents', { replace: true });
    } catch (removeError) {
      setDeleteError(removeError);
      setIsDeleting(false);
    }
  }

  return (
    <>
      <title>{`${incident.title} · IncidentDesk`}</title>
      <Link to="/incidents" className="back-link">
        <Icon name="back" />
        All incidents
      </Link>

      <header className="page-header page-header--split">
        <div>
          <p className="badges">
            <SeverityBadge severity={incident.severity} />
            <StatusBadge status={incident.status} />
          </p>
          <h1>{incident.title}</h1>
        </div>
        <div className="actions">
          {isConfirmingDelete ? (
            <>
              <button type="button" className="button button--danger" disabled={isDeleting} onClick={handleDelete}>
                {isDeleting ? 'Deleting…' : 'Delete permanently'}
              </button>
              <button
                type="button"
                className="button"
                autoFocus
                disabled={isDeleting}
                onClick={() => setIsConfirmingDelete(false)}
              >
                Keep it
              </button>
            </>
          ) : (
            <>
              <CopySummaryButton incident={incident} />
              <Link to={`/incidents/${id}/edit`} className="button">
                Edit
              </Link>
              <button type="button" className="button" onClick={() => setIsConfirmingDelete(true)}>
                Delete
              </button>
            </>
          )}
        </div>
      </header>
      {deleteError && <ErrorMessage error={deleteError} />}

      <WorkflowSteps status={incident.status} />

      <div className="columns columns--detail">
        <div>
          <section className="card">
            <h2>What happened</h2>
            <p className="prose">{incident.description}</p>
            <dl className="facts">
              <div>
                <dt>Service</dt>
                <dd className="code">{incident.service}</dd>
              </div>
              <div>
                <dt>Owner</dt>
                <dd>{incident.owner}</dd>
              </div>
              <div>
                <dt>Started</dt>
                <dd>{formatDateTime(incident.startedAt)}</dd>
              </div>
              <div>
                <dt>{incident.resolvedAt ? 'Resolved after' : 'Running for'}</dt>
                <dd className="code">{incidentDuration(incident)}</dd>
              </div>
            </dl>
            {incident.status === 'resolved' && (
              <div className="root-cause">
                <h3>Root cause</h3>
                <p className="prose">{incident.rootCause}</p>
              </div>
            )}
          </section>

          <section className="card">
            <h2>Timeline</h2>
            <Timeline entries={incident.timeline} />
            <NoteForm incidentId={id} author={author} onAuthorChange={setAuthor} onUpdated={setData} />
          </section>
        </div>

        <StatusPanel incident={incident} author={author} onAuthorChange={setAuthor} onUpdated={setData} />
      </div>
    </>
  );
}
