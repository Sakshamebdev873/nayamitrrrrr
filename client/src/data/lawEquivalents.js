/**
 * The old criminal laws (IPC, CrPC, Evidence Act) mapped to the laws that
 * replaced them on 1 July 2024 (BNS, BNSS, BSA), for the sections ordinary
 * people meet most often. The chat prompt is given this same table, so the
 * assistant cites these numbers instead of recalling them.
 *
 * Only add a row after checking it against the official text or the Ministry
 * of Home Affairs correspondence tables. A wrong section number does more harm
 * than a missing one.
 *
 * Keep this file free of imports: the API loads it directly in Node.
 */

export const NEW_LAWS_START = '2024-07-01';

export const LAW_CODES = {
  IPC: { name: 'Indian Penal Code, 1860', replacedBy: 'BNS' },
  CrPC: { name: 'Code of Criminal Procedure, 1973', replacedBy: 'BNSS' },
  IEA: { name: 'Indian Evidence Act, 1872', replacedBy: 'BSA' },
  BNS: { name: 'Bharatiya Nyaya Sanhita, 2023', replaces: 'IPC' },
  BNSS: { name: 'Bharatiya Nagarik Suraksha Sanhita, 2023', replaces: 'CrPC' },
  BSA: { name: 'Bharatiya Sakshya Adhiniyam, 2023', replaces: 'IEA' },
};

/** [old code, old section, new code, new section, topic] */
const ROWS = [
  // Offences: IPC -> BNS
  ['IPC', '34', 'BNS', '3(5)', 'Acts done by several people with a common intention'],
  ['IPC', '120B', 'BNS', '61(2)', 'Criminal conspiracy'],
  ['IPC', '279', 'BNS', '281', 'Rash driving on a public road'],
  ['IPC', '302', 'BNS', '103(1)', 'Murder'],
  ['IPC', '304A', 'BNS', '106(1)', 'Causing death by negligence'],
  ['IPC', '304B', 'BNS', '80', 'Dowry death'],
  ['IPC', '306', 'BNS', '108', 'Abetment of suicide'],
  ['IPC', '307', 'BNS', '109', 'Attempt to murder'],
  ['IPC', '323', 'BNS', '115(2)', 'Voluntarily causing hurt'],
  ['IPC', '354', 'BNS', '74', 'Assault on a woman with intent to outrage her modesty'],
  ['IPC', '354A', 'BNS', '75', 'Sexual harassment'],
  ['IPC', '354D', 'BNS', '78', 'Stalking'],
  ['IPC', '363', 'BNS', '137(2)', 'Kidnapping'],
  ['IPC', '376(1)-(2)', 'BNS', '64', 'Rape (other kinds of rape under old 376 moved to BNS 65 to 71)'],
  ['IPC', '379', 'BNS', '303(2)', 'Theft'],
  ['IPC', '380', 'BNS', '305', 'Theft in a house or building'],
  ['IPC', '384', 'BNS', '308(2)', 'Extortion'],
  ['IPC', '392', 'BNS', '309(4)', 'Robbery'],
  ['IPC', '406', 'BNS', '316(2)', 'Criminal breach of trust'],
  ['IPC', '411', 'BNS', '317(2)', 'Receiving stolen property'],
  ['IPC', '420', 'BNS', '318(4)', 'Cheating and dishonestly getting property delivered'],
  ['IPC', '467', 'BNS', '338', 'Forgery of a valuable security or will'],
  ['IPC', '468', 'BNS', '336(3)', 'Forgery for the purpose of cheating'],
  ['IPC', '494', 'BNS', '82(1)', 'Marrying again while a spouse is alive'],
  ['IPC', '498A', 'BNS', '85', 'Cruelty by a husband or his relatives (cruelty is defined in BNS 86)'],
  ['IPC', '500', 'BNS', '356(2)', 'Defamation'],
  ['IPC', '504', 'BNS', '352', 'Intentional insult to provoke a breach of peace'],
  ['IPC', '506', 'BNS', '351(2)', 'Criminal intimidation (a threat to kill or cause grievous hurt is BNS 351(3))'],
  ['IPC', '509', 'BNS', '79', 'Word, gesture or act meant to insult a woman’s modesty'],
  // Procedure: CrPC -> BNSS
  ['CrPC', '41A', 'BNSS', '35(3)', 'Notice to appear before the police instead of arrest'],
  ['CrPC', '125', 'BNSS', '144', 'Maintenance for wife, children and parents'],
  ['CrPC', '154', 'BNSS', '173', 'Registering an FIR (including e-FIR and Zero FIR)'],
  ['CrPC', '156(3)', 'BNSS', '175(3)', 'Magistrate ordering the police to investigate'],
  ['CrPC', '161', 'BNSS', '180', 'Police recording a witness statement'],
  ['CrPC', '164', 'BNSS', '183', 'Statement recorded before a Magistrate'],
  ['CrPC', '167', 'BNSS', '187', 'Custody when investigation is not finished in 24 hours'],
  ['CrPC', '200', 'BNSS', '223', 'Complaint filed directly before a Magistrate'],
  ['CrPC', '437', 'BNSS', '480', 'Bail for non-bailable offences (Magistrate)'],
  ['CrPC', '438', 'BNSS', '482', 'Anticipatory bail'],
  ['CrPC', '439', 'BNSS', '483', 'Bail powers of the High Court and Sessions Court'],
  ['CrPC', '482', 'BNSS', '528', 'Inherent powers of the High Court'],
  // Evidence: Indian Evidence Act -> BSA
  ['IEA', '65B', 'BSA', '63', 'Certificate for electronic records as evidence'],
];

export const LAW_EQUIVALENTS = ROWS.map(([oldCode, oldSection, newCode, newSection, topic]) => ({
  old: { code: oldCode, section: oldSection },
  new: { code: newCode, section: newSection },
  topic,
}));

const normalise = (text) => String(text ?? '').toUpperCase().replace(/\s+/g, '');
// "318(4)" also matches a search for "318".
const baseSection = (section) => normalise(section).replace(/\(.*$/, '');

const CODE_ALIASES = { CRPC: 'CrPC', IEA: 'IEA', EVIDENCE: 'IEA', IPC: 'IPC', BNS: 'BNS', BNSS: 'BNSS', BSA: 'BSA' };

/**
 * Rows matching a search such as "420", "IPC 420", "498a", "BNS 318" or
 * "cheating". A bare number matches old and new sections alike.
 */
export function findEquivalents(query) {
  const text = normalise(query).replace(/^SECTION|^SEC\.?|^S\./, '');
  if (!text) return [];

  const codeMatch = /^(CRPC|IPC|BNSS|BNS|BSA|IEA|EVIDENCE)\.?(?:SECTION|SEC\.?|S\.)?(.*)$/.exec(text);
  const code = codeMatch ? CODE_ALIASES[codeMatch[1]] : null;
  const section = codeMatch ? codeMatch[2] : text;

  if (code && !section) return LAW_EQUIVALENTS.filter((row) => row.old.code === code || row.new.code === code);

  if (/^\d/.test(section)) {
    const matchesSide = (side) =>
      (!code || side.code === code) && (normalise(side.section) === section || baseSection(side.section) === section);
    return LAW_EQUIVALENTS.filter((row) => matchesSide(row.old) || matchesSide(row.new));
  }

  // Words: search the topics, skipping law names ("IPC cheating") and one- or two-letter fragments.
  const words = String(query)
    .toLowerCase()
    .split(/\s+/)
    .filter((word) => word.length > 2 && !CODE_ALIASES[word.toUpperCase()]);
  if (words.length === 0) return [];
  return LAW_EQUIVALENTS.filter(
    (row) =>
      (!code || row.old.code === code || row.new.code === code) &&
      words.every((word) => row.topic.toLowerCase().includes(word)),
  );
}

/**
 * Which set of laws governs an incident on `date` ('YYYY-MM-DD').
 * BNS s.358 keeps the IPC for acts done before 1 July 2024, and BNSS s.531
 * keeps the CrPC for investigations and trials already pending on that date.
 */
export const lawsForIncidentDate = (date) => (date < NEW_LAWS_START ? 'old' : 'new');

/** The table as plain lines, for the chat prompt. */
export const equivalentsAsText = () =>
  LAW_EQUIVALENTS.map(({ old, new: replacement, topic }) => `${old.code} ${old.section} = ${replacement.code} ${replacement.section}: ${topic}`).join('\n');
