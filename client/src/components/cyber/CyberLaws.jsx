import { Gavel, Link as LinkIcon, ShieldAlert, UserX } from 'lucide-react';
import { Reveal, Stagger, StaggerItem } from '@/components/ui/Reveal';

const SECTIONS = [
  { section: '65', text: 'Tampering with computer source documents.', tone: 'border-blue-500' },
  { section: '66', text: 'Hacking and unauthorised access to data or systems.', tone: 'border-blue-500' },
  { section: '66C', text: 'Identity theft using a password or digital signature.', tone: 'border-yellow-500', icon: ShieldAlert },
  { section: '66D', text: 'Phishing or online cheating by impersonation.', tone: 'border-red-500', icon: UserX },
  { section: '67', text: 'Publishing or transmitting obscene material electronically.', tone: 'border-pink-500' },
  { section: '72', text: 'Breach of confidentiality and privacy.', tone: 'border-violet-500' },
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
        {SECTIONS.map(({ section, text, tone, icon: Icon }) => (
          <StaggerItem
            as="li"
            key={section}
            className={`flex items-start gap-2.5 rounded-lg border-l-4 bg-gray-50 p-3 text-[15px] text-gray-700 transition-transform duration-200 hover:translate-x-1 ${tone}`}
          >
            {Icon && <Icon className="mt-0.5 h-4 w-4 shrink-0 text-gray-500" aria-hidden="true" />}
            <span>
              <span className="font-semibold text-gray-800">Section {section}:</span> {text}
            </span>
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
