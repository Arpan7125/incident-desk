import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import BarList from '../components/BarList.jsx';
import { ErrorMessage, Loading } from '../components/Feedback.jsx';
import IncidentTable from '../components/IncidentTable.jsx';
import { SEVERITIES } from '../constants.js';
import { useApiData } from '../hooks/useApiData.js';
import { formatDuration } from '../utils/format.js';

const RECENT_LIMIT = 5;

/** One sentence that answers "is anything on fire?" before any numbers. */
function describeActivity({ active, activeBySeverity }) {
  if (active === 0) return 'Nothing is active right now.';
  const incidents = active === 1 ? '1 incident is active' : `${active} incidents are active`;
  const critical = activeBySeverity.SEV1;
  return `${incidents}, ${critical === 0 ? 'none' : critical} critical.`;
}

export default function DashboardPage() {
  const load = useCallback(async (signal) => {
    const [stats, recent] = await Promise.all([
      api.getStats(signal),
      api.listIncidents({ limit: RECENT_LIMIT }, signal),
    ]);
    return { stats, recent: recent.items };
  }, []);
  const { data, error, reload } = useApiData(load);

  if (error) return <ErrorMessage error={error} onRetry={reload} />;
  if (!data) return <Loading />;

  const { stats, recent } = data;
  if (stats.total === 0) {
    return (
      <section className="card empty">
        <title>Dashboard · IncidentDesk</title>
        <h1>No incidents yet</h1>
        <p>When something breaks, report it here and record what you do to fix it.</p>
        <Link to="/incidents/new" className="button button--primary">
          Report the first incident
        </Link>
      </section>
    );
  }

  const tiles = [
    { label: 'Active incidents', value: stats.active },
    { label: 'Active SEV1', value: stats.activeBySeverity.SEV1, isCritical: stats.activeBySeverity.SEV1 > 0 },
    { label: `Resolved, last ${stats.windowDays} days`, value: stats.resolvedInWindow },
    {
      label: 'Average time to resolve',
      value: stats.averageResolutionMs === null ? '–' : formatDuration(stats.averageResolutionMs),
    },
  ];

  return (
    <>
      <title>Dashboard · IncidentDesk</title>
      <header className="page-header">
        <h1>Dashboard</h1>
        <p className="page-header__lead">{describeActivity(stats)}</p>
      </header>

      <dl className="card card--flush tiles">
        {tiles.map(({ label, value, isCritical }) => (
          <div key={label} className={isCritical ? 'tile tile--critical' : 'tile'}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <section>
        <div className="section-header">
          <h2>Recent incidents</h2>
          <Link to="/incidents">View all</Link>
        </div>
        <IncidentTable incidents={recent} />
      </section>

      <div className="columns">
        <section className="card">
          <h2>Active incidents by severity</h2>
          <BarList
            items={SEVERITIES.map(({ value, label, meaning }) => ({
              label: `${label} ${meaning}`,
              value: stats.activeBySeverity[value],
            }))}
          />
        </section>
        <section className="card">
          <h2>Most affected services, last {stats.windowDays} days</h2>
          {stats.topServices.length > 0 ? (
            <BarList items={stats.topServices.map(({ service, count }) => ({ label: service, value: count }))} />
          ) : (
            <p className="muted">No incidents in this period.</p>
          )}
        </section>
      </div>
    </>
  );
}
