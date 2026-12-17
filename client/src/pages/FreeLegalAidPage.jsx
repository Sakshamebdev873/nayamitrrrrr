import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, Download, ExternalLink, FileText, Landmark, MapPin, Phone, Scale } from 'lucide-react';
import { toast } from 'sonner';
import { Field } from '@/components/ui/Field';
import { PageHeader } from '@/components/ui/PageHeader';
import { Reveal } from '@/components/ui/Reveal';
import { EASE } from '@/constants/motion';
import { ROUTES } from '@/constants/routes';
import { EYEBROW_CLASS } from '@/constants/styles';
import {
  DOCUMENTS_TO_CARRY,
  INCOME_CATEGORY,
  LEGAL_AID_CATEGORIES,
  LEGAL_AID_CONTACTS,
  LEGAL_AID_COVERS,
  buildLegalAidApplication,
  checkEligibility,
} from '@/data/legalAid';

const CARD_CLASS = 'rounded-2xl bg-white shadow-[0_20px_50px_rgba(30,64,175,0.14)] ring-1 ring-gray-100';

const RESULT_COPY = {
  eligible: {
    title: 'You are entitled to free legal services',
    text: 'The law says the government must give you legal help free of cost. You do not need to prove your income.',
  },
  'check-income': {
    title: 'You may be entitled: it depends on your income',
    text: 'Each state sets its own yearly income limit, and it changes from time to time. Call 15100 or ask your District Legal Services Authority (DLSA) for the current limit in your state.',
  },
  'not-listed': {
    title: 'None of these groups apply, but you can still get advice',
    text: 'Tele-Law gives advice from a panel lawyer by phone or video. Some states also cover more people than the national list, so it is still worth asking your DLSA.',
  },
};

function CheckList({ items, selected, onToggle }) {
  return (
    <ul className="m-0 flex list-none flex-col gap-1 p-0">
      {items.map(({ id, label }) => (
        <li key={id}>
          <label className="flex cursor-pointer items-start gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-blue-50">
            <input
              type="checkbox"
              checked={selected.has(id)}
              onChange={() => onToggle(id)}
              className="mt-0.5 h-5 w-5 shrink-0 accent-blue-600"
            />
            <span className="text-[15px] leading-snug text-gray-700">{label}</span>
          </label>
        </li>
      ))}
    </ul>
  );
}

function ContactButtons() {
  return (
    <div className="flex flex-wrap gap-2.5">
      {LEGAL_AID_CONTACTS.map(({ id, phone, shortName }) => (
        <a
          key={id}
          href={`tel:${phone}`}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-white transition-colors hover:bg-blue-700"
        >
          <Phone className="h-4 w-4" aria-hidden="true" />
          Call {shortName} {phone}
        </a>
      ))}
      <Link
        to={ROUTES.nearbyHelp}
        className="inline-flex items-center gap-2 rounded-xl bg-blue-100 px-4 py-2.5 text-sm font-semibold text-blue-800 transition-colors hover:bg-blue-200"
      >
        <MapPin className="h-4 w-4" aria-hidden="true" />
        Find your district court
      </Link>
    </div>
  );
}

function ApplicationBuilder({ matched }) {
  const [form, setForm] = useState({ name: '', district: '', phone: '', address: '', problem: '' });
  const [copied, setCopied] = useState(false);
  const text = buildLegalAidApplication({ ...form, matched });
  const update = (field) => (e) => setForm((current) => ({ ...current, [field]: e.target.value }));

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Could not copy. Select the text and copy it instead.');
    }
  };

  const handleDownload = () => {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    Object.assign(document.createElement('a'), { href: url, download: 'legal-aid-application.txt' }).click();
    URL.revokeObjectURL(url);
  };

  return (
    <section aria-labelledby="application-heading" className={`${CARD_CLASS} flex flex-col gap-5 p-6 md:p-8`}>
      <div className="flex flex-col gap-1">
        <h2 id="application-heading" className="m-0 flex items-center gap-2 text-xl font-bold text-gray-800">
          <FileText className="h-5 w-5 text-blue-600" aria-hidden="true" />
          Your application, ready to print
        </h2>
        <p className="m-0 text-[15px] text-gray-600">
          Fill in what you can. Anything left empty becomes a blank to write in by hand. It is made in your browser and
          not sent anywhere.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Your name" value={form.name} onChange={update('name')} autoComplete="name" maxLength={80} />
        <Field label="Your district" value={form.district} onChange={update('district')} maxLength={60} />
        <Field label="Phone" type="tel" value={form.phone} onChange={update('phone')} autoComplete="tel" maxLength={15} />
        <Field label="Address" value={form.address} onChange={update('address')} autoComplete="street-address" maxLength={200} />
      </div>
      <Field
        as="textarea"
        label="Your problem, in a few lines"
        value={form.problem}
        onChange={update('problem')}
        rows={4}
        maxLength={1200}
        placeholder="e.g. My employer has not paid my salary for three months and has stopped answering my calls."
        hint="Don't include Aadhaar, bank or card numbers."
      />
      <pre className="m-0 max-h-80 overflow-auto rounded-xl bg-gray-100 p-4 font-sans text-sm leading-relaxed whitespace-pre-wrap text-gray-700">
        {text}
      </pre>
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
        >
          {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
          {copied ? 'Copied' : 'Copy application'}
        </button>
        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-100 px-4 py-2.5 text-sm font-semibold text-blue-800 transition-colors hover:bg-blue-200"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Download
        </button>
      </div>
    </section>
  );
}

function BulletList({ title, items }) {
  return (
    <div className="flex flex-col gap-3">
      <h2 className="m-0 text-lg font-bold text-gray-800">{title}</h2>
      <ul className="m-0 flex list-none flex-col gap-2.5 p-0 text-[15px] leading-relaxed text-gray-600">
        {items.map((item) => (
          <li key={item} className="flex gap-2.5">
            <Check className="mt-1 h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function FreeLegalAidPage() {
  const [selected, setSelected] = useState(() => new Set());
  const [result, setResult] = useState(null);
  const resultRef = useRef(null);

  useEffect(() => {
    if (result) resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [result]);

  const toggle = (id) =>
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const handleCheck = (e) => {
    e.preventDefault();
    setResult({ ...checkEligibility([...selected]), at: Date.now() });
  };

  const copy = result && RESULT_COPY[result.status];

  return (
    <>
      <PageHeader
        eyebrow="Free Legal Aid"
        title="You may be entitled to a free lawyer"
        icon={Landmark}
        width="max-w-3xl"
        description="Most Indians qualify for free legal help from the government, but very few ask for it. Tick what applies to you. The answer follows Section 12 of the Legal Services Authorities Act, 1987."
      />

      <section className="px-5 py-12 md:px-[60px] md:py-16">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
          <form onSubmit={handleCheck} className={`${CARD_CLASS} flex flex-col gap-4 p-6 md:p-8`}>
            <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
              <legend className="mb-2 text-base font-bold text-gray-800">Does any of this apply to you?</legend>
              <CheckList items={LEGAL_AID_CATEGORIES} selected={selected} onToggle={toggle} />
            </fieldset>
            <fieldset className="m-0 flex flex-col gap-2 border-0 border-t border-gray-100 p-0 pt-4">
              <legend className="sr-only">Income</legend>
              <CheckList items={[INCOME_CATEGORY]} selected={selected} onToggle={toggle} />
            </fieldset>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-sm text-gray-500">Tick none if nothing applies.</span>
              <motion.button
                type="submit"
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center gap-2.5 rounded-xl bg-blue-600 px-7 py-3 font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
              >
                <Scale className="h-5 w-5" aria-hidden="true" />
                Check if I qualify
              </motion.button>
            </div>
          </form>

          <AnimatePresence mode="wait">
            {result && (
              <motion.div
                key={result.at}
                ref={resultRef}
                className="flex scroll-mt-24 flex-col gap-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: EASE }}
              >
                <div className="flex flex-col gap-4 rounded-2xl bg-blue-100 p-6 md:p-7" aria-live="polite">
                  <div className="flex flex-col gap-1.5">
                    <h2 className="m-0 text-xl font-bold text-blue-800">{copy.title}</h2>
                    <p className="m-0 text-[15px] leading-relaxed text-gray-700">{copy.text}</p>
                    {result.matched.length > 0 && (
                      <ul className="m-0 mt-1 flex list-none flex-col gap-1 p-0 text-sm text-gray-600">
                        {result.matched.map((category) => (
                          <li key={category.id}>
                            {category.label}: <span className="font-semibold">Section {category.clause}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <ContactButtons />
                  <p className="m-0 text-sm text-gray-600">
                    Or go to the DLSA office, usually in your district court complex, or apply online on the{' '}
                    <a
                      href="https://nalsa.gov.in/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:text-blue-800"
                    >
                      NALSA website
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                    .
                  </p>
                </div>

                {result.status !== 'not-listed' && <ApplicationBuilder matched={result.matched} />}
              </motion.div>
            )}
          </AnimatePresence>

          <Reveal className="grid grid-cols-1 gap-8 rounded-2xl bg-gray-100 p-6 md:grid-cols-2 md:p-8">
            <BulletList title="What free legal aid covers" items={LEGAL_AID_COVERS} />
            <BulletList title="What to take with you" items={DOCUMENTS_TO_CARRY} />
          </Reveal>

          <p className="m-0 text-sm leading-relaxed text-gray-500">
            <span className={`${EYEBROW_CLASS} mr-2`}>Note</span>
            This is general information, not legal advice. The final decision on legal aid is made by the Legal
            Services Authority.
          </p>
        </div>
      </section>
    </>
  );
}
