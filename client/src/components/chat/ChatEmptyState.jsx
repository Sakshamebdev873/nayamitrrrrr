import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Briefcase, Home, ShieldAlert, ShoppingBag, Siren, Users } from 'lucide-react';
import { EASE } from '@/constants/motion';

/** Common legal situations, each with questions people actually ask about them. */
const TOPICS = [
  {
    label: 'Police & FIR',
    icon: Siren,
    questions: [
      'The police refused to register my FIR. What can I do?',
      'Draft an FIR for a stolen phone',
      'What are my rights if I am arrested?',
    ],
  },
  {
    label: 'Rent & property',
    icon: Home,
    questions: [
      'My landlord will not return my security deposit',
      'What should a rent agreement include?',
      'Can my landlord evict me without notice?',
    ],
  },
  {
    label: 'Consumer',
    icon: ShoppingBag,
    questions: [
      'How do I file a complaint in consumer court?',
      'An online seller sent a defective product and refuses a refund',
      'Can I claim compensation for a delayed flight?',
    ],
  },
  {
    label: 'Work & salary',
    icon: Briefcase,
    questions: [
      'My employer has not paid my salary for two months',
      'Am I entitled to gratuity if I resign?',
      'How do I report harassment at my workplace?',
    ],
  },
  {
    label: 'Family',
    icon: Users,
    questions: [
      'How does mutual consent divorce work?',
      'What are a daughter’s rights in ancestral property?',
      'How do I apply for maintenance?',
    ],
  },
  {
    label: 'Cyber fraud',
    icon: ShieldAlert,
    questions: [
      'Money was taken from my account through a UPI scam',
      'Someone is misusing my photos online',
      'How do I report a cyber crime?',
    ],
  },
];

/** First screen of a new chat: a greeting, the message box, and example questions by topic. */
export function ChatEmptyState({ userName, composer, onPickQuestion }) {
  const [activeLabel, setActiveLabel] = useState(TOPICS[0].label);
  const activeTopic = TOPICS.find((topic) => topic.label === activeLabel);
  const greeting = userName ? `Namaste, ${userName}.` : 'Namaste.';

  return (
    <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col justify-center px-4 py-10 md:px-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASE }}
      >
        <h2 className="m-0 text-2xl leading-tight font-bold text-gray-800 md:text-[32px]">{greeting}</h2>
        <p className="m-0 mt-2 text-base text-gray-500 md:text-lg">What legal problem can I help you understand?</p>
      </motion.div>

      <motion.div
        className="mt-7"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASE, delay: 0.08 }}
      >
        {composer}
      </motion.div>

      <motion.div
        className="mt-8"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.45, ease: EASE, delay: 0.16 }}
      >
        <p className="m-0 mb-3 text-sm font-semibold text-gray-600" id="chat-topics-label">
          Not sure how to start? Pick what it is about.
        </p>
        <div className="flex flex-wrap gap-2" role="tablist" aria-labelledby="chat-topics-label">
          {TOPICS.map(({ label, icon: Icon }) => {
            const isActive = label === activeLabel;
            return (
              <button
                key={label}
                type="button"
                role="tab"
                id={`chat-topic-${label}`}
                aria-selected={isActive}
                aria-controls="chat-topic-questions"
                onClick={() => setActiveLabel(label)}
                className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-gray-200 bg-white text-gray-700 hover:border-blue-200 hover:bg-blue-50'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </button>
            );
          })}
        </div>

        <div
          id="chat-topic-questions"
          role="tabpanel"
          aria-labelledby={`chat-topic-${activeLabel}`}
          className="mt-3 overflow-hidden rounded-2xl border border-gray-200 bg-white"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.ul
              key={activeLabel}
              className="m-0 list-none divide-y divide-gray-100 p-0"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: EASE }}
            >
              {activeTopic.questions.map((question) => (
                <li key={question}>
                  <button
                    type="button"
                    onClick={() => onPickQuestion(question)}
                    className="w-full px-4 py-3 text-left text-[15px] text-gray-700 transition-colors hover:bg-blue-50 hover:text-blue-700"
                  >
                    {question}
                  </button>
                </li>
              ))}
            </motion.ul>
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
