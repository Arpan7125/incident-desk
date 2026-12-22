export const SEVERITIES = ['SEV1', 'SEV2', 'SEV3', 'SEV4'];

export const STATUSES = ['open', 'investigating', 'monitoring', 'resolved'];

// How the incident list can be ordered, by start time.
export const SORT_ORDERS = ['newest', 'oldest'];

// Which statuses an incident may move to from its current one.
// Moving a resolved incident back to "investigating" reopens it.
export const STATUS_TRANSITIONS = {
  open: ['investigating', 'resolved'],
  investigating: ['monitoring', 'resolved'],
  monitoring: ['investigating', 'resolved'],
  resolved: ['investigating'],
};

export const TIMELINE_TYPES = ['note', 'status_change'];
