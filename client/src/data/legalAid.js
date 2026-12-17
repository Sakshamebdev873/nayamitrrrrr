/**
 * Who gets free legal services under Section 12 of the Legal Services
 * Authorities Act, 1987, and how to ask for them. The eligibility answer is
 * worked out from this list by code, not by the AI.
 *
 * Income limits are set by each state (and by the Centre for Supreme Court
 * cases) and change often, so no amounts are given here: the user is told to
 * confirm the limit with their DLSA or on 15100.
 *
 * Keep this file free of imports: the API tests load it directly in Node.
 */

export const LEGAL_AID_CATEGORIES = [
  { id: 'woman', label: 'I am a woman', clause: '12(c)' },
  { id: 'child', label: 'The person who needs help is a child (under 18)', clause: '12(c)' },
  { id: 'sc-st', label: 'I belong to a Scheduled Caste or Scheduled Tribe', clause: '12(a)' },
  { id: 'disability', label: 'I have a disability', clause: '12(d)' },
  { id: 'custody', label: 'I am in custody: jail, police lock-up, protective home, juvenile home or psychiatric hospital', clause: '12(g)' },
  { id: 'trafficking', label: 'I am a victim of human trafficking or forced labour (begar)', clause: '12(b)' },
  { id: 'disaster', label: 'I am a victim of a disaster, ethnic or caste violence, flood, drought, earthquake or industrial disaster', clause: '12(e)' },
  { id: 'workman', label: 'I am an industrial worker', clause: '12(f)' },
];

export const INCOME_CATEGORY = {
  id: 'low-income',
  label: 'My yearly family income is low',
  applicationText: 'My yearly income is below the limit set for free legal services',
  clause: '12(h)',
};

/**
 * 'eligible' when any Section 12 group applies, 'check-income' when only low
 * income was ticked (the state limit decides), otherwise 'not-listed'.
 */
export function checkEligibility(selectedIds = []) {
  const selected = new Set(selectedIds);
  const matched = LEGAL_AID_CATEGORIES.filter((category) => selected.has(category.id));
  if (matched.length > 0) return { status: 'eligible', matched };
  if (selected.has(INCOME_CATEGORY.id)) return { status: 'check-income', matched: [INCOME_CATEGORY] };
  return { status: 'not-listed', matched: [] };
}

/** What free legal services can cover. */
export const LEGAL_AID_COVERS = [
  'A lawyer to advise you and to represent you in court',
  'Court fees and other case expenses',
  'Help preparing applications, replies and other papers',
  'Certified copies of orders and judgments',
];

/** Papers to take to the DLSA office. */
export const DOCUMENTS_TO_CARRY = [
  'Proof of identity, such as an Aadhaar or voter card',
  'Every paper about your problem: notice, FIR copy, agreement, court order, messages',
  'Proof of the group you belong to, if any, such as a caste or disability certificate',
  'If you apply on income: an income certificate, or a signed statement (affidavit) of your income',
];

export const LEGAL_AID_CONTACTS = [
  {
    id: 'nalsa',
    name: 'NALSA legal aid helpline',
    shortName: 'NALSA',
    phone: '15100',
    text: 'Free call. They take your request and pass it to your district’s legal services office.',
  },
  {
    id: 'tele-law',
    name: 'Tele-Law',
    shortName: 'Tele-Law',
    phone: '14454',
    text: 'Advice from a panel lawyer by phone or video, also at your nearest Common Service Centre (CSC).',
  },
];

/**
 * A short application to the DLSA Secretary, written from what the user
 * entered. Empty fields become blanks to fill in by hand.
 */
export function buildLegalAidApplication({ name, address, phone, district, problem, matched = [] }) {
  const blank = '____________________';
  const grounds =
    matched.length > 0
      ? matched.map((category) => `- ${category.applicationText ?? category.label} (Section ${category.clause})`).join('\n')
      : `- ${blank}`;
  return [
    'To,',
    'The Secretary,',
    `District Legal Services Authority, ${district?.trim() || blank}`,
    '',
    'Subject: Application for free legal services under Section 12 of the Legal Services Authorities Act, 1987',
    '',
    'Respected Sir/Madam,',
    '',
    'I request free legal services for the matter described below. I am entitled to them because:',
    grounds,
    '',
    'My problem:',
    problem?.trim() || blank,
    '',
    'I request that a panel lawyer be assigned to advise and represent me. I will provide any documents you ask for.',
    '',
    'Yours faithfully,',
    `Name: ${name?.trim() || blank}`,
    `Address: ${address?.trim() || blank}`,
    `Phone: ${phone?.trim() || blank}`,
    'Date: ____________',
    'Signature: ____________',
  ].join('\n');
}
