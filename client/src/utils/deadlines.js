/**
 * Date arithmetic for legal deadlines. Dates are 'YYYY-MM-DD' strings and all
 * maths runs in UTC, so a deadline never shifts by a day with the time zone.
 *
 * Counting follows the Limitation Act, 1963 (Section 12): the day the period
 * starts from is not counted, so 30 days from 1 March is 31 March. A period of
 * months ends on the same date of the later month, or on its last day when
 * that date does not exist (one month from 31 January is 28/29 February).
 *
 * Keep this file free of imports: the API tests load it directly in Node.
 */

const DAY_MS = 24 * 60 * 60 * 1000;
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Days before the deadline when it counts as "soon". */
export const SOON_DAYS = 7;

const toDate = (dateString) => {
  const match = DATE_PATTERN.exec(dateString ?? '');
  if (!match) return null;
  const [, year, month, day] = match.map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  // Rejects dates like 2026-02-31, which Date would roll over into March.
  return date.getUTCMonth() === month - 1 && date.getUTCDate() === day ? date : null;
};

const toDateString = (date) => date.toISOString().slice(0, 10);

export const isValidDateString = (dateString) => toDate(dateString) !== null;

/** Today's date where the user is, as 'YYYY-MM-DD'. */
export const todayString = (now = new Date()) =>
  `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

const addMonths = (date, months) => {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + months;
  const lastDayOfTargetMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return new Date(Date.UTC(year, month, Math.min(date.getUTCDate(), lastDayOfTargetMonth)));
};

const addStep = (date, { days = 0, months = 0, years = 0 }) => {
  const shifted = months || years ? addMonths(date, months + years * 12) : date;
  return new Date(shifted.getTime() + days * DAY_MS);
};

/** Adds a period ({ days } | { months } | { years }, or a list applied in order) to a date string. */
export const addPeriod = (dateString, period) => {
  const start = toDate(dateString);
  if (!start) throw new RangeError(`Invalid date: ${dateString}`);
  const steps = Array.isArray(period) ? period : [period];
  return toDateString(steps.reduce(addStep, start));
};

/** Whole days from one date string to another (negative when `to` is earlier). */
export const daysBetween = (from, to) => Math.round((toDate(to) - toDate(from)) / DAY_MS);

/**
 * The deadline for a rule, counted from `startDate` and compared with `today`.
 * status: 'open' | 'soon' (within SOON_DAYS) | 'today' | 'missed'.
 */
export function calculateDeadline(rule, startDate, today = todayString()) {
  const dueDate = addPeriod(startDate, rule.period);
  // The waiting period's last day is still inside it, so the first allowed day is the one after.
  const earliestDate = rule.earliestAfter ? addPeriod(addPeriod(startDate, rule.earliestAfter), { days: 1 }) : null;
  const daysLeft = daysBetween(today, dueDate);
  const status = daysLeft < 0 ? 'missed' : daysLeft === 0 ? 'today' : daysLeft <= SOON_DAYS ? 'soon' : 'open';
  return { dueDate, earliestDate, daysLeft, status };
}

/** '17 Dec 2026' (or the locale's equivalent) for a date string. */
export const formatDate = (dateString, locale = 'en-IN') =>
  toDate(dateString).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

const compact = (dateString) => dateString.replaceAll('-', '');

// RFC 5545 text: escape backslashes, separators and line breaks.
const escapeIcsText = (text) =>
  String(text).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

/**
 * A calendar file (.ics) with an all-day event on `date` and two reminders:
 * a week before, and at 9 am the day before. Phones and email calendars import it.
 */
export function buildIcs({ title, date, description, now = new Date() }) {
  const stamp = `${now.toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`;
  const nextDay = addPeriod(date, { days: 1 });
  const alarm = (trigger) => [
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcsText(title)}`,
    `TRIGGER:${trigger}`,
    'END:VALARM',
  ];
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Nyay Mitra//Legal Deadlines//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${compact(date)}-${stamp}-${Math.random().toString(36).slice(2, 10)}@nyaymitra`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${compact(date)}`,
    `DTEND;VALUE=DATE:${compact(nextDay)}`,
    `SUMMARY:${escapeIcsText(title)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    ...alarm('-P7D'),
    ...alarm('-PT15H'),
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}

/** A link that opens Google Calendar with an all-day event on `date`, ready to save. */
export function googleCalendarUrl({ title, date, description }) {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${compact(date)}/${compact(addPeriod(date, { days: 1 }))}`,
    details: description,
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}
