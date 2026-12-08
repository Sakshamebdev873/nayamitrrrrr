import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { cleanTitle, DEFAULT_TITLE } from '../prompts/chat.js';
import { buildDisputePrompt, buildPdfSummaryPrompt, MAX_DOCUMENT_CHARS } from '../prompts/tools.js';

describe('cleanTitle', () => {
  it('strips quotes, Markdown and a trailing full stop', () => {
    assert.equal(cleanTitle('"Unpaid Salary."'), 'Unpaid Salary');
    assert.equal(cleanTitle('**Tenant Rights**'), 'Tenant Rights');
    assert.equal(cleanTitle('# Online Fraud'), 'Online Fraud');
  });

  it('keeps only the first non-empty line', () => {
    assert.equal(cleanTitle('\n  Property Dispute\nHere is why I chose it'), 'Property Dispute');
  });

  it('keeps Hindi titles intact', () => {
    assert.equal(cleanTitle('किराया विवाद'), 'किराया विवाद');
  });

  it('shortens very long replies and falls back when empty', () => {
    const title = cleanTitle('word '.repeat(40));
    assert.ok(title.length <= 60, `got ${title.length} characters`);
    assert.ok(title.endsWith('…'));
    assert.equal(cleanTitle('  "" '), DEFAULT_TITLE);
    assert.equal(cleanTitle(undefined), DEFAULT_TITLE);
  });
});

describe('buildDisputePrompt', () => {
  it('includes the category, language and details', () => {
    const prompt = buildDisputePrompt({ details: 'My landlord kept my deposit.', category: 'Landlord and tenant', language: 'Hindi' });
    assert.match(prompt, /Dispute category: Landlord and tenant/);
    assert.match(prompt, /Reply in Hindi/);
    assert.match(prompt, /My landlord kept my deposit\./);
  });
});

describe('buildPdfSummaryPrompt', () => {
  it('includes a short document whole', () => {
    const prompt = buildPdfSummaryPrompt('LEGAL NOTICE under Section 138');
    assert.match(prompt, /LEGAL NOTICE under Section 138/);
    assert.doesNotMatch(prompt, /Only the first part/);
  });

  it('truncates a long document and says so', () => {
    const prompt = buildPdfSummaryPrompt('a'.repeat(MAX_DOCUMENT_CHARS + 500));
    assert.match(prompt, /Only the first part/);
    assert.ok(!prompt.includes('a'.repeat(MAX_DOCUMENT_CHARS + 1)));
  });
});
