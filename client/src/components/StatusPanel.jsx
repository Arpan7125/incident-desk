import { useState } from 'react';
import { api } from '../api/client.js';
import { STATUS_ACTIONS } from '../constants.js';
import { ErrorMessage } from './Feedback.jsx';
import Field from './Field.jsx';

export default function StatusPanel({ incident, author, onAuthorChange, onUpdated }) {
  const [rootCause, setRootCause] = useState('');
  const [error, setError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const isResolved = incident.status === 'resolved';

  async function changeStatus(body) {
    setError(null);
    setIsSaving(true);
    try {
      onUpdated(await api.changeStatus(incident._id, { ...body, author }));
      setRootCause('');
    } catch (changeError) {
      setError(changeError);
    } finally {
      setIsSaving(false);
    }
  }

  function handleResolve(event) {
    event.preventDefault();
    changeStatus({ status: 'resolved', rootCause });
  }

  return (
    <section className="card status-panel">
      <h2>Update status</h2>
      {error && <ErrorMessage error={error} />}

      <Field
        label="Your name"
        value={author}
        maxLength={60}
        error={error?.fieldErrors.author}
        onChange={(event) => onAuthorChange(event.target.value)}
      />

      <div className="actions">
        {STATUS_ACTIONS[incident.status].map(({ status, label }) => (
          <button
            key={status}
            type="button"
            className="button"
            disabled={isSaving}
            onClick={() => changeStatus({ status })}
          >
            {label}
          </button>
        ))}
      </div>

      {!isResolved && (
        <form className="resolve-form" onSubmit={handleResolve}>
          <Field
            label="Root cause"
            as="textarea"
            rows={3}
            maxLength={2000}
            placeholder="Why did it happen?"
            value={rootCause}
            error={error?.fieldErrors.rootCause}
            onChange={(event) => setRootCause(event.target.value)}
          />
          <button type="submit" className="button button--primary" disabled={isSaving}>
            Resolve incident
          </button>
        </form>
      )}
    </section>
  );
}
