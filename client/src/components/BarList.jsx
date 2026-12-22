/** Horizontal bars with the value written beside each one. An item may have a tone for its colour. */
export default function BarList({ items }) {
  const max = Math.max(1, ...items.map(({ value }) => value));

  return (
    <ul className="bar-list">
      {items.map(({ label, value, tone }) => (
        <li key={label}>
          <span className="bar-list__label">{label}</span>
          <span className="bar-list__track">
            <span className={tone ? `bar-list__bar tone--${tone.toLowerCase()}` : 'bar-list__bar'} style={{ width: `${(value / max) * 100}%` }} />
          </span>
          <span className="bar-list__value">{value}</span>
        </li>
      ))}
    </ul>
  );
}
