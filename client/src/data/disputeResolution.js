/**
 * Content for the "Settle out of court" page. DISPUTE_CATEGORIES must match
 * the list in the server's prompts/tools.js: anything else is sent as 'Other'.
 */
export const DISPUTE_CATEGORIES = [
  'Family or matrimonial',
  'Property or land',
  'Landlord and tenant',
  'Money recovery or cheque bounce',
  'Consumer complaint',
  'Employment or unpaid salary',
  'Neighbour dispute',
  'Business or contract',
  'Other',
];

export const MAX_DISPUTE_LENGTH = 4000;

/** The main ways to settle a dispute without a full trial, in plain words. */
export const RESOLUTION_METHODS = [
  {
    id: 'lok-adalat',
    title: 'Lok Adalat',
    tagline: "People's court",
    points: [
      'No court fee. If a pending case is settled here, the court fee already paid is refunded.',
      'The award is final and binding, with no appeal.',
      'Held regularly by Legal Services Authorities, including National Lok Adalats across India.',
    ],
    law: 'Legal Services Authorities Act, 1987',
    bestFor: 'Money recovery, cheque bounce, motor accident claims, bank loans, bills, family matters',
  },
  {
    id: 'mediation',
    title: 'Mediation',
    tagline: 'You decide, with help',
    points: [
      'A trained, neutral mediator helps both sides talk and reach their own agreement.',
      'Voluntary and confidential: nothing said can be used against you later in court.',
      'Most district courts have a mediation centre; courts can also refer a case there.',
    ],
    law: 'Mediation Act, 2023',
    bestFor: 'Family, property, neighbour and business disputes where the relationship matters',
  },
  {
    id: 'arbitration',
    title: 'Arbitration',
    tagline: 'A private judge',
    points: [
      'An arbitrator chosen by both sides hears the case and gives a decision (an award).',
      'The award is binding and is enforced like a court decree.',
      'Needs an arbitration clause in your contract, or both sides agreeing to it.',
    ],
    law: 'Arbitration and Conciliation Act, 1996',
    bestFor: 'Business contracts, commercial and construction disputes',
  },
  {
    id: 'conciliation',
    title: 'Conciliation',
    tagline: 'Guided settlement',
    points: [
      'A conciliator actively suggests terms of settlement to both sides.',
      'Once both sides sign the settlement agreement, it is binding.',
      'More hands-on than mediation, less formal than arbitration.',
    ],
    law: 'Arbitration and Conciliation Act, 1996 (Part III)',
    bestFor: 'Commercial and civil disputes where both sides want a quick compromise',
  },
];
