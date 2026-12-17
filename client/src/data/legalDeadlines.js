/**
 * Time limits that ordinary people most often miss, each taken from the Act
 * that sets it. The dates are calculated by code from these rules, never by
 * the AI, so the same input always gives the same, checkable answer.
 *
 * period: added to the start date, as { days } | { months } | { years }, or a
 *   list of them applied in order (cheque bounce: 15 days, then one month).
 * earliestAfter: for actions that may only be taken after a waiting period,
 *   the period after which the first allowed day begins.
 * whose: 'yours' when the user must act by the date, 'theirs' when the date is
 *   the other side's deadline (an RTI reply).
 * tool: key of a Nyay Mitra page that helps with the next step (see the page).
 *
 * Keep this file free of imports: the API tests load it directly in Node.
 */

export const DEADLINE_GROUPS = ['Cheque bounce', 'Consumer', 'RTI', 'Workplace', 'Civil case'];

export const DEADLINE_RULES = [
  {
    id: 'cheque-notice',
    group: 'Cheque bounce',
    title: 'Send a legal notice after a cheque bounced',
    startLabel: 'Date you received the bank’s cheque return memo',
    period: { days: 30 },
    whose: 'yours',
    law: 'Section 138(b), Negotiable Instruments Act, 1881',
    action:
      'Send a written demand notice to the person who gave the cheque, asking them to pay within 15 days. Send it by registered or speed post and keep the receipt.',
    ifMissed:
      'You lose the criminal case for this bounce. If the cheque is still within 3 months of its date, you can present it again: a fresh bounce starts a fresh 30 days.',
  },
  {
    id: 'cheque-complaint',
    group: 'Cheque bounce',
    title: 'File a cheque bounce case in court',
    startLabel: 'Date the other person received your legal notice',
    // Counted on the safe side: Saket India v. India Securities (SC, 1999)
    // starts the month a day later, so courts allow one more day than shown.
    period: [{ days: 15 }, { months: 1 }],
    earliestAfter: { days: 15 },
    whose: 'yours',
    law: 'Sections 138(c) and 142(1)(b), Negotiable Instruments Act, 1881',
    action:
      'They have 15 days to pay. If they don’t, file a complaint before the Magistrate. A complaint filed before the 15 days are over is premature.',
    ifMissed:
      'File as soon as you can with an application explaining the delay. The court may accept it if you show sufficient cause.',
  },
  {
    id: 'consumer-complaint',
    group: 'Consumer',
    title: 'File a consumer complaint',
    startLabel: 'Date the problem happened (defective product, bad service, refund refused)',
    period: { years: 2 },
    whose: 'yours',
    law: 'Section 69(1), Consumer Protection Act, 2019',
    action:
      'Try the National Consumer Helpline (1915) first. If that does not settle it, file a complaint with the District Consumer Commission, in person or online.',
    ifMissed: 'The Commission can still admit a late complaint if you give a sufficient reason for the delay (Section 69(2)).',
  },
  {
    id: 'consumer-appeal',
    group: 'Consumer',
    title: 'Appeal a District Consumer Commission order',
    startLabel: 'Date of the District Commission’s order',
    period: { days: 45 },
    whose: 'yours',
    law: 'Section 41, Consumer Protection Act, 2019',
    action:
      'Appeal to the State Consumer Commission. If you were ordered to pay, you must first deposit 50% of that amount.',
    ifMissed: 'The State Commission can admit a late appeal if it is satisfied there was sufficient cause for the delay.',
  },
  {
    id: 'rti-reply',
    group: 'RTI',
    title: 'When your RTI reply is due',
    startLabel: 'Date the Public Information Officer received your RTI application',
    period: { days: 30 },
    whose: 'theirs',
    law: 'Section 7(1), Right to Information Act, 2005',
    action:
      'This is the office’s deadline, not yours. If the application went through an Assistant PIO, they get 5 more days. If no reply comes by this date, treat it as a refusal and file a first appeal.',
    ifMissed: 'No reply by this date counts as a refusal (Section 7(2)). Your 30 days for a first appeal start from here.',
    tool: 'legalDrafts',
  },
  {
    id: 'rti-first-appeal',
    group: 'RTI',
    title: 'File an RTI first appeal',
    startLabel: 'Date you got the reply, or the date it was due if none came',
    period: { days: 30 },
    whose: 'yours',
    law: 'Section 19(1), Right to Information Act, 2005',
    action:
      'Appeal to the First Appellate Authority: an officer senior to the PIO in the same office. Attach a copy of your application and any reply.',
    ifMissed: 'The First Appellate Authority can admit a late appeal if you show sufficient cause for the delay.',
  },
  {
    id: 'rti-second-appeal',
    group: 'RTI',
    title: 'File an RTI second appeal',
    startLabel: 'Date of the first appeal decision, or the date it was due if none came',
    period: { days: 90 },
    whose: 'yours',
    law: 'Section 19(3), Right to Information Act, 2005',
    action: 'Appeal to the Central Information Commission (central offices) or your State Information Commission.',
    ifMissed: 'The Information Commission can admit a late appeal if you show sufficient cause for the delay.',
  },
  {
    id: 'posh-complaint',
    group: 'Workplace',
    title: 'Complain about sexual harassment at work',
    startLabel: 'Date of the incident (the last one, if it happened more than once)',
    period: { months: 3 },
    whose: 'yours',
    law: 'Section 9(1), Sexual Harassment of Women at Workplace Act, 2013',
    action:
      'Complain in writing to your workplace’s Internal Committee. If there is none, or the complaint is against the employer, go to the Local Committee of your district. You can also report it to the police separately.',
    ifMissed: 'The Committee can extend the time by up to 3 more months if you explain what stopped you from complaining earlier.',
  },
  {
    id: 'money-recovery',
    group: 'Civil case',
    title: 'Recover money you lent or are owed',
    startLabel: 'Date the money became due (for a loan with no due date, the date you lent it)',
    period: { years: 3 },
    whose: 'yours',
    law: 'Limitation Act, 1963: Articles 19, 21 and 113 (most money claims)',
    action:
      'Send a legal notice first, then file a recovery suit in civil court. If the other person admits the debt in a signed letter, or pays part of it, before this date, a fresh 3 years starts (Sections 18 and 19).',
    ifMissed: 'A suit filed late is dismissed (Section 3), and the court cannot extend this time. Get advice before it runs out.',
  },
  {
    id: 'civil-appeal-district',
    group: 'Civil case',
    title: 'Appeal a civil court decree to the District Court',
    startLabel: 'Date of the decree',
    period: { days: 30 },
    whose: 'yours',
    law: 'Article 116(b), Limitation Act, 1963',
    action:
      'Apply for a certified copy of the decree and judgment straight away: the days spent waiting for it are not counted (Section 12).',
    ifMissed: 'The court can admit a late appeal if you show sufficient cause for the delay (Section 5).',
  },
  {
    id: 'civil-appeal-high-court',
    group: 'Civil case',
    title: 'Appeal a civil court decree to the High Court',
    startLabel: 'Date of the decree',
    period: { days: 90 },
    whose: 'yours',
    law: 'Article 116(a), Limitation Act, 1963',
    action:
      'Apply for a certified copy of the decree and judgment straight away: the days spent waiting for it are not counted (Section 12).',
    ifMissed: 'The High Court can admit a late appeal if you show sufficient cause for the delay (Section 5).',
  },
];

export const findDeadlineRule = (id) => DEADLINE_RULES.find((rule) => rule.id === id) ?? null;
