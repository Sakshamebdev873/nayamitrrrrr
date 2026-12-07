import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, MotionConfig } from 'framer-motion';
import {
  BookOpen,
  Check,
  ChevronRight,
  FileSearch,
  FileText,
  LifeBuoy,
  Mic,
  Scale,
  Search,
  ShieldCheck,
} from 'lucide-react';
import customFetch from '../utils/customFetch';

const EYEBROW = 'text-[13px] font-semibold uppercase tracking-[0.14em] text-blue-600';
const H2 = 'm-0 font-extrabold tracking-[-0.02em] text-[32px] leading-tight md:text-[44px]';
const CONTAINER = 'mx-auto w-full max-w-[1320px]';

const fadeUp = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.5, ease: 'easeOut' },
};

const TOPICS = ['Unpaid salary', 'Online fraud', 'Property dispute', 'Tenant rights', 'Domestic violence'];

const STATS = [
  { value: '15,000+', label: 'Citizens Helped Daily' },
  { value: '15+', label: 'Regional Languages' },
  { value: '24/7', label: 'Support Available' },
];

const STEPS = [
  { title: 'Ask', text: 'Describe your problem by text or voice.' },
  { title: 'Understand', text: 'See which laws apply and your rights.' },
  { title: 'Act', text: 'Generate documents or analyse a PDF.' },
  { title: 'Track', text: 'Case Helper keeps your history.' },
];

// Case Helper is login-gated and handled separately (see openCaseHelper).
const TOOLS = [
  { title: 'Law Library', text: 'Access legal documents and state laws', to: '/lawforstate', icon: BookOpen },
  { title: 'Constitution', text: 'Read and explore the Constitution of India', to: '/root', icon: Scale },
  { title: 'E-Document', text: 'Generate documents online', to: '/legalAssistance', icon: FileText },
  { title: 'Document Analyst', text: 'Upload a PDF and understand it', to: '/analyst', icon: FileSearch },
  { title: 'Cyber Page', text: 'Latest cyber related laws', to: '/cybersection', icon: ShieldCheck },
  { title: 'Safety Hub', text: 'Helplines for women, children and seniors', to: '/safetyhub', icon: LifeBuoy },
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

const MotionDiv = motion.div;

const scrollTop = () => window.scrollTo(0, 0);

async function getSessionUser() {
  try {
    const res = await customFetch.get('/check');
    return res?.data?.isLoggedIn ? res.data.user : null;
  } catch {
    return null;
  }
}

function ToolRow({ to, onClick, title, text, icon, featured = false }) {
  const Icon = icon;
  return (
    <Link
      to={to}
      onClick={onClick}
      className={`flex items-center gap-[18px] rounded-[14px] border-2 bg-white px-5 py-5 text-gray-800 transition-colors duration-200 md:px-[22px] ${
        featured
          ? 'border-blue-500 shadow-[0_4px_12px_rgba(30,64,175,0.1)]'
          : 'border-transparent hover:border-blue-200'
      }`}
    >
      <span
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] ${
          featured ? 'bg-blue-600 text-white' : 'bg-blue-100 text-blue-700'
        }`}
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="flex flex-1 flex-col gap-0.5">
        <span className="text-lg font-bold">{title}</span>
        <span className="text-sm text-gray-600">{text}</span>
      </span>
      <ChevronRight className="h-5 w-5 shrink-0 text-green-600" aria-hidden="true" />
    </Link>
  );
}

export function Home() {
  const navigate = useNavigate();
  const location = useLocation();
  const inputRef = useRef(null);
  const recognitionRef = useRef(null);
  const [prompt, setPrompt] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isChecking, setIsChecking] = useState(false);

  // Navbar "Tools" links to "/#tools".
  useEffect(() => {
    if (location.hash === '#tools') {
      document.getElementById('tools')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [location.hash, location.key]);

  const stopVoice = useCallback(() => {
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    setIsRecording(false);
  }, []);

  useEffect(() => stopVoice, [stopVoice]);

  const toggleVoice = () => {
    if (isRecording) {
      stopVoice();
      return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      inputRef.current?.focus();
      return;
    }
    const base = prompt.trim();
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-IN';
    recognitionRef.current = recognition;

    recognition.onstart = () => setIsRecording(true);
    recognition.onresult = (event) => {
      let transcript = '';
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      setPrompt(base ? `${base} ${transcript}` : transcript);
    };
    recognition.onerror = (event) => {
      if (event.error !== 'no-speech') console.error('Speech recognition error:', event.error);
      stopVoice();
    };
    recognition.onend = () => {
      recognitionRef.current = null;
      setIsRecording(false);
    };
    recognition.start();
  };

  const handleAsk = async (e) => {
    e.preventDefault();
    const text = prompt.trim();
    if (!text) {
      inputRef.current?.focus();
      return;
    }
    stopVoice();
    setIsChecking(true);
    const user = await getSessionUser();
    setIsChecking(false);
    scrollTop();
    if (user) {
      navigate(`/chat/${user.id}`, { state: { prompt: text } });
    } else {
      navigate('/login');
    }
  };

  const openCaseHelper = async (e) => {
    e.preventDefault();
    const user = await getSessionUser();
    scrollTop();
    navigate(user ? `/caseHelper/${user.id}` : '/login');
  };

  const pickTopic = (topic) => {
    setPrompt(topic);
    inputRef.current?.focus();
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex w-full flex-col bg-white text-gray-800">
        {/* Hero */}
        <section className="px-5 pt-20 pb-16 md:px-[60px] md:pt-[110px] md:pb-[90px]">
          <MotionDiv
            className={`${CONTAINER} flex flex-col items-center gap-[22px] text-center`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          >
            <span className={EYEBROW}>The path to justice</span>
            <h1 className="m-0 max-w-[1000px] text-[36px] font-extrabold leading-[1.08] tracking-[-0.02em] sm:text-[48px] lg:text-[60px]">
              Guiding every citizen through India&apos;s legal system
            </h1>
            <p className="m-0 max-w-[720px] text-base leading-[1.6] text-gray-600 md:text-lg">
              Describe your problem in your own words and language. We&apos;ll explain your rights and the next step.
            </p>

            <form
              onSubmit={handleAsk}
              className="mt-[14px] flex w-full max-w-[860px] items-center gap-2 rounded-[18px] border border-blue-100 bg-white py-2.5 pr-2.5 pl-4 shadow-[0_20px_50px_rgba(30,64,175,0.18)] sm:gap-3 sm:pl-6"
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
                className="min-w-0 flex-1 border-0 bg-transparent text-base text-gray-800 outline-none placeholder:text-gray-400 sm:text-[17px]"
              />
              <button
                type="button"
                onClick={toggleVoice}
                aria-label={isRecording ? 'Stop listening' : 'Speak your question'}
                aria-pressed={isRecording}
                className={`flex h-[50px] w-[50px] shrink-0 cursor-pointer items-center justify-center rounded-xl border-0 transition-colors duration-200 ${
                  isRecording ? 'animate-pulse bg-blue-600 text-white' : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                }`}
              >
                <Mic className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
              </button>
              <button
                type="submit"
                disabled={isChecking}
                className="h-[50px] shrink-0 cursor-pointer rounded-xl border-0 bg-blue-500 px-4 text-base font-semibold text-white transition-colors duration-200 hover:bg-blue-600 disabled:cursor-wait disabled:opacity-70 sm:px-[26px]"
              >
                Get help
              </button>
            </form>

            <div className="flex flex-wrap justify-center gap-2.5">
              {TOPICS.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => pickTopic(topic)}
                  className="cursor-pointer rounded-full bg-gray-100 px-3.5 py-2 text-sm font-medium text-gray-800 transition-colors duration-200 hover:bg-blue-100"
                >
                  {topic}
                </button>
              ))}
            </div>
          </MotionDiv>
        </section>

        {/* Stats band */}
        <section className="bg-gray-200 px-5 py-11 md:px-[60px]">
          <div className={`${CONTAINER} grid grid-cols-1 gap-6 text-center sm:grid-cols-3`}>
            {STATS.map((s) => (
              <div key={s.label} className="flex flex-col gap-1">
                <span className="text-[36px] font-extrabold text-violet-700 md:text-[44px]">{s.value}</span>
                <span className="text-[15px] font-medium">{s.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section className="px-5 py-16 md:px-[60px] md:py-[100px]">
          <MotionDiv className={`${CONTAINER} flex flex-col gap-12`} {...fadeUp}>
            <div className="flex flex-col items-center gap-2.5 text-center">
              <span className={EYEBROW}>How it works</span>
              <h2 className={H2}>From question to resolution</h2>
            </div>
            <div className="relative">
              <div
                aria-hidden="true"
                className="absolute top-7 right-[12%] left-[12%] hidden border-t-2 border-dashed border-blue-300 lg:block"
              />
              <ol className="relative m-0 grid list-none grid-cols-1 gap-10 p-0 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
                {STEPS.map((step, i) => (
                  <li key={step.title} className="relative flex flex-col items-center gap-3 text-center">
                    <span
                      className={`flex h-14 w-14 items-center justify-center rounded-full text-xl font-extrabold ${
                        i === 0 ? 'bg-blue-600 text-white' : 'bg-blue-100 text-blue-700'
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span className="text-xl font-bold">{step.title}</span>
                    <span className="text-[15px] leading-[1.55] text-gray-600">{step.text}</span>
                  </li>
                ))}
              </ol>
            </div>
          </MotionDiv>
        </section>

        {/* Our tools */}
        <section id="tools" className="scroll-mt-4 bg-blue-50 px-5 py-16 md:px-[60px] md:py-[100px]">
          <div className={`${CONTAINER} grid grid-cols-1 items-center gap-y-12 lg:grid-cols-12 lg:gap-x-6`}>
            <MotionDiv className="flex flex-col gap-3.5 lg:col-span-6" {...fadeUp}>
              <span className={EYEBROW}>Our tools</span>
              <h2 className={`${H2} mb-3`}>Pick what you need</h2>
              <ToolRow
                to="/login"
                onClick={openCaseHelper}
                title="Case Helper"
                text="Help you throughout the journey"
                icon={Search}
                featured
              />
              {TOOLS.map((tool) => (
                <ToolRow key={tool.title} {...tool} onClick={scrollTop} />
              ))}
            </MotionDiv>

            <MotionDiv
              className="flex flex-col gap-4 rounded-[22px] bg-white p-6 shadow-[0_30px_60px_rgba(30,64,175,0.18)] md:p-[30px] lg:col-span-5 lg:col-start-8"
              {...fadeUp}
              transition={{ ...fadeUp.transition, delay: 0.1 }}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-xl font-bold">Case Helper</span>
                <span className="rounded-full bg-blue-100 px-2.5 py-[5px] text-xs font-semibold text-blue-800">
                  In progress
                </span>
              </div>
              <span className="text-[15px] text-gray-600">Unpaid salary claim &middot; Payment of Wages Act</span>
              <div
                className="h-2 rounded-full bg-gray-200"
                role="progressbar"
                aria-label="Case progress"
                aria-valuenow={50}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div className="h-2 w-1/2 rounded-full bg-blue-500" />
              </div>
              <ul className="m-0 flex list-none flex-col gap-3 p-0 text-[15px]">
                {['Problem described', 'Rights explained'].map((label) => (
                  <li key={label} className="flex items-center gap-3">
                    <span className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-green-600 text-white">
                      <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                    </span>
                    {label}
                  </li>
                ))}
                <li className="flex items-center gap-3 font-semibold">
                  <span className="h-[22px] w-[22px] shrink-0 rounded-full border-2 border-blue-600" />
                  Send legal notice
                </li>
                <li className="flex items-center gap-3 text-gray-500">
                  <span className="h-[22px] w-[22px] shrink-0 rounded-full border-2 border-gray-300" />
                  Labour Commissioner hearing
                </li>
              </ul>
              <Link
                to="/login"
                onClick={openCaseHelper}
                className="self-start rounded-[10px] bg-blue-500 px-5 py-3 font-medium text-white transition-colors duration-200 hover:bg-blue-600"
              >
                Generate notice
              </Link>
            </MotionDiv>
          </div>
        </section>

        {/* Updates ticker */}
        <div className="relative flex h-11 w-full items-center overflow-hidden bg-blue-500 text-sm text-white">
          <span className="relative z-10 flex h-full shrink-0 items-center bg-blue-500 px-6 font-bold">Updates :</span>
          <div className="min-w-0 flex-1 overflow-hidden">
            <div className="scroll-marquee items-center gap-7 font-light">
              {UPDATES.map((u, i) => (
                <React.Fragment key={u.href}>
                  {i > 0 && (
                    <span aria-hidden="true" className="opacity-50">
                      |
                    </span>
                  )}
                  <a href={u.href} target="_blank" rel="noopener noreferrer" className="text-white hover:underline">
                    {u.text}
                  </a>
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>

        {/* Survey / value of the week / quote */}
        <section className="px-5 py-16 md:px-[60px] md:py-[100px]">
          <MotionDiv className={`${CONTAINER} grid grid-cols-1 gap-6 lg:grid-cols-3`} {...fadeUp}>
            <div className="flex flex-col gap-3.5 rounded-[20px] bg-blue-600 p-8 text-white">
              <span className="text-[26px] font-extrabold leading-[1.2]">Know Your Rights, Shape the Future</span>
              <span className="text-sm font-light leading-[1.6]">
                &ldquo;Do you know what legal protections you&apos;re entitled to? Most people don&apos;t.&rdquo;
              </span>
              <Link
                to="/survey"
                onClick={scrollTop}
                className="mt-auto self-start rounded-[10px] bg-white px-5 py-3 font-semibold text-blue-700 transition-colors duration-200 hover:bg-blue-50"
              >
                Take The Survey Now
              </Link>
            </div>
            <div className="flex flex-col gap-3 rounded-[20px] bg-gray-100 p-8">
              <span className="text-lg font-semibold">Constitutional Value of the Week</span>
              <span className="text-[34px] font-extrabold text-blue-600">Justice</span>
              <p className="m-0 text-sm leading-[1.65] text-gray-600">
                Equal rights and opportunities for all citizens, ensuring social, economic, and political justice as
                enshrined in the Constitution of India.
              </p>
            </div>
            <figure className="m-0 flex flex-col gap-3 rounded-[20px] bg-gray-100 p-8">
              <span className="text-lg font-semibold">Words of Wisdom</span>
              <blockquote className="m-0 text-[17px] font-medium leading-normal text-blue-700">
                &ldquo;Law and order are the medicine of the body politic and when the body politic gets sick, medicine
                must be administered.&rdquo;
              </blockquote>
              <figcaption className="text-sm font-bold text-gray-600">&mdash; Dr. B.R. Ambedkar</figcaption>
            </figure>
          </MotionDiv>
        </section>

        {/* FAQ + contact */}
        <section className="px-5 pb-16 md:px-[60px] md:pb-[100px]">
          <MotionDiv className={`${CONTAINER} flex flex-col gap-8`} {...fadeUp}>
            <div className="flex flex-col items-center gap-2 text-center">
              <h2 className="m-0 text-[30px] font-extrabold leading-tight tracking-[-0.02em] md:text-[40px]">
                Frequently asked questions
              </h2>
              <p className="m-0 text-[15px] text-gray-600">
                Find answers to common questions about our legal services and portal
              </p>
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {FAQS.map((faq) => (
                <div key={faq.title} className="overflow-hidden rounded-[14px] bg-white shadow-[0_4px_12px_rgba(0,0,0,0.08)]">
                  <h3 className="m-0 bg-blue-300 px-5 py-4 text-[17px] font-bold">{faq.title}</h3>
                  <ul className="m-0 flex list-none flex-col gap-2.5 px-5 py-[18px] text-sm leading-[1.45] text-gray-700">
                    {faq.items.map((q) => (
                      <li key={q}>{q}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="flex flex-col items-start gap-4 rounded-[14px] bg-blue-100 p-7 md:flex-row md:items-center md:justify-between">
              <div className="flex flex-col gap-1">
                <span className="text-xl font-bold text-blue-800">Have Questions?</span>
                <span className="text-[15px]">
                  Explore our Help Center or reach out to our legal experts for personalized assistance.
                </span>
              </div>
              <Link
                to="/contact"
                onClick={scrollTop}
                className="shrink-0 rounded-lg bg-blue-600 px-5 py-3 font-medium text-white transition-colors duration-200 hover:bg-blue-700"
              >
                Contact Us
              </Link>
            </div>
          </MotionDiv>
        </section>
      </div>
    </MotionConfig>
  );
}
