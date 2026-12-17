import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  LAW_CODES,
  LAW_EQUIVALENTS,
  equivalentsAsText,
  findEquivalents,
  lawsForIncidentDate,
} from '../client/src/data/lawEquivalents.js';
import {
  LEGAL_AID_CATEGORIES,
  buildLegalAidApplication,
  checkEligibility,
} from '../client/src/data/legalAid.js';
import { buildChatPrompt } from '../prompts/chat.js';

const pairs = (rows) => rows.map((row) => `${row.old.code} ${row.old.section} -> ${row.new.code} ${row.new.section}`);

describe('findEquivalents', () => {
  it('finds a section by its old number, with or without the code', () => {
    assert.deepEqual(pairs(findEquivalents('420')), ['IPC 420 -> BNS 318(4)']);
    assert.deepEqual(pairs(findEquivalents('IPC 420')), ['IPC 420 -> BNS 318(4)']);
    assert.deepEqual(pairs(findEquivalents('section 498a')), ['IPC 498A -> BNS 85']);
  });

  it('finds a section by its new number, including a bare number for a sub-section', () => {
    assert.deepEqual(pairs(findEquivalents('BNS 318')), ['IPC 420 -> BNS 318(4)']);
    assert.deepEqual(pairs(findEquivalents('BNSS 173')), ['CrPC 154 -> BNSS 173']);
  });

  it('keeps the code apart: IPC 154 is not CrPC 154', () => {
    assert.deepEqual(findEquivalents('IPC 154'), []);
  });

  it('searches topics, ignoring law names in the query', () => {
    assert.deepEqual(pairs(findEquivalents('IPC cheating')), ['IPC 420 -> BNS 318(4)', 'IPC 468 -> BNS 336(3)']);
    assert.deepEqual(findEquivalents('BNSS cheating'), []);
    assert.ok(findEquivalents('bail').length >= 3);
    assert.deepEqual(pairs(findEquivalents('FIR')), ['CrPC 154 -> BNSS 173']);
    assert.equal(findEquivalents('CrPC').length, LAW_EQUIVALENTS.filter((row) => row.old.code === 'CrPC').length);
  });

  it('returns nothing for empty or unknown searches', () => {
    assert.deepEqual(findEquivalents('  '), []);
    assert.deepEqual(findEquivalents('9999'), []);
  });
});

describe('LAW_EQUIVALENTS', () => {
  it('maps every old code to the code that replaced it, with no duplicates', () => {
    const seen = new Set();
    for (const { old, new: replacement, topic } of LAW_EQUIVALENTS) {
      assert.equal(LAW_CODES[old.code]?.replacedBy, replacement.code, `${old.code} ${old.section}`);
      assert.ok(topic.trim());
      const key = `${old.code} ${old.section}`;
      assert.ok(!seen.has(key), `duplicate ${key}`);
      seen.add(key);
    }
  });

  it('the chat prompt carries the same table', () => {
    const prompt = buildChatPrompt('', 'My landlord cheated me');
    assert.ok(prompt.includes(equivalentsAsText()));
    assert.match(prompt, /IPC 420 = BNS 318\(4\)/);
  });
});

describe('lawsForIncidentDate', () => {
  it('switches to the new laws on 1 July 2024', () => {
    assert.equal(lawsForIncidentDate('2024-06-30'), 'old');
    assert.equal(lawsForIncidentDate('2024-07-01'), 'new');
    assert.equal(lawsForIncidentDate('2026-12-17'), 'new');
  });
});

describe('checkEligibility', () => {
  it('is eligible for any Section 12 group, whatever the income', () => {
    const result = checkEligibility(['woman']);
    assert.equal(result.status, 'eligible');
    assert.deepEqual(result.matched.map((c) => c.clause), ['12(c)']);
  });

  it('depends on the state limit when only low income applies', () => {
    assert.equal(checkEligibility(['low-income']).status, 'check-income');
  });

  it('prefers a group over income when both apply', () => {
    assert.equal(checkEligibility(['low-income', 'workman']).status, 'eligible');
  });

  it('says not listed when nothing applies', () => {
    assert.deepEqual(checkEligibility([]), { status: 'not-listed', matched: [] });
  });

  it('every group cites a clause of Section 12', () => {
    for (const category of LEGAL_AID_CATEGORIES) assert.match(category.clause, /^12\([a-h]\)$/);
  });
});

describe('buildLegalAidApplication', () => {
  it('fills in what was given and leaves blanks for the rest', () => {
    const { matched } = checkEligibility(['woman']);
    const text = buildLegalAidApplication({ name: 'Asha', district: 'Pune', problem: 'Unpaid salary', matched });
    assert.match(text, /District Legal Services Authority, Pune/);
    assert.match(text, /- I am a woman \(Section 12\(c\)\)/);
    assert.match(text, /Name: Asha/);
    assert.match(text, /Phone: _{5,}/);
  });

  it('uses the income wording for income-only applications', () => {
    const { matched } = checkEligibility(['low-income']);
    assert.match(buildLegalAidApplication({ matched }), /below the limit set for free legal services \(Section 12\(h\)\)/);
  });
});
