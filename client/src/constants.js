export const SEVERITIES = [
  { value: 'SEV1', label: 'SEV1', meaning: 'Critical outage' },
  { value: 'SEV2', label: 'SEV2', meaning: 'Major impact' },
  { value: 'SEV3', label: 'SEV3', meaning: 'Minor impact' },
  { value: 'SEV4', label: 'SEV4', meaning: 'Cosmetic or low' },
];

export const STATUS_LABELS = {
  open: 'Open',
  investigating: 'Investigating',
  monitoring: 'Monitoring',
  resolved: 'Resolved',
};

// Mirrors STATUS_TRANSITIONS on the server, which has the final say.
// Here it only decides which buttons to show.
export const STATUS_ACTIONS = {
  open: [{ status: 'investigating', label: 'Start investigating' }],
  investigating: [{ status: 'monitoring', label: 'Fix applied, monitor' }],
  monitoring: [{ status: 'investigating', label: 'Back to investigating' }],
  resolved: [{ status: 'investigating', label: 'Reopen' }],
};
