import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { computeDeadlineInfo, parseDeadlineDate, toDateKey } from '../src/utils/deadline.js';
import { escapeRegex, slugify } from '../src/utils/slug.js';
import { validateOpportunityPayload, validateWebUrl, validateListQuery } from '../src/validators/opportunityValidators.js';
import { DEADLINE_STATES, resolveCategoryName } from '../src/config/constants.js';

describe('Deadline utilities (SRS Sections 14 & 40)', () => {
  const fixedNow = new Date('2026-12-19T08:00:00Z'); // 13:00 PKT on 2026-12-19

  it('classifies missing/null deadline as not_specified without fabricating a date', () => {
    const info = computeDeadlineInfo(null, { closingSoonDays: 7, now: fixedNow });
    assert.equal(info.deadlineStatus, DEADLINE_STATES.NOT_SPECIFIED);
    assert.equal(info.daysRemaining, null);
    assert.equal(info.deadlineLabel, 'Deadline not specified');
  });

  it('classifies deadline on current date as closing_soon (0 days left)', () => {
    const info = computeDeadlineInfo('2026-12-19', { closingSoonDays: 7, now: fixedNow });
    assert.equal(info.deadlineStatus, DEADLINE_STATES.CLOSING_SOON);
    assert.equal(info.daysRemaining, 0);
    assert.equal(info.deadlineLabel, 'Closes today');
  });

  it('classifies deadline 1 day ahead as closing_soon', () => {
    const info = computeDeadlineInfo('2026-12-20', { closingSoonDays: 7, now: fixedNow });
    assert.equal(info.deadlineStatus, DEADLINE_STATES.CLOSING_SOON);
    assert.equal(info.daysRemaining, 1);
  });

  it('classifies deadline exactly at closing-soon threshold as closing_soon', () => {
    const info = computeDeadlineInfo('2026-12-26', { closingSoonDays: 7, now: fixedNow });
    assert.equal(info.deadlineStatus, DEADLINE_STATES.CLOSING_SOON);
    assert.equal(info.daysRemaining, 7);
  });

  it('classifies deadline just beyond threshold as upcoming', () => {
    const info = computeDeadlineInfo('2026-12-27', { closingSoonDays: 7, now: fixedNow });
    assert.equal(info.deadlineStatus, DEADLINE_STATES.UPCOMING);
    assert.equal(info.daysRemaining, 8);
  });

  it('classifies deadline 1 day in the past as expired', () => {
    const info = computeDeadlineInfo('2026-12-18', { closingSoonDays: 7, now: fixedNow });
    assert.equal(info.deadlineStatus, DEADLINE_STATES.EXPIRED);
    assert.equal(info.daysRemaining, -1);
    assert.equal(info.deadlineLabel, 'Expired');
  });

  it('rejects impossible calendar dates in parseDeadlineDate', () => {
    assert.equal(parseDeadlineDate('2026-02-30').valid, false);
    assert.equal(parseDeadlineDate('not-a-date').valid, false);
    assert.equal(parseDeadlineDate('').valid, true);
    assert.equal(parseDeadlineDate('').value, null);
    const validDate = parseDeadlineDate('2026-12-31');
    assert.equal(validDate.valid, true);
    assert.equal(toDateKey(validDate.value), '2026-12-31');
  });
});

describe('Category & Slug utilities', () => {
  it('resolves exact names and slugs consistently', () => {
    assert.equal(resolveCategoryName('jobs'), 'Jobs');
    assert.equal(resolveCategoryName('government-forms'), 'Government Forms');
    assert.equal(resolveCategoryName('Scholarships'), 'Scholarships');
    assert.equal(resolveCategoryName('invalid-cat'), null);
  });

  it('creates clean URL slugs and escapes regex characters safely', () => {
    assert.equal(slugify("Senior Dev's Role (2026) — Karachi!"), 'senior-devs-role-2026-karachi');
    assert.equal(escapeRegex('a+b(c)?[d]'), 'a\\+b\\(c\\)\\?\\[d\\]');
  });
});

describe('URL & Payload Validators (SRS Sections 28 & 55)', () => {
  it('accepts safe http/https URLs and rejects unsafe schemes', () => {
    assert.equal(validateWebUrl('https://example.org/apply').valid, true);
    assert.equal(validateWebUrl('http://jobs.example.org/notice').valid, true);
    assert.equal(validateWebUrl('javascript:alert(1)').valid, false);
    assert.equal(validateWebUrl('file:///etc/passwd').valid, false);
    assert.equal(validateWebUrl('data:text/html,<script>').valid, false);
    assert.equal(validateWebUrl('not-a-url').valid, false);
  });

  it('rejects whitespace-only title and invalid category', () => {
    assert.throws(
      () => validateOpportunityPayload({ title: '   ', category: 'Bad', benefitSummary: '  ' }),
      (err) =>
        err.statusCode === 400 &&
        Boolean(err.fieldErrors.title && err.fieldErrors.category && err.fieldErrors.benefitSummary)
    );
  });

  it('rejects unsupported fields on create/update', () => {
    assert.throws(
      () =>
        validateOpportunityPayload({
          title: 'Valid Title',
          category: 'Jobs',
          benefitSummary: 'Great benefit',
          __proto__x: 'bad',
        }),
      (err) => err.statusCode === 400
    );
  });

  it('caps pagination limit and rejects unknown sort options', () => {
    const query = validateListQuery({ q: '  teacher ', page: '2', limit: '999', category: 'jobs', city: 'Karachi' });
    assert.equal(query.q, 'teacher');
    assert.equal(query.page, 2);
    assert.ok(query.limit <= 50);
    assert.equal(query.category, 'Jobs');
    assert.equal(query.city, 'Karachi');

    assert.throws(() => validateListQuery({ sort: '$where' }), (err) => err.statusCode === 400);
  });
});
