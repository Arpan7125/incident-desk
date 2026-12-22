import Icon from './Icon.jsx';

/** Grey placeholder blocks, shown while the data loads. */
export function Loading() {
  return (
    <div className="skeleton" role="status">
      <span className="visually-hidden">Loading…</span>
      <div />
      <div />
      <div />
    </div>
  );
}

export function ErrorMessage({ error, onRetry }) {
  return (
    <div className="alert" role="alert">
      <Icon name="alert" />
      <span className="alert__text">{error.message}</span>
      {onRetry && (
        <button type="button" className="button" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}
