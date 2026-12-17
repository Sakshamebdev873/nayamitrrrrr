import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowRightLeft, CalendarDays, Search } from 'lucide-react';
import { Field, INPUT_CLASS } from '@/components/ui/Field';
import { PageHeader } from '@/components/ui/PageHeader';
import { Reveal } from '@/components/ui/Reveal';
import { EASE } from '@/constants/motion';
import { EYEBROW_CLASS } from '@/constants/styles';
import { LAW_CODES, LAW_EQUIVALENTS, findEquivalents, lawsForIncidentDate } from '@/data/lawEquivalents';
import { formatDate, isValidDateString, todayString } from '@/utils/deadlines';

const EXAMPLES = ['420', '498A', '302', 'FIR', 'bail', 'theft'];

const GROUPS = [
  { title: 'Crimes', code: 'IPC' },
  { title: 'Police and court procedure', code: 'CrPC' },
  { title: 'Evidence', code: 'IEA' },
];

const sectionLabel = ({ code, section }) => `${code === 'IEA' ? 'Evidence Act' : code} ${section}`;

function EquivalentRows({ rows }) {
  return (
    <ul className="m-0 flex list-none flex-col divide-y divide-gray-100 p-0">
      {rows.map((row) => (
        <li
          key={`${row.old.code}-${row.old.section}`}
          className="grid grid-cols-[1fr_auto_1fr] items-center gap-x-3 gap-y-1 px-5 py-3.5 sm:grid-cols-[minmax(0,2fr)_7rem_auto_7rem]"
        >
          <span className="col-span-3 text-[15px] text-gray-700 sm:col-span-1">{row.topic}</span>
          <span className="text-sm font-semibold text-gray-500 tabular-nums">{sectionLabel(row.old)}</span>
          <ArrowRight className="h-4 w-4 text-blue-500" aria-label="is now" />
          <span className="text-sm font-bold text-blue-700 tabular-nums">{sectionLabel(row.new)}</span>
        </li>
      ))}
    </ul>
  );
}

function IncidentDateCheck() {
  const [date, setDate] = useState('');
  const valid = isValidDateString(date);
  const laws = valid ? lawsForIncidentDate(date) : null;

  return (
    <div className="flex flex-col gap-4 rounded-2xl bg-blue-100 p-6 md:p-7">
      <div className="flex flex-col gap-1">
        <h2 className="m-0 flex items-center gap-2 text-lg font-bold text-blue-800">
          <CalendarDays className="h-5 w-5" aria-hidden="true" />
          Which law applies to you?
        </h2>
        <p className="m-0 text-[15px] text-gray-700">It depends on when the incident happened, not on when you go to the police.</p>
      </div>
      <Field type="date" label="Date of the incident" value={date} max={todayString()} onChange={(e) => setDate(e.target.value)} />
      {laws && (
        <motion.p
          key={laws}
          className="m-0 rounded-xl bg-white p-4 text-[15px] leading-relaxed text-gray-700"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: EASE }}
          aria-live="polite"
        >
          {laws === 'old' ? (
            <>
              <strong className="text-gray-800">The old IPC applies to the crime</strong> on {formatDate(date)}, because it
              happened before 1 July 2024 (BNS Section 358). A case already registered or in court before that date
              usually continues under the old CrPC too (BNSS Section 531). A case started after it follows the BNSS.
            </>
          ) : (
            <>
              <strong className="text-gray-800">The new laws apply</strong> to an incident on {formatDate(date)}: the BNS
              for the crime, the BNSS for police and court procedure, and the BSA for evidence.
            </>
          )}
        </motion.p>
      )}
    </div>
  );
}

export default function OldNewLawsPage() {
  const [query, setQuery] = useState('');
  const results = query.trim() ? findEquivalents(query) : null;

  return (
    <>
      <PageHeader
        eyebrow="Old and New Laws"
        title="Find the new section for an old one"
        icon={ArrowRightLeft}
        width="max-w-3xl"
        description="On 1 July 2024 the IPC, CrPC and Evidence Act were replaced by the BNS, BNSS and BSA. Every section got a new number. Search an old number like 420 to see the new one, or the other way round."
      />

      <section className="px-5 py-12 md:px-[60px] md:py-16">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
          <div className="flex flex-col gap-3">
            <label htmlFor="law-search" className="text-base font-bold text-gray-800">
              Section number or topic
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-gray-400" aria-hidden="true" />
              <input
                id="law-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. IPC 420, 498A, BNS 318, cheating"
                autoComplete="off"
                className={`${INPUT_CLASS} py-3 pl-11 text-base`}
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {EXAMPLES.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => setQuery(example)}
                  className="rounded-full bg-gray-100 px-3.5 py-1.5 text-sm font-medium text-gray-700 transition-colors hover:bg-blue-100"
                >
                  {example}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl bg-white shadow-[0_20px_50px_rgba(30,64,175,0.14)] ring-1 ring-gray-100" aria-live="polite">
            {results === null ? (
              GROUPS.map(({ title, code }) => (
                <section key={code} aria-label={title}>
                  <h2 className="m-0 border-b border-gray-200 bg-gray-100 px-5 py-3 text-sm font-bold text-gray-700">
                    {title}: {LAW_CODES[code].name} → {LAW_CODES[LAW_CODES[code].replacedBy].name}
                  </h2>
                  <EquivalentRows rows={LAW_EQUIVALENTS.filter((row) => row.old.code === code)} />
                </section>
              ))
            ) : results.length > 0 ? (
              <EquivalentRows rows={results} />
            ) : (
              <p className="m-0 p-6 text-[15px] leading-relaxed text-gray-600">
                That section is not in this list yet. This list has only the sections people ask about most, each
                checked against the official text. For any other section, check India Code (indiacode.nic.in) or ask
                free legal aid on 15100.
              </p>
            )}
          </div>

          <IncidentDateCheck />

          <Reveal className="flex flex-col gap-2 rounded-2xl bg-gray-100 p-6 text-sm leading-relaxed text-gray-600">
            <span className={EYEBROW_CLASS}>Good to know</span>
            <p className="m-0">
              A new section is not always word-for-word the same as the old one: some punishments and definitions
              changed. Read the new section itself before you rely on it.
            </p>
          </Reveal>
        </div>
      </section>
    </>
  );
}
