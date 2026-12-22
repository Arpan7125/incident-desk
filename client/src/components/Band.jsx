/**
 * The coloured band at the top of a page. Its tone tells the state at a glance:
 * a severity ("SEV1" to "SEV4"), "clear" when all is well, or "neutral".
 */
export default function Band({ tone = 'neutral', children }) {
  return (
    <header className={`band tone--${tone.toLowerCase()}`}>
      <div className="band__inner">{children}</div>
    </header>
  );
}
