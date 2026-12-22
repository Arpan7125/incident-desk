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
    <div className="narrow">
      <title>Report an incident · IncidentDesk</title>
      <h1>Report an incident</h1>
      <IncidentForm submitLabel="Report incident" onSubmit={handleSubmit} onCancel={() => navigate('/incidents')} />
    </div>
  );
}
