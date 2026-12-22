import { useEffect, useRef, useState } from 'react';
import { incidentSummary } from '../utils/summary.js';

const COPIED_MS = 2000;

/** Copies a plain-text summary of the incident, and says "Copied" for a moment afterwards. */
export default function CopySummaryButton({ incident }) {
  const [isCopied, setIsCopied] = useState(false);
  const [error, setError] = useState(null);
  const timer = useRef(null);

  // Stop the timer if the page is left while "Copied" is showing.
  useEffect(() => () => clearTimeout(timer.current), []);

  async function handleCopy() {
    setError(null);
    clearTimeout(timer.current);
    setIsCopied(false);

    try {
      // The clipboard API only exists on secure origins (https or localhost).
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard API not available');
      await navigator.clipboard.writeText(incidentSummary(incident));
    } catch {
      setError('Could not copy: the clipboard is not available in this browser.');
      return;
    }

    setIsCopied(true);
    timer.current = setTimeout(() => setIsCopied(false), COPIED_MS);
  }

  return (
    <>
      <button type="button" className="button" onClick={handleCopy}>
        {isCopied ? 'Copied' : 'Copy summary'}
      </button>
      {error && (
        <span className="field__error" role="alert">
          {error}
        </span>
      )}
    </>
  );
}
