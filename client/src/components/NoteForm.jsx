import { useState } from 'react';
import { api } from '../api/client.js';
import { ErrorMessage } from './Feedback.jsx';
import Field from './Field.jsx';

export default function NoteForm({ incidentId, author, onAuthorChange, onUpdated }) {
  const [message, setMessage] = useState('');
  const [error, setError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    setIsSaving(true);
    try {
      onUpdated(await api.addNote(incidentId, { message, author }));
      setMessage('');
    } catch (noteError) {
      setError(noteError);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form className="note-form" onSubmit={handleSubmit}>
      {error && <ErrorMessage error={error} />}
      <Field
        label="Add a note"
        as="textarea"
        rows={2}
        required
        maxLength={1000}
        placeholder="What did you find or try?"
        value={message}
        error={error?.fieldErrors.message}
        onChange={(event) => setMessage(event.target.value)}
      />
      <div className="note-form__footer">
        <Field
          label="Your name"
          required
          maxLength={60}
          value={author}
          error={error?.fieldErrors.author}
          onChange={(event) => onAuthorChange(event.target.value)}
        />
        <button type="submit" className="button" disabled={isSaving}>
          {isSaving ? 'Adding…' : 'Add note'}
        </button>
      </div>
    </form>
  );
}
