import { useState } from 'react';
import { toDateTimeInput } from '../utils/format.js';
import { ErrorMessage } from './Feedback.jsx';
import Field from './Field.jsx';
import SeverityPicker from './SeverityPicker.jsx';

const emptyValues = () => ({
  title: '',
  description: '',
  service: '',
  severity: 'SEV3',
  owner: '',
  startedAt: toDateTimeInput(new Date()),
});

/**
 * Used for both reporting and editing. The start time is only asked for on a
 * new incident, because changing it later would rewrite the resolution times.
 */
export default function IncidentForm({ incident, submitLabel, onSubmit, onCancel }) {
  const isNew = !incident;
  const [values, setValues] = useState(() => {
    if (isNew) return emptyValues();
    const { title, description, service, severity, owner } = incident;
    return { title, description, service, severity, owner };
  });
  const [error, setError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  // Every control has a name that matches its key in `values`.
  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  const fieldProps = (name) => ({
    name,
    value: values[name],
    error: error?.fieldErrors[name],
    onChange: handleChange,
  });

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    setIsSaving(true);
    try {
      const body = isNew ? { ...values, startedAt: new Date(values.startedAt).toISOString() } : values;
      await onSubmit(body);
    } catch (submitError) {
      setError(submitError);
      setIsSaving(false);
    }
  }

  return (
    <form className="card form" onSubmit={handleSubmit}>

      <Field label="Title" required maxLength={120} placeholder="What is broken?" {...fieldProps('title')} />
      <Field
        label="Description"
        as="textarea"
        rows={4}
        required
        maxLength={2000}
        placeholder="What are users seeing, and since when?"
        {...fieldProps('description')}
      />

      <div className="form__row">
        <Field label="Service" required maxLength={60} placeholder="payments-api" {...fieldProps('service')} />
        <Field label="Owner" required maxLength={60} placeholder="Who is leading the fix?" {...fieldProps('owner')} />
      </div>

      <SeverityPicker value={values.severity} onChange={handleChange} />

      {isNew && (
        <div className="form__row">
          <Field
            label="Started at"
            type="datetime-local"
            required
            max={toDateTimeInput(new Date())}
            {...fieldProps('startedAt')}
          />
        </div>
      )}

      {/* Next to the button, so it is on screen after a failed submit on a phone. */}
      {error && <ErrorMessage error={error} />}

      <div className="actions form__footer">
        <button type="submit" className="button button--primary" disabled={isSaving}>
          {isSaving ? 'Saving…' : submitLabel}
        </button>
        <button type="button" className="button" disabled={isSaving} onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
