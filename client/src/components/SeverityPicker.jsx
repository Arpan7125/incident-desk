import { SEVERITIES } from '../constants.js';
import { SeverityBadge } from './Badges.jsx';

/** Radio buttons drawn as cards, so every severity and its meaning is visible at once. */
export default function SeverityPicker({ value, onChange }) {
  return (
    <fieldset className="severity-picker">
      <legend>Severity</legend>
      <div className="severity-picker__options">
        {SEVERITIES.map((severity) => (
          <label key={severity.value} className="severity-picker__option">
            <input
              type="radio"
              name="severity"
              value={severity.value}
              checked={value === severity.value}
              onChange={onChange}
            />
            <SeverityBadge severity={severity.value} />
            <span>{severity.meaning}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
