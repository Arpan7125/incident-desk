import { useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import IncidentForm from '../components/IncidentForm.jsx';

export default function NewIncidentPage() {
  const navigate = useNavigate();

  async function handleSubmit(values) {
    const incident = await api.createIncident(values);
    navigate(`/incidents/${incident._id}`, { replace: true });
  }

  return (
    <IncidentForm
      title="Report an incident"
      lead="Share what you know now. You can add notes and change the details later."
      submitLabel="Report incident"
      onSubmit={handleSubmit}
      onCancel={() => navigate('/incidents')}
    />
  );
}
