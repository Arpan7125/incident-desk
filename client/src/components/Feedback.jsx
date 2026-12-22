import Icon from './Icon.jsx';

/** Grey placeholder blocks, so the page does not jump when the data arrives. */
export function Loading() {
  return (
    <div className="skeleton" role="status">
      <span className="visually-hidden">Loading…</span>
      <div className="skeleton__title" />
      <div className="skeleton__block" />
      <div className="skeleton__block" />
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
