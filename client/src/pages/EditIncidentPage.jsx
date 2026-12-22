import { useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { ErrorMessage, Loading } from '../components/Feedback.jsx';
import IncidentForm from '../components/IncidentForm.jsx';
import { useApiData } from '../hooks/useApiData.js';

export default function EditIncidentPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const load = useCallback((signal) => api.getIncident(id, signal), [id]);
  const { data: incident, error, reload } = useApiData(load);

  if (error) return <ErrorMessage error={error} onRetry={reload} />;
  if (!incident) return <Loading />;

  const goToIncident = () => navigate(`/incidents/${id}`, { replace: true });

  async function handleSubmit(values) {
    await api.updateIncident(id, values);
    goToIncident();
  }

  return (
    <div className="narrow">
      <title>Edit incident · IncidentDesk</title>
      <header className="page-header">
        <h1>Edit incident</h1>
      </header>
      <IncidentForm incident={incident} submitLabel="Save changes" onSubmit={handleSubmit} onCancel={goToIncident} />
    </div>
  );
}
