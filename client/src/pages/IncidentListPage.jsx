import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api/client.js';
import Band from '../components/Band.jsx';
import { ErrorMessage, Loading } from '../components/Feedback.jsx';
import Icon from '../components/Icon.jsx';
import IncidentTable from '../components/IncidentTable.jsx';
import { SEVERITIES, STATUS_LABELS } from '../constants.js';
import { useApiData } from '../hooks/useApiData.js';

const SEARCH_DELAY_MS = 300;

export default function IncidentListPage() {
  // The filters live in the URL, so a filtered list can be shared or refreshed.
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.toString();
  const activeSearch = searchParams.get('search') ?? '';
  const [searchText, setSearchText] = useState(activeSearch);
  // The last search this page put in the URL, to tell it apart from outside changes.
  const sentSearch = useRef(activeSearch);

  const load = useCallback((signal) => api.listIncidents(query, signal), [query]);
  const { data, error, isLoading, reload } = useApiData(load);

  const updateParams = useCallback(
    (changes, options) => {
      setSearchParams((current) => {
        const next = new URLSearchParams(current);
        for (const [key, value] of Object.entries(changes)) {
          if (value) next.set(key, value);
          else next.delete(key);
        }
        return next;
      }, options);
    },
    [setSearchParams],
  );

  // Follow the URL when it changes elsewhere, such as with the back button.
  // Our own searches are skipped, or they would overwrite newer typing.
  useEffect(() => {
    if (activeSearch === sentSearch.current) return;
    sentSearch.current = activeSearch;
    setSearchText(activeSearch);
  }, [activeSearch]);

  // Wait for a pause in typing before searching.
  useEffect(() => {
    const search = searchText.trim();
    if (search === activeSearch) return undefined;
    const timer = setTimeout(() => {
      sentSearch.current = search;
      updateParams({ search, page: '' }, { replace: true });
    }, SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [searchText, activeSearch, updateParams]);

  function clearFilters() {
    setSearchText('');
    setSearchParams({});
  }

  const hasFilters = ['search', 'status', 'severity'].some((key) => searchParams.has(key));

  return (
    <>
      <title>Incidents · IncidentDesk</title>
      <Band>
        <h1>Incidents</h1>
        <div className="filters">
          <div className="search">
            <Icon name="search" />
            <input
              type="search"
              aria-label="Search incidents"
              placeholder="Search title, service or owner"
              maxLength={100}
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
            />
          </div>
          <select
            aria-label="Status"
            value={searchParams.get('status') ?? ''}
            onChange={(event) => updateParams({ status: event.target.value, page: '' })}
          >
            <option value="">All statuses</option>
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <select
            aria-label="Severity"
            value={searchParams.get('severity') ?? ''}
            onChange={(event) => updateParams({ severity: event.target.value, page: '' })}
          >
            <option value="">All severities</option>
            {SEVERITIES.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <select
            aria-label="Sort"
            value={searchParams.get('sort') ?? 'newest'}
            onChange={(event) => {
              const { value } = event.target;
              // Newest is the default, so it stays out of the URL.
              updateParams({ sort: value === 'newest' ? '' : value, page: '' });
            }}
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
          {hasFilters && (
            <button type="button" className="button" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>
      </Band>

      {error && <ErrorMessage error={error} onRetry={reload} />}
      {!data && isLoading && <Loading />}
      {data && (
        <div aria-busy={isLoading} className={isLoading ? 'is-refreshing' : undefined}>
          {data.items.length > 0 ? (
            <IncidentTable incidents={data.items} />
          ) : (
            <p className="empty">
              {hasFilters && 'No incidents match these filters.'}
              {!hasFilters && (data.total === 0 ? 'No incidents yet.' : 'There are no incidents on this page.')}
            </p>
          )}
          <div className="pagination">
            <span className="muted">
              {data.total} {data.total === 1 ? 'incident' : 'incidents'} · Page {data.page} of {data.totalPages}
            </span>
            <button
              type="button"
              className="button"
              disabled={data.page <= 1}
              onClick={() => updateParams({ page: String(Math.min(data.page - 1, data.totalPages)) })}
            >
              Previous
            </button>
            <button
              type="button"
              className="button"
              disabled={data.page >= data.totalPages}
              onClick={() => updateParams({ page: String(data.page + 1) })}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </>
  );
}
