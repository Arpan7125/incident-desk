import { useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import Band from '../components/Band.jsx';
import { ErrorMessage, Loading } from '../components/Feedback.jsx';
import IncidentForm from '../components/IncidentForm.jsx';
import { useApiData } from '../hooks/useApiData.js';

export default function EditIncidentPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const load = useCallback((signal) => api.getIncident(id, signal), [id]);
  const { data: incident, error, reload } = useApiData(load);

  if (!incident) {
    return (
      <>
        <Band>
          <h1>Edit incident</h1>
        </Band>
        {error ? <ErrorMessage error={error} onRetry={reload} /> : <Loading />}
      </>
    );
  }

  const goToIncident = () => navigate(`/incidents/${id}`, { replace: true });

  async function handleSubmit(values) {
    await api.updateIncident(id, values);
    goToIncident();
  }

  return (
    <IncidentForm
      title="Edit incident"
      incident={incident}
      submitLabel="Save changes"
      onSubmit={handleSubmit}
      onCancel={goToIncident}
    />
  );
}
