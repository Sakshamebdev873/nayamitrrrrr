import { FaChild, FaFemale, FaHandHoldingHeart, FaPeopleCarry, FaUsers } from 'react-icons/fa';

// Helplines, official websites and safety tips shown on the Safety Hub page.

export const HELPLINES = [
  { label: 'National Emergency', number: '112' },
  { label: 'Police', number: '100' },
  { label: 'Women Helpline', number: '1091' },
  { label: 'Childline', number: '1098' },
  { label: 'Senior Citizens (Elderline)', number: '14567' },
  { label: 'Cyber Crime', number: '1930' },
  { label: 'Mental Health (Kiran)', number: '1800-599-0019' },
];

export const WEB_LINKS = [
  { label: 'Cyber Crime Reporting', href: 'https://cybercrime.gov.in' },
  { label: 'National Commission for Women', href: 'https://ncw.nic.in' },
  { label: 'Childline India Foundation', href: 'https://www.childlineindia.org' },
  { label: 'Human Rights Complaint (NHRC)', href: 'https://nhrc.nic.in/complaints' },
  { label: 'Ministry of Home Affairs', href: 'https://www.mha.gov.in' },
  { label: 'Consumer Complaints', href: 'https://consumerhelpline.gov.in' },
];

export const QUICK_TIPS = [
  'Keep emergency contacts on speed dial.',
  'Share your live location with trusted contacts while travelling alone.',
  'Stay updated on new scams via government or verified channels.',
];

// Each group links to the authority responsible for it.
export const SAFETY_GROUPS = [
  {
    key: 'women',
    title: "Women's Safety",
    link: 'https://ncw.nic.in',
    helpline: '1091',
    icon: FaFemale,
    tone: 'bg-pink-100 text-pink-600',
    tips: [
      'Avoid isolated areas at night.',
      'Use verified ride-sharing apps with tracking.',
      'Carry a personal safety alarm or pepper spray.',
      'Keep emergency contacts on speed dial.',
      'Be aware of surroundings and trust your instincts.',
    ],
  },
  {
    key: 'children',
    title: 'Child Safety',
    link: 'https://ncpcr.gov.in',
    helpline: '1098',
    icon: FaChild,
    tone: 'bg-yellow-100 text-yellow-600',
    tips: [
      "Teach children about 'stranger danger'.",
      'Monitor internet usage and use parental controls.',
      'Ensure safe pickup and drop from school.',
      'Teach them emergency contact numbers.',
      'Use child locks and safety gates at home.',
    ],
  },
  {
    key: 'elderly',
    title: 'Elderly Safety',
    link: 'https://socialjustice.gov.in',
    helpline: '14567',
    icon: FaHandHoldingHeart,
    tone: 'bg-green-100 text-green-600',
    tips: [
      'Install handrails and non-slip mats at home.',
      'Ensure regular medical check-ups.',
      'Avoid keeping large amounts of cash at home.',
      'Keep emergency numbers nearby.',
      'Learn to recognise common frauds and scams.',
    ],
  },
  {
    key: 'everyone',
    title: 'General Safety for All',
    link: 'https://112.gov.in',
    helpline: '112',
    icon: FaUsers,
    tone: 'bg-blue-100 text-blue-600',
    tips: [
      'Stay informed about local safety alerts.',
      'Practise digital safety and privacy online.',
      'Know self-defence basics.',
      'Report harassment and abuse immediately.',
      'Be respectful and promote inclusivity.',
    ],
  },
  {
    key: 'communities',
    title: 'Ethnic & Minority Communities',
    link: 'https://ncm.gov.in',
    helpline: '011-24364271',
    icon: FaPeopleCarry,
    tone: 'bg-violet-100 text-violet-600',
    tips: [
      'Report discrimination or hate speech promptly.',
      'Join local community support groups.',
      'Teach children about their rights.',
      'Seek legal support if treated unfairly.',
      'Preserve cultural identity with confidence.',
    ],
  },
];
