import { SEVERITIES } from '../constants.js';

/** Radio buttons drawn as large tiles, so every severity and its meaning is visible at once. */
export default function SeverityPicker({ value, onChange }) {
  return (
    <fieldset className="severity-picker">
      <legend>Severity</legend>
      <div className="severity-picker__options">
        {SEVERITIES.map((severity) => (
          <label key={severity.value} className={`severity-picker__option tone--${severity.value.toLowerCase()}`}>
            <input
              type="radio"
              name="severity"
              value={severity.value}
              checked={value === severity.value}
              onChange={onChange}
            />
            <strong>{severity.label}</strong>
            <span>{severity.meaning}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
