import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import Band from '../components/Band.jsx';
import BarList from '../components/BarList.jsx';
import { ErrorMessage, Loading } from '../components/Feedback.jsx';
import IncidentBoard from '../components/IncidentBoard.jsx';
import { SEVERITIES } from '../constants.js';
import { useApiData } from '../hooks/useApiData.js';
import { formatDuration } from '../utils/format.js';

const ACTIVE_STATUSES = ['open', 'investigating', 'monitoring'];
const LANE_LIMIT = 4;
const MAX_LIMIT = 50; // The most the API returns at once.

/** One sentence that answers "is anything on fire?" before any numbers. */
function describeActivity({ active, activeBySeverity }, worst) {
  if (active === 0) return 'All clear. Nothing is active.';
  const critical = activeBySeverity.SEV1;
  if (critical === 1) return '1 critical incident is active';
  if (critical > 1) return `${critical} critical incidents are active`;
  if (active === 1) return `1 ${worst.value} incident is active`;
  return `${active} incidents are active, the worst is ${worst.value}`;
}

export default function DashboardPage() {
  const load = useCallback(async (signal) => {
    const [stats, ...lists] = await Promise.all([
      api.getStats(signal),
      ...ACTIVE_STATUSES.map((status) => api.listIncidents({ status, limit: MAX_LIMIT }, signal)),
    ]);
    // Worst first, so a new minor incident cannot push a critical one off the board.
    // "SEV1" sorts before "SEV4", and incidents of equal severity stay newest first.
    const lanes = lists.map(({ total, items }, index) => ({
      status: ACTIVE_STATUSES[index],
      total,
      items: [...items].sort((a, b) => a.severity.localeCompare(b.severity)).slice(0, LANE_LIMIT),
    }));
    return { stats, lanes };
  }, []);
  const { data, error, reload } = useApiData(load);

  if (!data) {
    return (
      <>
        <title>Dashboard · IncidentDesk</title>
        <Band>
          <h1>Dashboard</h1>
        </Band>
        {error ? <ErrorMessage error={error} onRetry={reload} /> : <Loading />}
      </>
    );
  }

  const { stats, lanes } = data;
  if (stats.total === 0) {
    return (
      <Band tone="clear">
        <title>Dashboard · IncidentDesk</title>
        <h1>No incidents yet</h1>
        <p className="band__lead">When something breaks, report it here and record what you do to fix it.</p>
        <Link to="/incidents/new" className="button button--primary">
          Report the first incident
        </Link>
      </Band>
    );
  }

  // SEVERITIES runs from worst to mildest, so the first match is the worst one active.
  const worst = SEVERITIES.find(({ value }) => stats.activeBySeverity[value] > 0);
  const figures = [
    { label: 'Active incidents', value: stats.active },
    { label: `Resolved, last ${stats.windowDays} days`, value: stats.resolvedInWindow },
    {
      label: 'Average time to resolve',
      value: stats.averageResolutionMs === null ? '–' : formatDuration(stats.averageResolutionMs),
    },
  ];

  return (
    <>
      <title>Dashboard · IncidentDesk</title>
      <Band tone={worst ? worst.value : 'clear'}>
        <h1>{describeActivity(stats, worst)}</h1>
        <dl className="figures figures--wide">
          {figures.map(({ label, value }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </Band>

      {stats.active > 0 && (
        <section>
          <div className="section-header">
            <h2>Active now</h2>
            <Link to="/incidents">All incidents</Link>
          </div>
          <IncidentBoard lanes={lanes} />
        </section>
      )}

      <div className="columns">
        {stats.active > 0 && (
          <section>
            <h2>Active by severity</h2>
            <BarList
              items={SEVERITIES.map(({ value, label, meaning }) => ({
                label: `${label} ${meaning}`,
                value: stats.activeBySeverity[value],
                tone: value,
              }))}
            />
          </section>
        )}
        <section>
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
