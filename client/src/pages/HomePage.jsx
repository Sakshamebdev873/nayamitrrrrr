import { Fragment, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { motion } from 'framer-motion';
import CountUp from 'react-countup';
import {
  ArrowRightLeft,
  BookOpen,
  CalendarClock,
  Check,
  ChevronRight,
  FileSearch,
  FileText,
  Handshake,
  Landmark,
  LifeBuoy,
  MapPin,
  Mic,
  Scale,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { getSessionUser } from '@/api/auth';
import { ROUTES } from '@/constants/routes';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { Reveal, Stagger, StaggerItem } from '@/components/ui/Reveal';
import { EASE } from '@/constants/motion';
import { EYEBROW_CLASS } from '@/constants/styles';

const HEADING_CLASS = 'm-0 font-extrabold tracking-[-0.02em] text-[32px] leading-tight md:text-[44px]';
const CONTAINER_CLASS = 'mx-auto w-full max-w-[1320px]';

const TOPICS = ['Unpaid salary', 'Online fraud', 'Property dispute', 'Tenant rights', 'Domestic violence'];

// Only claims the product can back up: no invented usage numbers.
const STATS = [
  { end: 12, label: 'Free legal tools' },
  { text: '₹0', label: 'Cost at every step' },
  { text: '24/7', label: 'AI assistant, day or night' },
];

const STEPS = [
  { title: 'Ask', text: 'Describe your problem by text or voice.' },
  { title: 'Understand', text: 'See which laws apply and your rights.' },
  { title: 'Act', text: 'Generate documents or analyse a PDF.' },
  { title: 'Track', text: 'Case Helper keeps your history.' },
];

// Case Helper is login-gated and handled separately (see handleOpenCaseHelper).
const TOOLS = [
  { title: 'Legal Drafts', text: 'Draft an FIR or RTI application', to: ROUTES.legalDrafts, icon: FileText },
  { title: 'Free Legal Aid', text: 'Check if you get a free lawyer, and apply', to: ROUTES.freeLegalAid, icon: Landmark },
  { title: 'Legal Deadlines', text: 'Your last date to act, with reminders', to: ROUTES.legalDeadlines, icon: CalendarClock },
  { title: 'Old and New Laws', text: 'IPC 420 is now BNS 318(4): find any change', to: ROUTES.oldNewLaws, icon: ArrowRightLeft },
  { title: 'Document Analyst', text: 'Upload a legal PDF, get a plain summary', to: ROUTES.documentSimplifier, icon: FileSearch },
  { title: 'Settle Out of Court', text: 'Lok Adalat, mediation and arbitration', to: ROUTES.settleOutOfCourt, icon: Handshake },
  { title: 'Nearby Help', text: 'Courts and police stations near you', to: ROUTES.nearbyHelp, icon: MapPin },
  { title: 'Cyber Safety', text: 'Cyber laws and where to report fraud', to: ROUTES.cyberSafety, icon: ShieldCheck },
  { title: 'Safety Hub', text: 'Helplines for women, children and seniors', to: ROUTES.safetyHub, icon: LifeBuoy },
  { title: 'Constitution', text: 'Rights, history and amendments', to: ROUTES.constitution, icon: Scale },
  { title: 'State Laws', text: 'Conservation laws for each state', to: ROUTES.stateLaws, icon: BookOpen },
];

const UPDATES = [
  {
    text: 'Supreme Court: Important verdict on fundamental rights',
    href: 'https://www.drishtiias.com/to-the-points/Paper2/important-judgements-of-independent-india',
  },
  {
    text: 'New guidelines for online dispute resolution',
    href: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=1776202',
  },
  {
    text: 'Government launches digital literacy program for legal aid',
    href: 'https://doj.gov.in/legal-literacy-and-legal-awareness-programme-lllp/',
  },
];

const FAQS = [
  { title: 'Process FAQs', items: ['Steps in filing a civil case?', 'How long does a case take?', 'Filing an appeal?'] },
  { title: 'Technology FAQs', items: ['Digitally signing documents?', 'Accepted evidence formats?', 'Is my information secure?'] },
  { title: 'Legal Interpretation', items: ['Citations in a judgment?', 'Decree vs. order?', 'Which court has jurisdiction?'] },
  { title: 'Administrative', items: ['Court working hours?', 'Complaints about court staff?', 'Court contact information?'] },
];

const CASE_STEPS = [
  { label: 'Problem described', done: true },
  { label: 'Rights explained', done: true },
  { label: 'Send legal notice', current: true },
  { label: 'Labour Commissioner hearing' },
];

function ToolRow({ to, title, text, icon: Icon }) {
  return (
    <StaggerItem className="h-full">
      <Link
        to={to}
        className="group flex h-full items-center gap-4 rounded-[14px] border-2 border-transparent bg-white px-5 py-4 text-gray-800 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-[0_8px_20px_rgba(30,64,175,0.12)]"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] bg-blue-100 text-blue-700 transition-transform duration-300 group-hover:scale-110">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-base font-bold">{title}</span>
          <span className="text-sm leading-snug text-gray-600">{text}</span>
        </span>
        <ChevronRight
          className="h-5 w-5 shrink-0 text-blue-500 transition-transform duration-200 group-hover:translate-x-1"
          aria-hidden="true"
        />
      </Link>
    </StaggerItem>
  );
}

function Stat({ end, suffix, text, label }) {
  return (
    <StaggerItem className="flex flex-col gap-1">
      <span className="text-[36px] font-extrabold text-violet-700 tabular-nums md:text-[44px]">
        {text ?? <CountUp end={end} suffix={suffix} separator="," duration={2} enableScrollSpy scrollSpyOnce />}
      </span>
      <span className="text-[15px] font-medium">{label}</span>
    </StaggerItem>
  );
}

export default function HomePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const inputRef = useRef(null);
  const [prompt, setPrompt] = useState('');
  const [isChecking, setIsChecking] = useState(false);

  // Navbar "Tools" links to "/#tools".
  useEffect(() => {
    if (location.hash === '#tools') {
      document.getElementById('tools')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [location.hash, location.key]);

  // Words already typed stay in front of whatever is dictated.
  const voiceBaseRef = useRef('');
  const voice = useSpeechRecognition({
    onTranscript: (transcript) => {
      const base = voiceBaseRef.current;
      setPrompt(base ? `${base} ${transcript}` : transcript);
    },
    onUnsupported: () => inputRef.current?.focus(),
    onError: (error) => console.error('Speech recognition error:', error),
  });

  const toggleVoice = () => {
    if (!voice.isRecording) voiceBaseRef.current = prompt.trim();
    voice.toggle();
  };

  const handleAsk = (e) => {
    e.preventDefault();
    const text = prompt.trim();
    if (!text) {
      inputRef.current?.focus();
      return;
    }
    askAssistant(text);
  };

  // Opens the chat with `text` as the first question (or the login page when signed out).
  const askAssistant = async (text) => {
    voice.stop();
    setIsChecking(true);
    const user = await getSessionUser();
    setIsChecking(false);
    if (user) {
      navigate(ROUTES.chat(user.id), { state: { prompt: text } });
    } else {
      navigate(ROUTES.login);
    }
  };

  const handleOpenCaseHelper = async (e) => {
    e.preventDefault();
    const user = await getSessionUser();
    navigate(user ? ROUTES.caseHelper(user.id) : ROUTES.login);
  };

  const handleTopicSelect = (topic) => {
    setPrompt(topic);
    inputRef.current?.focus();
  };

  return (
    <div className="flex w-full flex-col bg-white text-gray-800">
      {/* Hero */}
      <section className="relative overflow-hidden px-5 pt-20 pb-16 md:px-[60px] md:pt-[110px] md:pb-[90px]">
        {/* Soft animated glow behind the hero, in the existing blue tint. */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute top-[-120px] left-1/2 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-blue-100/70 blur-3xl"
          animate={{ scale: [1, 1.06, 1], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        />
        <Stagger className={`${CONTAINER_CLASS} relative flex flex-col items-center gap-[22px] text-center`}>
          <StaggerItem as="span" className={EYEBROW_CLASS}>
            The path to justice
          </StaggerItem>
          <StaggerItem
            as="h1"
            className="m-0 max-w-[1000px] text-[36px] font-extrabold leading-[1.08] tracking-[-0.02em] sm:text-[48px] lg:text-[60px]"
          >
            Guiding every citizen through India&apos;s legal system
          </StaggerItem>
          <StaggerItem as="p" className="m-0 max-w-[720px] text-base leading-[1.6] text-gray-600 md:text-lg">
            Describe your problem in your own words and language. We&apos;ll explain your rights and the next step.
          </StaggerItem>

          <StaggerItem
            as="form"
            onSubmit={handleAsk}
            className="mt-[14px] flex w-full max-w-[860px] flex-wrap items-center gap-2 rounded-[18px] sm:flex-nowrap border border-blue-100 bg-white py-2.5 pr-2.5 pl-4 shadow-[0_20px_50px_rgba(30,64,175,0.18)] transition-shadow duration-300 focus-within:border-blue-300 focus-within:shadow-[0_24px_60px_rgba(30,64,175,0.26)] sm:gap-3 sm:pl-6"
          >
            <label htmlFor="ask-input" className="sr-only">
              Describe your problem
            </label>
            <input
              id="ask-input"
              ref={inputRef}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. Someone took money from my UPI account"
              autoComplete="off"
              className="min-w-0 flex-1 basis-full border-0 bg-transparent py-2 text-base sm:basis-auto sm:py-0 text-gray-800 outline-none placeholder:text-gray-400 focus-visible:outline-none sm:text-[17px]"
            />
            <button
              type="button"
              onClick={toggleVoice}
              aria-label={voice.isRecording ? 'Stop listening' : 'Speak your question'}
              aria-pressed={voice.isRecording}
              className={`relative flex h-[50px] w-[50px] shrink-0 items-center justify-center rounded-xl border-0 transition-colors duration-200 ${
                voice.isRecording ? 'bg-blue-600 text-white' : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
              }`}
            >
              {voice.isRecording && (
                <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-xl bg-blue-400 opacity-40" />
              )}
              <Mic className="relative h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
            </button>
            <motion.button
              type="submit"
              disabled={isChecking}
              whileTap={{ scale: 0.97 }}
              className="h-[50px] flex-1 shrink-0 rounded-xl border-0 bg-blue-500 px-4 sm:flex-none text-base font-semibold text-white transition-colors duration-200 hover:bg-blue-600 disabled:cursor-wait disabled:opacity-70 sm:px-[26px]"
            >
              {isChecking ? 'Checking…' : 'Get help'}
            </motion.button>
          </StaggerItem>

          <StaggerItem className="flex flex-wrap justify-center gap-2.5">
            {TOPICS.map((topic) => (
              <button
                key={topic}
                type="button"
                onClick={() => handleTopicSelect(topic)}
                className="rounded-full bg-gray-100 px-3.5 py-2 text-sm font-medium text-gray-800 transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-100 active:translate-y-0"
              >
                {topic}
              </button>
            ))}
          </StaggerItem>
        </Stagger>
      </section>

      {/* Stats band */}
      <section className="bg-gray-200 px-5 py-11 md:px-[60px]">
        <Stagger className={`${CONTAINER_CLASS} grid grid-cols-1 gap-6 text-center sm:grid-cols-3`}>
          {STATS.map((s) => (
            <Stat key={s.label} {...s} />
          ))}
        </Stagger>
      </section>

      {/* How it works */}
      <section className="px-5 py-16 md:px-[60px] md:py-[100px]">
        <div className={`${CONTAINER_CLASS} flex flex-col gap-12`}>
          <Reveal className="flex flex-col items-center gap-2.5 text-center">
            <span className={EYEBROW_CLASS}>How it works</span>
            <h2 className={HEADING_CLASS}>From question to resolution</h2>
          </Reveal>
          <div className="relative">
            <motion.div
              aria-hidden="true"
              className="absolute top-7 right-[12%] left-[12%] hidden origin-left border-t-2 border-dashed border-blue-300 lg:block"
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 1.1, ease: EASE }}
            />
            <Stagger
              as="ol"
              className="relative m-0 grid list-none grid-cols-1 gap-10 p-0 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6"
            >
              {STEPS.map((step, i) => (
                <StaggerItem as="li" key={step.title} className="group relative flex flex-col items-center gap-3 text-center">
                  <span
                    className={`flex h-14 w-14 items-center justify-center rounded-full text-xl font-extrabold transition-transform duration-300 group-hover:scale-110 ${
                      i === 0 ? 'bg-blue-600 text-white' : 'bg-blue-100 text-blue-700'
                    }`}
                  >
                    {i + 1}
                  </span>
                  <span className="text-xl font-bold">{step.title}</span>
                  <span className="text-[15px] leading-[1.55] text-gray-600">{step.text}</span>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </div>
      </section>

      {/* Our tools */}
      <section id="tools" className="scroll-mt-24 bg-blue-50 px-5 py-16 md:px-[60px] md:py-[100px]">
        <div className={`${CONTAINER_CLASS} flex flex-col gap-10`}>
          <Reveal className="flex flex-col gap-3.5">
            <span className={EYEBROW_CLASS}>Our tools</span>
            <h2 className={HEADING_CLASS}>Pick what you need</h2>
          </Reveal>

          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            {/* Featured: Case Helper, shown as a live preview of what it does. */}
            <Reveal
              delay={0.15}
              className="flex flex-col gap-4 rounded-[22px] border-2 border-blue-500 bg-white p-6 shadow-[0_30px_60px_rgba(30,64,175,0.18)] md:p-[30px] lg:sticky lg:top-28 lg:col-span-5"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-3 text-xl font-bold">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] bg-blue-600 text-white">
                    <Search className="h-5 w-5" aria-hidden="true" />
                  </span>
                  Case Helper
                </span>
                <span className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-blue-100 px-2.5 py-[5px] text-xs font-semibold text-blue-800">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-blue-600" aria-hidden="true" />
                  In progress
                </span>
              </div>
              <p className="m-0 text-[15px] leading-relaxed text-gray-600">
                Step-by-step guidance for your case, saved so you can pick up where you left off.
              </p>
              <span className="text-sm font-semibold text-gray-800">Example: unpaid salary claim &middot; Payment of Wages Act</span>
              <div
                className="h-2 overflow-hidden rounded-full bg-gray-200"
                role="progressbar"
                aria-label="Case progress"
                aria-valuenow={50}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <motion.div
                  className="h-2 rounded-full bg-blue-500"
                  initial={{ width: 0 }}
                  whileInView={{ width: '50%' }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.2, delay: 0.3, ease: EASE }}
                />
              </div>
              <Stagger as="ul" className="m-0 flex list-none flex-col gap-3 p-0 text-[15px]">
                {CASE_STEPS.map((step) => (
                  <StaggerItem
                    as="li"
                    key={step.label}
                    className={`flex items-center gap-3 ${step.current ? 'font-semibold' : ''} ${
                      !step.done && !step.current ? 'text-gray-500' : ''
                    }`}
                  >
                    {step.done ? (
                      <span className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-green-600 text-white">
                        <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                      </span>
                    ) : (
                      <span
                        className={`h-[22px] w-[22px] shrink-0 rounded-full border-2 ${
                          step.current ? 'border-blue-600' : 'border-gray-300'
                        }`}
                      />
                    )}
                    {step.label}
                  </StaggerItem>
                ))}
              </Stagger>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <Link
                  to={ROUTES.login}
                  onClick={handleOpenCaseHelper}
                  className="inline-flex items-center gap-1.5 rounded-[10px] bg-blue-600 px-5 py-3 font-medium text-white transition-all duration-200 hover:-translate-y-px hover:bg-blue-500 hover:shadow-md"
                >
                  Start your case
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <span className="text-sm text-gray-500">Free account needed</span>
              </div>
            </Reveal>

            <Stagger className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:col-span-7">
              {TOOLS.map((tool) => (
                <ToolRow key={tool.title} {...tool} />
              ))}
            </Stagger>
          </div>
        </div>
      </section>

      {/* Updates ticker: list rendered twice so the -50% marquee loops seamlessly. */}
      <div className="group relative flex h-11 w-full items-center overflow-hidden bg-blue-500 text-sm text-white">
        <span className="relative z-10 flex h-full shrink-0 items-center bg-blue-500 px-6 font-bold shadow-[8px_0_12px_-4px_rgba(59,130,246,1)]">
          Updates :
        </span>
        <div className="min-w-0 flex-1 overflow-hidden">
          <div className="flex w-max animate-marquee items-center font-light group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex shrink-0 items-center gap-7 pr-7" aria-hidden={copy === 1 || undefined}>
                {UPDATES.map((u, i) => (
                  <Fragment key={u.href}>
                    {i > 0 && (
                      <span aria-hidden="true" className="opacity-50">
                        |
                      </span>
                    )}
                    <a
                      href={u.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      tabIndex={copy === 1 ? -1 : undefined}
                      className="whitespace-nowrap text-white hover:underline"
                    >
                      {u.text}
                    </a>
                  </Fragment>
                ))}
                <span aria-hidden="true" className="opacity-50">
                  |
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Survey / value of the week / quote */}
      <section className="px-5 py-16 md:px-[60px] md:py-[100px]">
        <Stagger className={`${CONTAINER_CLASS} grid grid-cols-1 gap-6 lg:grid-cols-3`}>
          <StaggerItem className="flex flex-col gap-3.5 rounded-[20px] bg-blue-600 p-8 text-white transition-transform duration-300 hover:-translate-y-1">
            <span className="text-[26px] font-extrabold leading-[1.2]">Know Your Rights, Shape the Future</span>
            <span className="text-sm font-light leading-[1.6]">
              &ldquo;Do you know what legal protections you&apos;re entitled to? Most people don&apos;t.&rdquo;
            </span>
            <Link
              to={ROUTES.survey}
              className="mt-auto self-start rounded-[10px] bg-white px-5 py-3 font-semibold text-blue-700 transition-colors duration-200 hover:bg-blue-50"
            >
              Take The Survey Now
            </Link>
          </StaggerItem>
          <StaggerItem className="flex flex-col gap-3 rounded-[20px] bg-gray-100 p-8 transition-transform duration-300 hover:-translate-y-1">
            <span className="text-lg font-semibold">Constitutional Value of the Week</span>
            <span className="text-[34px] font-extrabold text-blue-600">Justice</span>
            <p className="m-0 text-sm leading-[1.65] text-gray-600">
              Equal rights and opportunities for all citizens, ensuring social, economic, and political justice as
              enshrined in the Constitution of India.
            </p>
          </StaggerItem>
          <StaggerItem
            as="figure"
            className="m-0 flex flex-col gap-3 rounded-[20px] bg-gray-100 p-8 transition-transform duration-300 hover:-translate-y-1"
          >
            <span className="text-lg font-semibold">Words of Wisdom</span>
            <blockquote className="m-0 text-[17px] font-medium leading-normal text-blue-700">
              &ldquo;Law and order are the medicine of the body politic and when the body politic gets sick, medicine
              must be administered.&rdquo;
            </blockquote>
            <figcaption className="text-sm font-bold text-gray-600">&mdash; Dr. B.R. Ambedkar</figcaption>
          </StaggerItem>
        </Stagger>
      </section>

      {/* FAQ + contact */}
      <section className="px-5 pb-16 md:px-[60px] md:pb-[100px]">
        <div className={`${CONTAINER_CLASS} flex flex-col gap-8`}>
          <Reveal className="flex flex-col items-center gap-2 text-center">
            <h2 className="m-0 text-[30px] font-extrabold leading-tight tracking-[-0.02em] md:text-[40px]">
              Frequently asked questions
            </h2>
            <p className="m-0 text-[15px] text-gray-600">Pick a question and the assistant will answer it.</p>
          </Reveal>
          <Stagger className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FAQS.map((faq) => (
              <StaggerItem
                key={faq.title}
                className="overflow-hidden rounded-[14px] bg-white shadow-[0_4px_12px_rgba(0,0,0,0.08)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_24px_rgba(30,64,175,0.14)]"
              >
                <h3 className="m-0 bg-blue-100 px-5 py-4 text-[17px] font-bold text-blue-800">{faq.title}</h3>
                <ul className="m-0 flex list-none flex-col p-2 text-sm leading-[1.45] text-gray-700">
                  {faq.items.map((q) => (
                    <li key={q}>
                      <button
                        type="button"
                        onClick={() => askAssistant(q)}
                        disabled={isChecking}
                        className="group/q flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-blue-50 hover:text-blue-700 disabled:cursor-wait"
                      >
                        {q}
                        <ChevronRight
                          className="h-4 w-4 shrink-0 text-blue-500 transition-transform group-hover/q:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </button>
                    </li>
                  ))}
                </ul>
              </StaggerItem>
            ))}
          </Stagger>
          <Reveal className="flex flex-col items-start gap-4 rounded-[14px] bg-blue-100 p-7 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-col gap-1">
              <span className="text-xl font-bold text-blue-800">Question not listed?</span>
              <span className="text-[15px]">
                Describe what happened and attach any documents. For free legal aid, call NALSA on 15100.
              </span>
            </div>
            <Link
              to={ROUTES.contact}
              className="shrink-0 rounded-lg bg-blue-600 px-5 py-3 font-medium text-white transition-all duration-200 hover:-translate-y-px hover:bg-blue-700 hover:shadow-md"
            >
              Submit a concern
            </Link>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
