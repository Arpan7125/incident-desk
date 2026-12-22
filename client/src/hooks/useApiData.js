import { useCallback, useEffect, useState } from 'react';

/**
 * Loads data when the component mounts and whenever `load` changes.
 * Wrap `load` in useCallback so that it only changes with its inputs.
 */
export function useApiData(load) {
  const [state, setState] = useState({ data: null, error: null, isLoading: true });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    // Cancelling the old request stops a slow answer from replacing a newer one.
    const controller = new AbortController();
    setState((previous) => ({ ...previous, error: null, isLoading: true }));

    load(controller.signal)
      .then((data) => setState({ data, error: null, isLoading: false }))
      .catch((error) => {
        if (controller.signal.aborted) return;
        setState({ data: null, error, isLoading: false });
      });

    return () => controller.abort();
  }, [load, attempt]);

  const reload = useCallback(() => setAttempt((count) => count + 1), []);
  const setData = useCallback((data) => setState({ data, error: null, isLoading: false }), []);

  return { ...state, reload, setData };
}
