import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { DEADLINE_GROUPS, DEADLINE_RULES, findDeadlineRule } from '../client/src/data/legalDeadlines.js';
import {
  addPeriod,
  buildIcs,
  calculateDeadline,
  daysBetween,
  googleCalendarUrl,
  isValidDateString,
  todayString,
} from '../client/src/utils/deadlines.js';

describe('addPeriod', () => {
  it('does not count the starting day (Limitation Act, Section 12)', () => {
    assert.equal(addPeriod('2026-03-01', { days: 30 }), '2026-03-31');
    assert.equal(addPeriod('2026-12-20', { days: 15 }), '2027-01-04');
  });

  it('ends a month period on the same date, or the last day of a shorter month', () => {
    assert.equal(addPeriod('2026-01-15', { months: 1 }), '2026-02-15');
    assert.equal(addPeriod('2026-01-31', { months: 1 }), '2026-02-28');
    assert.equal(addPeriod('2028-01-31', { months: 1 }), '2028-02-29');
    assert.equal(addPeriod('2026-11-30', { months: 3 }), '2027-02-28');
  });

  it('handles years, including from 29 February', () => {
    assert.equal(addPeriod('2026-06-10', { years: 2 }), '2028-06-10');
    assert.equal(addPeriod('2024-02-29', { years: 3 }), '2027-02-28');
  });

  it('applies a list of steps in order', () => {
    assert.equal(addPeriod('2026-01-10', [{ days: 15 }, { months: 1 }]), '2026-02-25');
  });

  it('rejects impossible dates', () => {
    assert.equal(isValidDateString('2026-02-31'), false);
    assert.equal(isValidDateString('17/12/2026'), false);
    assert.equal(isValidDateString('2026-12-17'), true);
    assert.throws(() => addPeriod('2026-02-31', { days: 1 }), RangeError);
  });
});

describe('calculateDeadline', () => {
  const notice = findDeadlineRule('cheque-notice');

  it('reports days left and a status', () => {
    assert.deepEqual(calculateDeadline(notice, '2026-03-01', '2026-03-01'), {
      dueDate: '2026-03-31',
      earliestDate: null,
      daysLeft: 30,
      status: 'open',
    });
    assert.equal(calculateDeadline(notice, '2026-03-01', '2026-03-25').status, 'soon');
    assert.equal(calculateDeadline(notice, '2026-03-01', '2026-03-31').status, 'today');
    const missed = calculateDeadline(notice, '2026-03-01', '2026-04-02');
    assert.equal(missed.status, 'missed');
    assert.equal(missed.daysLeft, -2);
  });

  it('gives the first allowed day for a cheque bounce complaint', () => {
    const result = calculateDeadline(findDeadlineRule('cheque-complaint'), '2026-01-10', '2026-01-12');
    assert.equal(result.earliestDate, '2026-01-26');
    assert.equal(result.dueDate, '2026-02-25');
  });

  it('works across year ends', () => {
    assert.equal(daysBetween('2026-12-25', '2027-01-04'), 10);
  });
});

describe('DEADLINE_RULES', () => {
  it('have unique ids, a known group, a law and an action', () => {
    const ids = new Set();
    for (const rule of DEADLINE_RULES) {
      assert.ok(!ids.has(rule.id), `duplicate id ${rule.id}`);
      ids.add(rule.id);
      assert.ok(DEADLINE_GROUPS.includes(rule.group), `${rule.id}: unknown group ${rule.group}`);
      for (const field of ['title', 'startLabel', 'law', 'action', 'ifMissed']) {
        assert.ok(rule[field]?.trim(), `${rule.id}: missing ${field}`);
      }
      assert.ok(['yours', 'theirs'].includes(rule.whose), `${rule.id}: bad whose`);
      assert.match(calculateDeadline(rule, '2026-05-31', '2026-06-01').dueDate, /^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('every group has at least one rule', () => {
    for (const group of DEADLINE_GROUPS) {
      assert.ok(DEADLINE_RULES.some((rule) => rule.group === group), `empty group ${group}`);
    }
  });
});

describe('calendar export', () => {
  const event = { title: 'Cheque bounce: send notice', date: '2026-03-31', description: 'Law: Section 138, NI Act; keep proof' };

  it('builds an all-day .ics event with two reminders', () => {
    const ics = buildIcs({ ...event, now: new Date('2026-03-01T10:00:00Z') });
    assert.match(ics, /DTSTART;VALUE=DATE:20260331\r\n/);
    assert.match(ics, /DTEND;VALUE=DATE:20260401\r\n/);
    assert.equal(ics.match(/BEGIN:VALARM/g).length, 2);
    assert.match(ics, /DESCRIPTION:Law: Section 138\\, NI Act\\; keep proof/);
    assert.ok(!/[^\r]\n/.test(ics), 'lines must end with CRLF');
  });

  it('links to Google Calendar with the date range', () => {
    const url = new URL(googleCalendarUrl(event));
    assert.equal(url.searchParams.get('dates'), '20260331/20260401');
    assert.equal(url.searchParams.get('text'), event.title);
  });

  it('formats today in local time', () => {
    assert.equal(todayString(new Date(2026, 11, 7, 23, 30)), '2026-12-07');
  });
});
