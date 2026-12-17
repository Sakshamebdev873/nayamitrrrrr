import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookmarkCheck,
  BookmarkPlus,
  CalendarClock,
  CalendarPlus,
  ChevronRight,
  Download,
  MapPin,
  Phone,
  Scale,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { Field } from '@/components/ui/Field';
import { PageHeader } from '@/components/ui/PageHeader';
import { Reveal } from '@/components/ui/Reveal';
import { EASE } from '@/constants/motion';
import { ROUTES } from '@/constants/routes';
import { EYEBROW_CLASS } from '@/constants/styles';
import { DEADLINE_GROUPS, DEADLINE_RULES, findDeadlineRule } from '@/data/legalDeadlines';
import {
  buildIcs,
  calculateDeadline,
  formatDate,
  googleCalendarUrl,
  isValidDateString,
  todayString,
} from '@/utils/deadlines';

const STORAGE_KEY = 'nyaymitra.deadlines';

/** Pages that help with a rule's next step, keyed by the rule's `tool`. */
const TOOL_LINKS = {
  legalDrafts: { to: ROUTES.legalDrafts, label: 'Draft your RTI application in Legal Drafts' },
};

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

/** One line that says how much time is left, worded for whose deadline it is. */
function statusText({ status, daysLeft }, whose) {
  if (whose === 'theirs') {
    if (status === 'missed') return `The reply is ${plural(-daysLeft, 'day')} overdue`;
    if (status === 'today') return 'The reply is due today';
    return `The reply is due in ${plural(daysLeft, 'day')}`;
  }
  if (status === 'missed') return `This date passed ${plural(-daysLeft, 'day')} ago`;
  if (status === 'today') return 'Today is the last day';
  if (status === 'soon') return `Only ${plural(daysLeft, 'day')} left`;
  return `${plural(daysLeft, 'day')} left`;
}

const STATUS_CLASS = {
  open: 'bg-blue-50 text-blue-800',
  soon: 'bg-amber-50 text-amber-800',
  today: 'bg-amber-50 text-amber-800',
  missed: 'bg-amber-50 text-amber-800',
};

const calendarEvent = (rule, dueDate) => ({
  title: rule.whose === 'theirs' ? `Due: ${rule.title}` : `Last date: ${rule.title}`,
  date: dueDate,
  description: `${rule.action}\n\nLaw: ${rule.law}\n\nCalculated by Nyay Mitra. Not sure? Call NALSA free legal aid on 15100.`,
});

function downloadIcs(rule, dueDate) {
  const blob = new Blob([buildIcs(calendarEvent(rule, dueDate))], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = Object.assign(document.createElement('a'), { href: url, download: `deadline-${rule.id}-${dueDate}.ics` });
  link.click();
  URL.revokeObjectURL(url);
}

/** Deadlines saved in this browser only: nothing is sent to the server, so no login is needed. */
function useSavedDeadlines() {
  const [saved, setSaved] = useState(() => {
    try {
      const items = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
      return Array.isArray(items)
        ? items.filter((item) => findDeadlineRule(item?.ruleId) && isValidDateString(item?.startDate))
        : [];
    } catch {
      return [];
    }
  });

  const persist = (items) => {
    setSaved(items);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      toast.error('Could not save on this device. Add it to your calendar instead.');
    }
  };

  return {
    saved,
    add: (ruleId, startDate) => persist([...saved, { id: crypto.randomUUID(), ruleId, startDate }]),
    remove: (id) => persist(saved.filter((item) => item.id !== id)),
  };
}

function ResultCard({ rule, startDate, today, isSaved, onSave }) {
  const result = calculateDeadline(rule, startDate, today);
  const tool = rule.tool && TOOL_LINKS[rule.tool];
  const notYet = result.earliestDate && today < result.earliestDate;

  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-[0_20px_50px_rgba(30,64,175,0.14)] ring-1 ring-gray-100">
      <div className="flex flex-col gap-1 border-b border-gray-200 bg-gray-100 px-6 py-5 md:px-8">
        <span className="text-sm font-semibold text-gray-600">
          {rule.whose === 'theirs' ? 'Reply due by' : 'Last date'}
        </span>
        <span className="text-[30px] leading-tight font-extrabold text-gray-800 md:text-[36px]">
          {formatDate(result.dueDate)}
        </span>
        <span
          className={`mt-1 self-start rounded-full px-3 py-1 text-sm font-semibold ${STATUS_CLASS[result.status]}`}
          role="status"
        >
          {statusText(result, rule.whose)}
        </span>
      </div>

      <div className="flex flex-col gap-5 p-6 text-[15px] leading-relaxed text-gray-700 md:p-8">
        {result.earliestDate && (
          <p className="m-0">
            <strong className="font-semibold text-gray-800">Earliest date to file: {formatDate(result.earliestDate)}.</strong>{' '}
            {notYet ? 'Do not file before this date: an early complaint can be rejected.' : 'You can file now.'}
          </p>
        )}
        <div className="flex flex-col gap-1">
          <h3 className="m-0 text-base font-bold text-gray-800">What to do</h3>
          <p className="m-0">{rule.action}</p>
        </div>
        <div className="flex flex-col gap-1">
          <h3 className="m-0 text-base font-bold text-gray-800">
            {rule.whose === 'theirs' ? 'If they miss it' : 'If you miss it'}
          </h3>
          <p className="m-0">{rule.ifMissed}</p>
        </div>
        <p className="m-0 flex items-start gap-2 text-sm text-gray-500">
          <Scale className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{rule.law}</span>
        </p>

        <div className="flex flex-wrap gap-2.5 border-t border-gray-100 pt-5">
          <a
            href={googleCalendarUrl(calendarEvent(rule, result.dueDate))}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
          >
            <CalendarPlus className="h-4 w-4" aria-hidden="true" />
            Add to Google Calendar
          </a>
          <button
            type="button"
            onClick={() => downloadIcs(rule, result.dueDate)}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-100 px-4 py-2.5 text-sm font-semibold text-blue-800 transition-colors hover:bg-blue-200"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Phone calendar reminder
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={isSaved}
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-50 disabled:cursor-default disabled:text-gray-500 disabled:hover:bg-transparent"
          >
            {isSaved ? (
              <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
            ) : (
              <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
            )}
            {isSaved ? 'Saved on this device' : 'Save on this device'}
          </button>
        </div>
        <p className="m-0 -mt-2 text-xs text-gray-500">
          The phone reminder file alerts you a week before and the day before.
        </p>

        {tool && (
          <Link
            to={tool.to}
            className="inline-flex items-center gap-1.5 self-start font-semibold text-blue-700 hover:text-blue-800"
          >
            {tool.label}
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
      </div>
    </div>
  );
}

function LegalAidCard() {
  return (
    <div className="flex flex-col gap-4 rounded-2xl bg-blue-100 p-6 md:p-7">
      <div className="flex flex-col gap-1">
        <h2 className="m-0 text-lg font-bold text-blue-800">Talk to a real person, free</h2>
        <p className="m-0 text-[15px] leading-relaxed text-gray-700">
          Your District Legal Services Authority (DLSA) gives free legal advice and a free lawyer to women, children,
          SC/ST members, people with disabilities, workers, people in custody and anyone below the income limit.
          Its office is usually in the district court complex.
        </p>
      </div>
      <div className="flex flex-wrap gap-2.5">
        <a
          href="tel:15100"
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-white transition-colors hover:bg-blue-700"
        >
          <Phone className="h-4 w-4" aria-hidden="true" />
          Call NALSA 15100
        </a>
        <Link
          to={ROUTES.nearbyHelp}
          className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-blue-800 transition-colors hover:bg-blue-50"
        >
          <MapPin className="h-4 w-4" aria-hidden="true" />
          Find your district court
        </Link>
      </div>
    </div>
  );
}

function SavedDeadlines({ saved, today, onRemove }) {
  const items = saved
    .map((item) => {
      const rule = findDeadlineRule(item.ruleId);
      return { ...item, rule, result: calculateDeadline(rule, item.startDate, today) };
    })
    .sort((a, b) => a.result.dueDate.localeCompare(b.result.dueDate));

  return (
    <section aria-labelledby="saved-deadlines" className="flex flex-col gap-3">
      <h2 id="saved-deadlines" className="m-0 text-xl font-bold text-gray-800">
        Your saved deadlines
      </h2>
      <ul className="m-0 flex list-none flex-col divide-y divide-gray-100 overflow-hidden rounded-2xl bg-white p-0 ring-1 ring-gray-200">
        <AnimatePresence initial={false}>
          {items.map(({ id, rule, startDate, result }) => (
            <motion.li
              key={id}
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: EASE }}
              className="flex items-center gap-4 px-5 py-4"
            >
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="font-semibold text-gray-800">{rule.title}</span>
                <span className="text-sm text-gray-500">
                  {formatDate(result.dueDate)} · counted from {formatDate(startDate)}
                </span>
              </div>
              <span
                className={`hidden shrink-0 rounded-full px-3 py-1 text-xs font-semibold sm:inline ${STATUS_CLASS[result.status]}`}
              >
                {statusText(result, rule.whose)}
              </span>
              <button
                type="button"
                onClick={() => onRemove(id)}
                aria-label={`Remove ${rule.title}`}
                title="Remove"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-800"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      <p className="m-0 text-xs text-gray-500">Saved only in this browser. Nothing is sent to Nyay Mitra.</p>
    </section>
  );
}

export default function LegalDeadlinesPage() {
  const [searchParams] = useSearchParams();
  const today = todayString();
  const resultRef = useRef(null);
  const [ruleId, setRuleId] = useState(() => (findDeadlineRule(searchParams.get('rule')) ? searchParams.get('rule') : ''));
  const [startDate, setStartDate] = useState('');
  const [submitted, setSubmitted] = useState(null);
  const [dateError, setDateError] = useState('');
  const { saved, add, remove } = useSavedDeadlines();

  const selectedRule = findDeadlineRule(ruleId);
  const submittedRule = submitted && findDeadlineRule(submitted.ruleId);
  const isSaved =
    submitted && saved.some((item) => item.ruleId === submitted.ruleId && item.startDate === submitted.startDate);

  useEffect(() => {
    if (submitted) resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [submitted]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isValidDateString(startDate)) {
      setDateError('Enter a valid date.');
      return;
    }
    if (startDate > today) {
      setDateError('This date cannot be in the future.');
      return;
    }
    setDateError('');
    setSubmitted({ ruleId, startDate, at: Date.now() });
  };

  const handleSave = () => {
    add(submitted.ruleId, submitted.startDate);
    toast.success('Saved. You will see it here next time on this device.');
  };

  return (
    <>
      <PageHeader
        eyebrow="Legal Deadlines"
        title="Know your last date before it passes"
        icon={CalendarClock}
        width="max-w-3xl"
        description="Many people lose a good case only because they acted too late. Pick your situation and the date it started. The last date is calculated from the law itself, not guessed by AI, and you can put it in your calendar."
      />

      <section className="px-5 py-12 md:px-[60px] md:py-16">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-5 rounded-2xl bg-white p-6 shadow-[0_20px_50px_rgba(30,64,175,0.14)] ring-1 ring-gray-100 md:p-8"
          >
            <Field
              as="select"
              label="What do you need to do?"
              value={ruleId}
              onChange={(e) => setRuleId(e.target.value)}
              required
            >
              <option value="" disabled>
                Select…
              </option>
              {DEADLINE_GROUPS.map((group) => (
                <optgroup key={group} label={group}>
                  {DEADLINE_RULES.filter((rule) => rule.group === group).map((rule) => (
                    <option key={rule.id} value={rule.id}>
                      {rule.title}
                    </option>
                  ))}
                </optgroup>
              ))}
            </Field>
            <Field
              type="date"
              label={selectedRule?.startLabel ?? 'Start date'}
              value={startDate}
              max={today}
              onChange={(e) => setStartDate(e.target.value)}
              error={dateError}
              required
            />
            <div className="flex justify-end">
              <motion.button
                type="submit"
                disabled={!ruleId || !startDate}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center gap-2.5 rounded-xl bg-blue-600 px-7 py-3 font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
              >
                <CalendarClock className="h-5 w-5" aria-hidden="true" />
                Show my last date
              </motion.button>
            </div>
          </form>

          <AnimatePresence mode="wait">
            {submittedRule && (
              <motion.div
                key={submitted.at}
                ref={resultRef}
                className="flex scroll-mt-24 flex-col gap-5"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: EASE }}
                aria-live="polite"
              >
                <ResultCard
                  rule={submittedRule}
                  startDate={submitted.startDate}
                  today={today}
                  isSaved={isSaved}
                  onSave={handleSave}
                />
                <LegalAidCard />
              </motion.div>
            )}
          </AnimatePresence>

          {saved.length > 0 && <SavedDeadlines saved={saved} today={today} onRemove={remove} />}

          <Reveal className="flex flex-col gap-2 rounded-2xl bg-gray-100 p-6 text-sm leading-relaxed text-gray-600">
            <span className={EYEBROW_CLASS}>How the date is counted</span>
            <p className="m-0">
              The day the period starts from is not counted (Limitation Act, Section 12). If the last day falls on a
              day the court or office is closed, you can file on the next day it opens (Section 4). Where courts allow
              more than one way of counting, the earlier, safer date is shown.
            </p>
            <p className="m-0">
              This is general information, not legal advice. Special laws or facts can change a deadline, so confirm
              with free legal aid (NALSA 15100) or a lawyer.
            </p>
          </Reveal>
        </div>
      </section>
    </>
  );
}
