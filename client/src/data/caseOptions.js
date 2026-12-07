const asOptions = (labels) => labels.map((label) => ({ value: label, label }));

export const CASE_TYPES = asOptions([
  'Eviction',
  'Property Dispute',
  'Divorce',
  'Child Custody',
  'Domestic Violence',
  'Cheque Bounce',
  'Consumer Complaint',
  'RTI Appeal',
  'Criminal Complaint',
  'Civil Suit',
  'Bail Application',
  'Maintenance',
  'Inheritance Dispute',
  'Service Matter',
  'Writ Petition',
  'Appeal',
  'Defamation',
  'Land Acquisition',
]);

export const CASE_STAGES = [
  { value: 'new_case', label: 'New Case' },
  { value: 'pre_filing', label: 'Pre-filing' },
  { value: 'filed', label: 'Filed' },
  { value: 'discovery', label: 'Discovery' },
  { value: 'trial_scheduled', label: 'Trial Scheduled' },
  { value: 'judgment_issued', label: 'Judgment Issued' },
  { value: 'appeal_started', label: 'Appeal Started' },
  { value: 'appeal_pending', label: 'Appeal Pending' },
  { value: 'appeal_decided', label: 'Appeal Decided' },
];

export const JURISDICTIONS = asOptions([
  'District Court',
  'Sessions Court',
  'High Court',
  'Supreme Court',
  'Consumer Court',
  'Family Court',
  'Civil Court',
  'Criminal Court',
  'Tribunal',
  'Lok Adalat',
  'Labour Court',
  'Motor Accident Claims Tribunal',
  'Revenue Court',
  'RTI Authority',
]);

export const USER_ROLES = [
  { value: 'self_represented', label: 'Self-Represented' },
  { value: 'lawyer_assisted', label: 'Lawyer-Assisted' },
];

/** Human label for a stored option value ("trial_scheduled" -> "Trial Scheduled"). */
export function optionLabel(options, value) {
  return options.find((o) => o.value === value)?.label ?? value;
}
