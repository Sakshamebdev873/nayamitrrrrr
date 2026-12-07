import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ClipboardCheck, Copy, RotateCw } from 'lucide-react';
import { toast } from 'sonner';
import apiClient from '@/api/apiClient';
import { Markdown } from '@/components/ui/Markdown';
import { INPUT_CLASS } from '@/components/ui/Field';
import { Reveal, Stagger, StaggerItem } from '@/components/ui/Reveal';
import { EASE } from '@/constants/motion';

const QUESTIONS = [
  'Do you know any two Fundamental Rights under the Indian Constitution?',
  'Have you faced discrimination by gender, caste, religion, or other? Briefly explain.',
  'Have you seen or experienced legal violations (e.g., domestic violence, harassment)? Describe.',
  'Do you know how to file an FIR? List the main steps.',
  'How familiar are you with BNS and BNSS? How do they protect citizens?',
];

const RESOURCES = [
  {
    title: 'Common legal issues',
    tone: 'border-red-400 bg-red-50 text-red-700',
    items: [
      'Discrimination based on gender, caste, or religion',
      'Domestic violence and harassment cases',
      'Unlawful detention or police misconduct',
      'Property and inheritance disputes',
    ],
  },
  {
    title: 'Legal resources',
    tone: 'border-green-500 bg-green-50 text-green-700',
    items: [
      'National Legal Services Authority (NALSA): 15100',
      'National Commission for Women: 7827-170-170',
      'National Human Rights Commission: 14433',
      'State Legal Services Authorities (SLSA)',
    ],
  },
];

function AwarenessMeter({ risk }) {
  // The API reports a *risk* score (higher = more urgent); show awareness as its inverse.
  const value = Number(risk);
  if (!Number.isFinite(value)) {
    return <p className="m-0 text-sm text-gray-600">We couldn&apos;t estimate an awareness score from these answers.</p>;
  }
  const awareness = Math.max(0, Math.min(100, 100 - value));
  const color = value >= 70 ? 'bg-red-500' : value >= 40 ? 'bg-yellow-500' : 'bg-green-500';

  return (
    <div>
      <div
        className="h-4 w-full overflow-hidden rounded-full bg-gray-200"
        role="meter"
        aria-label="Legal awareness"
        aria-valuenow={awareness}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <motion.div
          className={`h-4 rounded-full ${color}`}
          initial={{ width: 0 }}
          animate={{ width: `${awareness}%` }}
          transition={{ duration: 1.2, ease: EASE }}
        />
      </div>
      <p className="m-0 mt-1.5 text-right text-sm text-gray-600">{awareness}% awareness detected</p>
    </div>
  );
}

function Results({ result }) {
  const [copied, setCopied] = useState(false);

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(result.nyayaPrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Could not copy to clipboard');
    }
  };

  if (result.error) {
    return (
      <div className="rounded-xl border-l-4 border-red-500 bg-red-50 p-5">
        <h3 className="m-0 mb-2 text-xl font-bold text-red-700">{result.error}</h3>
        <p className="m-0 text-gray-700">
          <strong>Helpline:</strong> {result.fallbackHelpline}
        </p>
        <p className="m-0 mt-1 text-gray-700">{result.suggestion}</p>
      </div>
    );
  }

  return (
    <Stagger className="flex flex-col gap-6">
      <StaggerItem>
        <h3 className="m-0 mb-2 text-2xl font-bold text-gray-800">Your results</h3>
        <p className="m-0 text-gray-700">{result.summary}</p>
      </StaggerItem>
      <StaggerItem className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-xl bg-blue-50 p-4">
          <h4 className="m-0 mb-1.5 font-semibold text-gray-800">Helpline</h4>
          <p className="m-0 text-blue-700">{result.helpline}</p>
        </div>
        <div className="rounded-xl bg-green-50 p-4">
          <h4 className="m-0 mb-1.5 font-semibold text-gray-800">Next step</h4>
          <p className="m-0 text-green-700">{result.nextStep}</p>
        </div>
      </StaggerItem>
      <StaggerItem>
        <h4 className="m-0 mb-2 font-semibold text-gray-800">Awareness</h4>
        <AwarenessMeter risk={result.awarenessPercentage} />
      </StaggerItem>
      <StaggerItem>
        <h4 className="m-0 mb-2 font-semibold text-gray-800">Reasoning</h4>
        <Markdown>{result.reasoning}</Markdown>
      </StaggerItem>
      <StaggerItem className="rounded-xl border-l-4 border-blue-500 bg-blue-50 p-4">
        <h4 className="m-0 mb-2 font-semibold text-gray-800">Ask Nyay Mitra</h4>
        <div className="flex items-start gap-3 rounded-lg bg-white p-3 ring-1 ring-blue-100">
          <code className="flex-1 text-sm break-words text-blue-800">{result.nyayaPrompt}</code>
          <button
            type="button"
            onClick={handleCopyPrompt}
            aria-label="Copy prompt"
            className="shrink-0 rounded-md p-1.5 text-blue-600 transition-colors hover:bg-blue-50"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          </button>
        </div>
        <p className="m-0 mt-2 text-sm text-gray-600">Paste this into the Legal Assistant for detailed guidance.</p>
      </StaggerItem>
      <StaggerItem className="rounded-xl border-l-4 border-green-500 bg-green-50 p-5">
        <h4 className="m-0 mb-2 text-lg font-semibold text-gray-800">Recommendation</h4>
        <Markdown className="text-green-900">{result.fullAnalysis}</Markdown>
      </StaggerItem>
    </Stagger>
  );
}

export default function SurveyPage() {
  const [answers, setAnswers] = useState(() => QUESTIONS.map(() => ''));
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const resultRef = useRef(null);
  const answered = answers.filter((a) => a.trim()).length;

  // Bring the results into view once they arrive.
  useEffect(() => {
    if (result) resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [result]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (answered !== QUESTIONS.length) {
      toast.error('Please answer all 5 questions before submitting.');
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await apiClient.post('/submitSurvey', { responses: answers.map((a) => a.trim()) });
      setResult(data);
    } catch {
      setResult({
        error: 'Analysis failed',
        fallbackHelpline: 'National Commission for Women: 7827-170-170',
        suggestion: 'Please try again or contact the helpline directly.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="bg-gray-100 px-5 py-12 md:px-[60px] md:py-16">
        <div className="mx-auto grid w-full max-w-[1320px] grid-cols-1 items-center gap-10 lg:grid-cols-2">
          <motion.div
            className="flex flex-col gap-4"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <span className="text-[13px] font-semibold tracking-[0.14em] text-blue-600 uppercase">Legal awareness survey</span>
            <h1 className="m-0 text-[32px] font-extrabold leading-tight tracking-[-0.02em] text-gray-800 md:text-[44px]">
              Understand your legal rights
            </h1>
            <p className="m-0 max-w-xl text-base leading-relaxed text-gray-600 md:text-lg">
              Our AI-powered survey helps you identify potential legal issues and gives personalised guidance on
              protecting your rights.
            </p>
          </motion.div>
          <motion.img
            src="https://plus.unsplash.com/premium_vector-1683141046588-e7d469b8d507?q=80&w=1200&auto=format&fit=crop"
            alt=""
            className="w-full max-w-lg justify-self-center rounded-2xl"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
          />
        </div>
      </section>

      <section className="px-5 py-12 md:px-[60px] md:py-16">
        <div className="mx-auto flex w-full max-w-4xl flex-col gap-10">
          <Reveal
            as="form"
            onSubmit={handleSubmit}
            className="flex flex-col gap-6 rounded-2xl bg-white p-6 shadow-[0_20px_50px_rgba(30,64,175,0.12)] ring-1 ring-gray-100 md:p-8"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="m-0 text-2xl font-bold text-gray-800">Your answers</h2>
              <span className="text-sm font-medium text-gray-600">
                {answered} of {QUESTIONS.length} answered
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-gray-200" aria-hidden="true">
              <motion.div
                className="h-full rounded-full bg-blue-500"
                animate={{ width: `${(answered / QUESTIONS.length) * 100}%` }}
                transition={{ duration: 0.4, ease: EASE }}
              />
            </div>

            <ol className="m-0 flex list-none flex-col gap-5 p-0">
              {QUESTIONS.map((question, index) => (
                <li key={question} className="flex flex-col gap-2">
                  <label htmlFor={`q${index}`} className="flex gap-3 font-medium text-gray-800">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold transition-colors ${
                        answers[index].trim() ? 'bg-blue-600 text-white' : 'bg-blue-100 text-blue-700'
                      }`}
                    >
                      {answers[index].trim() ? <Check className="h-4 w-4" /> : index + 1}
                    </span>
                    {question}
                  </label>
                  <textarea
                    id={`q${index}`}
                    rows={3}
                    value={answers[index]}
                    onChange={(e) =>
                      setAnswers((prev) => prev.map((a, i) => (i === index ? e.target.value : a)))
                    }
                    placeholder="Type your answer here…"
                    className={`${INPUT_CLASS} resize-y sm:ml-10 sm:w-[calc(100%-2.5rem)]`}
                    required
                  />
                </li>
              ))}
            </ol>

            <motion.button
              type="submit"
              disabled={submitting}
              whileTap={{ scale: 0.98 }}
              className="inline-flex items-center justify-center gap-2 self-center rounded-xl bg-blue-600 px-8 py-3 font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-wait disabled:bg-blue-400"
            >
              {submitting ? <RotateCw className="h-4 w-4 animate-spin" /> : <ClipboardCheck className="h-4 w-4" />}
              {submitting ? 'Analyzing responses…' : 'Submit responses'}
            </motion.button>
          </Reveal>

          <AnimatePresence>
            {result && (
              <motion.div
                ref={resultRef}
                className="scroll-mt-24 rounded-2xl bg-white p-6 shadow-[0_20px_50px_rgba(30,64,175,0.12)] ring-1 ring-gray-100 md:p-8"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: EASE }}
              >
                <Results result={result} />
              </motion.div>
            )}
          </AnimatePresence>

          <Stagger className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {RESOURCES.map((block) => (
              <StaggerItem key={block.title} className={`rounded-2xl border-l-4 p-6 ${block.tone}`}>
                <h3 className="m-0 mb-3 text-xl font-semibold">{block.title}</h3>
                <ul className="m-0 list-disc space-y-1.5 pl-5 text-gray-800">
                  {block.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>
    </div>
  );
}
