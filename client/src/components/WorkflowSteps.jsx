import { STATUS_LABELS } from '../constants.js';

const STATUSES = Object.keys(STATUS_LABELS);

/** Shows where an incident is in the workflow. What really happened is in the timeline. */
export default function WorkflowSteps({ status }) {
  const currentIndex = STATUSES.indexOf(status);

  return (
    <ol className="steps" aria-label="Workflow">
      {STATUSES.map((step, index) => (
        <li
          key={step}
          className={index <= currentIndex ? 'steps__item steps__item--reached' : 'steps__item'}
          aria-current={step === status ? 'step' : undefined}
        >
          {STATUS_LABELS[step]}
        </li>
      ))}
    </ol>
  );
}
