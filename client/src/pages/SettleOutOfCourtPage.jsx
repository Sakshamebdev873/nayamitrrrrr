import { useEffect, useRef, useState } from 'react';
import { Form, useActionData, useNavigation } from 'react-router';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, Handshake, Lightbulb, RotateCw, Scale } from 'lucide-react';
import { toast } from 'sonner';
import apiClient from '@/api/apiClient';
import { getErrorMessage } from '@/utils/getErrorMessage';
import { Field } from '@/components/ui/Field';
import { Markdown } from '@/components/ui/Markdown';
import { PageHeader } from '@/components/ui/PageHeader';
import { Reveal, Stagger, StaggerItem } from '@/components/ui/Reveal';
import { EASE } from '@/constants/motion';
import { EYEBROW_CLASS } from '@/constants/styles';
import { DISPUTE_CATEGORIES, MAX_DISPUTE_LENGTH, RESOLUTION_METHODS } from '@/data/disputeResolution';

export const action = async ({ request }) => {
  const data = Object.fromEntries(await request.formData());
  try {
    const res = await apiClient.post('/dispute', data);
    return { answer: res.data.aiResponse, submittedAt: Date.now() };
  } catch (error) {
    return { error: getErrorMessage(error, 'Could not analyse your dispute. Please try again.') };
  }
};

function MethodCard({ title, tagline, points, law, bestFor }) {
  return (
    <StaggerItem className="flex h-full flex-col gap-4 rounded-2xl border-2 border-transparent bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-[0_8px_20px_rgba(30,64,175,0.12)]">
      <div className="flex flex-col gap-1">
        <span className="text-xs font-semibold tracking-[0.12em] text-blue-600 uppercase">{tagline}</span>
        <h3 className="m-0 text-xl font-bold text-gray-800">{title}</h3>
      </div>
      <ul className="m-0 flex list-none flex-col gap-2.5 p-0 text-[15px] leading-relaxed text-gray-600">
        {points.map((point) => (
          <li key={point} className="flex gap-2.5">
            <Check className="mt-1 h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
            <span>{point}</span>
          </li>
        ))}
      </ul>
      <div className="mt-auto flex flex-col gap-1 border-t border-gray-100 pt-4 text-sm">
        <span className="text-gray-500">
          <strong className="font-semibold text-gray-700">Good for:</strong> {bestFor}
        </span>
        <span className="flex items-center gap-1.5 text-gray-500">
          <Scale className="h-3.5 w-3.5" aria-hidden="true" />
          {law}
        </span>
      </div>
    </StaggerItem>
  );
}

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Could not copy. Select the text and copy it instead.');
    }
  };
  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-100"
    >
      {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
}

export default function SettleOutOfCourtPage() {
  const result = useActionData();
  const navigation = useNavigation();
  const resultRef = useRef(null);
  const [details, setDetails] = useState('');
  const isSubmitting = navigation.state === 'submitting';
  const remaining = MAX_DISPUTE_LENGTH - details.length;

  // Bring the answer into view when it arrives (the form is above it).
  useEffect(() => {
    if (result?.answer) resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [result]);

  return (
    <>
      <PageHeader
        eyebrow="Settle Out of Court"
        title="Resolve a dispute without a long court case"
        icon={Handshake}
        description="Many disputes can be settled faster and cheaper through Lok Adalat, mediation or arbitration. Learn the options, then describe your dispute to see which ones fit."
      />

      {/* The options */}
      <section className="bg-blue-50 px-5 py-12 md:px-[60px] md:py-16">
        <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-8">
          <Reveal className="flex flex-col gap-2">
            <span className={EYEBROW_CLASS}>Your options</span>
            <h2 className="m-0 text-[26px] font-extrabold tracking-[-0.02em] text-gray-800 md:text-[32px]">
              Four ways to settle outside a trial
            </h2>
          </Reveal>
          <Stagger className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {RESOLUTION_METHODS.map((method) => (
              <MethodCard key={method.id} {...method} />
            ))}
          </Stagger>
        </div>
      </section>

      {/* The analysis */}
      <section className="px-5 py-12 md:px-[60px] md:py-16">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
          <Reveal className="flex flex-col gap-2">
            <span className={EYEBROW_CLASS}>Check your dispute</span>
            <h2 className="m-0 text-[26px] font-extrabold tracking-[-0.02em] text-gray-800 md:text-[32px]">
              Which option suits you?
            </h2>
            <p className="m-0 text-base leading-relaxed text-gray-600">
              Describe what happened. You will get a plain-language view of your options and the first steps to take.
            </p>
          </Reveal>

          <Form
            method="post"
            className="flex flex-col gap-5 rounded-2xl bg-white p-6 shadow-[0_20px_50px_rgba(30,64,175,0.14)] ring-1 ring-gray-100 md:p-8"
          >
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Field as="select" label="Type of dispute" name="category" defaultValue="" required>
                <option value="" disabled>
                  Select…
                </option>
                {DISPUTE_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </Field>
              <Field as="select" label="Answer in" name="language" defaultValue="English">
                <option value="English">English</option>
                <option value="Hindi">Hindi (हिन्दी)</option>
              </Field>
            </div>
            <Field
              as="textarea"
              label="What happened?"
              name="details"
              required
              rows={6}
              maxLength={MAX_DISPUTE_LENGTH}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="e.g. My landlord has not returned my ₹40,000 security deposit for three months after I moved out. He says the walls need painting, but the flat was in good condition."
              hint={`Who is involved, what you want, and what has happened so far. Don't include Aadhaar, bank or card numbers. ${remaining.toLocaleString('en-IN')} characters left.`}
            />
            <div className="flex justify-end">
              <motion.button
                type="submit"
                disabled={isSubmitting || !details.trim()}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center gap-2.5 rounded-xl bg-blue-600 px-7 py-3 font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
              >
                {isSubmitting ? (
                  <RotateCw className="h-5 w-5 animate-spin" aria-hidden="true" />
                ) : (
                  <Lightbulb className="h-5 w-5" aria-hidden="true" />
                )}
                {isSubmitting ? 'Analysing…' : 'Show my options'}
              </motion.button>
            </div>
          </Form>

          <AnimatePresence mode="wait">
            {result?.error && !isSubmitting && (
              <motion.p
                key="error"
                role="alert"
                className="m-0 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                {result.error}
              </motion.p>
            )}
            {result?.answer && (
              <motion.div
                key={result.submittedAt}
                ref={resultRef}
                className="scroll-mt-24 overflow-hidden rounded-2xl bg-white shadow-[0_20px_50px_rgba(30,64,175,0.14)] ring-1 ring-gray-100"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: isSubmitting ? 0.5 : 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: EASE }}
              >
                <div className="flex items-center justify-between gap-3 border-b border-gray-200 bg-gray-100 px-5 py-4">
                  <h2 className="m-0 text-lg font-bold text-gray-800">Your options</h2>
                  <CopyButton text={result.answer} />
                </div>
                <div className="p-6 text-gray-700 md:p-8" aria-live="polite">
                  <Markdown>{result.answer}</Markdown>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </>
  );
}
