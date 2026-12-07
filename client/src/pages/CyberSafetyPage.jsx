import { AlertTriangle, Eye, FileWarning, Globe, Lock, Phone, ShieldAlert, ShieldCheck, WifiOff } from 'lucide-react';
import { EYEBROW_CLASS } from '@/constants/styles';
import { PageHeader } from '@/components/ui/PageHeader';
import { Reveal, Stagger, StaggerItem } from '@/components/ui/Reveal';
import { CyberLaws } from '@/components/cyber/CyberLaws';
import { CyberCrimeStats } from '@/components/cyber/CyberCrimeStats';
import { ThreatSimulator } from '@/components/cyber/ThreatSimulator';
import { AwarenessQuiz } from '@/components/cyber/AwarenessQuiz';
import { CyberTools } from '@/components/cyber/CyberTools';

const INSIGHTS = [
  { icon: AlertTriangle, tone: 'text-red-500', text: 'Phishing attacks account for nearly 40% of reported incidents.' },
  { icon: ShieldAlert, tone: 'text-yellow-500', text: 'Ransomware attacks have increased by 25% in the last year.' },
  { icon: Globe, tone: 'text-blue-500', text: 'Government initiatives are focusing on cybersecurity awareness.' },
  { icon: WifiOff, tone: 'text-pink-500', text: 'Remote work has contributed to a rise in cyber vulnerabilities.' },
  { icon: Lock, tone: 'text-violet-500', text: '80% of hacking-related breaches are due to weak or reused passwords.' },
  { icon: FileWarning, tone: 'text-orange-500', text: 'Outdated software, including mobile apps, can be exploited.' },
  { icon: Eye, tone: 'text-cyan-500', text: 'Early reporting increases the chances of identifying and stopping fraud.' },
];

const HEADING_CLASS = 'm-0 text-[28px] font-extrabold leading-tight tracking-[-0.02em] text-gray-800 md:text-[36px]';

function SectionTitle({ eyebrow, title, description }) {
  return (
    <Reveal className="flex flex-col gap-2.5">
      <span className={EYEBROW_CLASS}>{eyebrow}</span>
      <h2 className={HEADING_CLASS}>{title}</h2>
      {description && <p className="m-0 max-w-2xl text-gray-600">{description}</p>}
    </Reveal>
  );
}

export default function CyberSafetyPage() {
  return (
    <>
      <PageHeader
        eyebrow="Cyber Section"
        title="Stay safe online"
        icon={ShieldCheck}
        description="Know the cyber laws that protect you, practise spotting attacks, and find the right tools when something goes wrong."
      >
        <a
          href="tel:1930"
          className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 font-semibold text-white shadow-md transition-colors hover:bg-red-700"
        >
          <Phone className="h-5 w-5" aria-hidden="true" />
          Report fraud: 1930
        </a>
      </PageHeader>

      {/* Law + insights */}
      <section className="px-5 py-14 md:px-[60px] md:py-20">
        <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-10">
          <SectionTitle eyebrow="Know the law" title="Cyber law & IT Act essentials" />
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <CyberLaws />
            <Reveal delay={0.1} className="flex flex-col gap-4 rounded-2xl bg-gray-100 p-6 md:p-8">
              <h3 className="m-0 text-xl font-bold text-gray-800">Did you know?</h3>
              <Stagger as="ul" className="m-0 flex list-none flex-col gap-3 p-0">
                {INSIGHTS.map(({ icon: Icon, tone, text }) => (
                  <StaggerItem as="li" key={text} className="flex items-start gap-3 rounded-xl bg-white p-3.5 text-[15px] text-gray-700">
                    <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${tone}`} aria-hidden="true" />
                    {text}
                  </StaggerItem>
                ))}
                <StaggerItem as="li" className="flex items-start gap-3 rounded-xl bg-blue-600 p-3.5 text-[15px] text-white">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>
                    Report anonymously at{' '}
                    <a
                      href="https://cybercrime.gov.in"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold underline underline-offset-2"
                    >
                      cybercrime.gov.in
                    </a>{' '}
                    or call <strong>1930</strong>.
                  </span>
                </StaggerItem>
              </Stagger>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Analytics */}
      <section className="bg-blue-50 px-5 py-14 md:px-[60px] md:py-20">
        <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-10">
          <SectionTitle
            eyebrow="The numbers"
            title="Cybercrime analytics"
            description="Category-wise breakdown of reported cybercrime in India."
          />
          <CyberCrimeStats />
        </div>
      </section>

      {/* Practice */}
      <section className="px-5 py-14 md:px-[60px] md:py-20">
        <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-10">
          <SectionTitle
            eyebrow="Practice"
            title="Train your instincts"
            description="Work through realistic attack scenarios, then test what you have learned."
          />
          <ThreatSimulator />
          <AwarenessQuiz />
        </div>
      </section>

      {/* Tools */}
      <section className="bg-gray-100 px-5 py-14 md:px-[60px] md:py-20">
        <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-10">
          <SectionTitle
            eyebrow="Tools & resources"
            title="Check before you click"
            description="Free tools to verify links, files, emails and whether your data has leaked."
          />
          <CyberTools />
        </div>
      </section>
    </>
  );
}
