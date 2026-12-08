import { Gavel, Link as LinkIcon } from 'lucide-react';
import { Reveal, Stagger, StaggerItem } from '@/components/ui/Reveal';

const SECTIONS = [
  { section: '65', text: 'Tampering with computer source documents.' },
  { section: '66', text: 'Hacking and unauthorised access to data or systems.' },
  { section: '66C', text: 'Identity theft using a password or digital signature.' },
  { section: '66D', text: 'Phishing or online cheating by impersonation.' },
  { section: '67', text: 'Publishing or transmitting obscene material electronically.' },
  { section: '72', text: 'Breach of confidentiality and privacy.' },
];

export function CyberLaws() {
  return (
    <Reveal className="flex flex-col gap-5 rounded-2xl bg-white p-6 shadow-[0_4px_12px_rgba(0,0,0,0.08)] ring-1 ring-gray-100 md:p-8">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
          <Gavel className="h-5 w-5" aria-hidden="true" />
        </span>
        <h3 className="m-0 text-xl font-bold text-gray-800">Information Technology Act, 2000</h3>
      </div>
      <p className="m-0 leading-relaxed text-gray-700">
        The IT Act lays the foundation for cyber law in India, covering offences related to digital communication, data
        protection and cybercrime.
      </p>
      <Stagger as="ul" className="m-0 flex list-none flex-col gap-2.5 p-0">
        {SECTIONS.map(({ section, text }) => (
          <StaggerItem
            as="li"
            key={section}
            className="flex items-baseline gap-3 rounded-lg bg-gray-50 p-3 text-[15px] text-gray-700"
          >
            <span className="w-14 shrink-0 whitespace-nowrap font-bold text-blue-700 tabular-nums">§ {section}</span>
            <span>{text}</span>
          </StaggerItem>
        ))}
      </Stagger>
      <a
        href="https://www.meity.gov.in/content/information-technology-act"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 self-start font-semibold text-blue-600 underline-offset-2 hover:text-blue-800 hover:underline"
      >
        <LinkIcon className="h-4 w-4" aria-hidden="true" />
        Learn more about the IT Act
      </a>
    </Reveal>
  );
}
