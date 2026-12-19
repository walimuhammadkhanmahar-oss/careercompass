import { DEADLINE_STATES, DEFAULT_TIMEZONE } from '../config/constants.js';

/**
 * Formats a Date as YYYY-MM-DD in the configured timezone (Asia/Karachi by default).
 */
export function toDateKey(date, timeZone = DEFAULT_TIMEZONE) {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return null;
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(d);
}

/**
 * Parses a YYYY-MM-DD string or ISO date string into a consistent UTC noon Date
 * so date-only deadlines do not drift across local timezone boundaries.
 */
export function parseDeadlineDate(input) {
  if (input === null || input === undefined || input === '') {
    return { valid: true, value: null };
  }
  if (input instanceof Date) {
    if (Number.isNaN(input.getTime())) return { valid: false, value: null };
    return { valid: true, value: input };
  }
  if (typeof input !== 'string') {
    return { valid: false, value: null };
  }
  const trimmed = input.trim();
  if (!trimmed) return { valid: true, value: null };

  // Strict YYYY-MM-DD handling -> store at 12:00:00Z to keep calendar date stable across UTC-11..UTC+12
  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (dateOnlyMatch) {
    const year = Number(dateOnlyMatch[1]);
    const month = Number(dateOnlyMatch[2]);
    const day = Number(dateOnlyMatch[3]);
    const candidate = new Date(Date.UTC(year, month - 1, day, 12, 0, 0, 0));
    if (
      candidate.getUTCFullYear() !== year ||
      candidate.getUTCMonth() !== month - 1 ||
      candidate.getUTCDate() !== day
    ) {
      return { valid: false, value: null };
    }
    return { valid: true, value: candidate };
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    return { valid: false, value: null };
  }
  return { valid: true, value: parsed };
}

function dateKeyToEpochDays(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
}

/**
 * Classifies a deadline into upcoming | closing_soon | expired | not_specified
 * using calendar-day difference in Asia/Karachi timezone (SRS Section 14 & 40).
 */
export function computeDeadlineInfo(deadline, { closingSoonDays = 7, now = new Date(), timeZone = DEFAULT_TIMEZONE } = {}) {
  if (!deadline) {
    return {
      deadlineStatus: DEADLINE_STATES.NOT_SPECIFIED,
      daysRemaining: null,
      deadlineLabel: 'Deadline not specified',
      deadlineDateKey: null,
    };
  }

  const deadlineDateKey = toDateKey(deadline, timeZone);
  const todayKey = toDateKey(now, timeZone);

  if (!deadlineDateKey || !todayKey) {
    return {
      deadlineStatus: DEADLINE_STATES.NOT_SPECIFIED,
      daysRemaining: null,
      deadlineLabel: 'Deadline not specified',
      deadlineDateKey: null,
    };
  }

  const diffDays = dateKeyToEpochDays(deadlineDateKey) - dateKeyToEpochDays(todayKey);

  if (diffDays < 0) {
    return {
      deadlineStatus: DEADLINE_STATES.EXPIRED,
      daysRemaining: diffDays,
      deadlineLabel: 'Expired',
      deadlineDateKey,
    };
  }

  if (diffDays <= closingSoonDays) {
    const label = diffDays === 0 ? 'Closes today' : diffDays === 1 ? 'Closing soon (1 day left)' : `Closing soon (${diffDays} days left)`;
    return {
      deadlineStatus: DEADLINE_STATES.CLOSING_SOON,
      daysRemaining: diffDays,
      deadlineLabel: label,
      deadlineDateKey,
    };
  }

  return {
    deadlineStatus: DEADLINE_STATES.UPCOMING,
    daysRemaining: diffDays,
    deadlineLabel: 'Upcoming',
    deadlineDateKey,
  };
}

/**
 * Returns the UTC Date threshold representing start of today (in Asia/Karachi)
 * for MongoDB deadline filtering.
 */
export function getTodayBoundaryUtc(now = new Date(), timeZone = DEFAULT_TIMEZONE) {
  const todayKey = toDateKey(now, timeZone);
  const [y, m, d] = todayKey.split('-').map(Number);
  // Start of today in UTC+5 corresponds to yesterday 19:00Z; since date-only deadlines are stored at 12:00Z,
  // comparing >= startOfTodayUtc correctly includes today's date-only records and excludes yesterday's.
  return new Date(Date.UTC(y, m - 1, d, 0, 0, 0, 0));
}

export function getClosingSoonEndUtc(closingSoonDays = 7, now = new Date(), timeZone = DEFAULT_TIMEZONE) {
  const start = getTodayBoundaryUtc(now, timeZone);
  return new Date(start.getTime() + (closingSoonDays + 1) * 86400000 - 1);
}
