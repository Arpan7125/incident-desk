/** Horizontal bars with the value written beside each one. */
export default function BarList({ items }) {
  const max = Math.max(1, ...items.map(({ value }) => value));

  return (
    <ul className="bar-list">
      {items.map(({ label, value }) => (
        <li key={label}>
          <span className="bar-list__label" title={label}>
            {label}
          </span>
          <span className="bar-list__track">
            <span className="bar-list__bar" style={{ width: `${(value / max) * 100}%` }} />
          </span>
          <span className="bar-list__value">{value}</span>
        </li>
      ))}
    </ul>
  );
}
