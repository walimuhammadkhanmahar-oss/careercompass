import mongoose from 'mongoose';
import {
  CATEGORY_NAMES,
  DEADLINE_STATES,
  MESSAGES,
  OPPORTUNITY_STATUSES,
  SORT_OPTIONS,
  resolveCategoryName,
} from '../config/constants.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/apiError.js';
import { parseDeadlineDate } from '../utils/deadline.js';

const ALLOWED_CREATE_FIELDS = new Set([
  'title',
  'category',
  'benefitSummary',
  'description',
  'city',
  'coverage',
  'eligibility',
  'deadline',
  'applicationUrl',
  'sourceName',
  'sourceUrl',
  'applicationSteps',
  'tags',
  'categoryDetails',
  'status',
  'isDemo',
]);

const ALLOWED_CATEGORY_DETAIL_KEYS = new Set([
  'employer',
  'jobType',
  'department',
  'purpose',
  'institution',
  'levelOfStudy',
  'fundingSummary',
  'programme',
  'intake',
  'subtype',
]);

export function validateWebUrl(value) {
  if (typeof value !== 'string') return { valid: false, normalized: '' };
  const trimmed = value.trim();
  if (!trimmed) return { valid: true, normalized: '' };
  if (trimmed.length > 500) return { valid: false, normalized: '' };

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return { valid: false, normalized: '' };
    }
    if (!parsed.hostname || parsed.hostname.length < 3 || !parsed.hostname.includes('.')) {
      return { valid: false, normalized: '' };
    }
    return { valid: true, normalized: parsed.toString() };
  } catch {
    return { valid: false, normalized: '' };
  }
}

export function validateObjectId(id, label = 'identifier') {
  if (!id || typeof id !== 'string' || !mongoose.Types.ObjectId.isValid(id)) {
    throw ApiError.badRequest(`Invalid ${label}.`);
  }
  return id;
}

function rejectUnsupportedFields(body, allowedSet) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw ApiError.badRequest('Request body must be a valid JSON object.');
  }
  const unsupported = Object.keys(body).filter((key) => !allowedSet.has(key));
  if (unsupported.length > 0) {
    throw ApiError.badRequest(`Unsupported field(s): ${unsupported.join(', ')}.`);
  }
}

function cleanString(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function normalizeStringArray(input, maxItems, maxLength, fieldName, fieldErrors) {
  if (input === undefined) return undefined;
  if (input === null) return [];
  if (!Array.isArray(input)) {
    fieldErrors[fieldName] = `${fieldName} must be a list of text items.`;
    return [];
  }
  const cleaned = input
    .map((item) => (typeof item === 'string' ? item.trim() : ''))
    .filter(Boolean);

  if (cleaned.length > maxItems) {
    fieldErrors[fieldName] = `You can provide up to ${maxItems} items.`;
    return cleaned.slice(0, maxItems);
  }
  if (cleaned.some((item) => item.length > maxLength)) {
    fieldErrors[fieldName] = `Each item cannot exceed ${maxLength} characters.`;
  }
  return cleaned;
}

function normalizeCategoryDetails(input, fieldErrors) {
  if (input === undefined) return undefined;
  if (input === null || typeof input !== 'object' || Array.isArray(input)) {
    fieldErrors.categoryDetails = 'Category details must be an object.';
    return undefined;
  }
  const result = {};
  for (const [key, val] of Object.entries(input)) {
    if (!ALLOWED_CATEGORY_DETAIL_KEYS.has(key)) continue;
    const str = typeof val === 'string' ? val.trim() : '';
    if (str.length > 200) {
      fieldErrors[`categoryDetails.${key}`] = 'Value cannot exceed 200 characters.';
    }
    result[key] = str;
  }
  return result;
}

/**
 * Validates and normalizes create/update opportunity payloads (SRS Sections 15, 21, 28, 55).
 */
export function validateOpportunityPayload(body, { isUpdate = false, existingStatus = 'draft' } = {}) {
  rejectUnsupportedFields(body, ALLOWED_CREATE_FIELDS);

  const fieldErrors = {};
  const data = {};

  // Title
  if (!isUpdate || body.title !== undefined) {
    const title = cleanString(body.title);
    if (!title) {
      fieldErrors.title = MESSAGES.REQUIRED_TITLE;
    } else if (title.length < 3) {
      fieldErrors.title = 'Title must be at least 3 characters.';
    } else if (title.length > 180) {
      fieldErrors.title = 'Title cannot exceed 180 characters.';
    } else {
      data.title = title;
    }
  }

  // Category
  if (!isUpdate || body.category !== undefined) {
    const category = resolveCategoryName(body.category);
    if (!category) {
      fieldErrors.category = MESSAGES.REQUIRED_CATEGORY;
    } else {
      data.category = category;
    }
  }

  // Benefit summary
  if (!isUpdate || body.benefitSummary !== undefined) {
    const benefitSummary = cleanString(body.benefitSummary);
    if (!benefitSummary) {
      fieldErrors.benefitSummary = MESSAGES.REQUIRED_BENEFIT;
    } else if (benefitSummary.length > 320) {
      fieldErrors.benefitSummary = 'Benefit summary cannot exceed 320 characters.';
    } else {
      data.benefitSummary = benefitSummary;
    }
  }

  // Optional text fields
  if (!isUpdate || body.description !== undefined) {
    const description = cleanString(body.description);
    if (description.length > 5000) {
      fieldErrors.description = 'Description cannot exceed 5000 characters.';
    } else {
      data.description = description;
    }
  }

  if (!isUpdate || body.city !== undefined) {
    const city = cleanString(body.city) || 'Not specified';
    if (city.length > 100) {
      fieldErrors.city = 'City cannot exceed 100 characters.';
    } else {
      data.city = city;
    }
  }

  if (!isUpdate || body.coverage !== undefined) {
    const coverage = cleanString(body.coverage);
    if (coverage.length > 150) {
      fieldErrors.coverage = 'Coverage cannot exceed 150 characters.';
    } else {
      data.coverage = coverage;
    }
  }

  if (!isUpdate || body.eligibility !== undefined) {
    const eligibility = cleanString(body.eligibility);
    if (eligibility.length > 2000) {
      fieldErrors.eligibility = 'Eligibility cannot exceed 2000 characters.';
    } else {
      data.eligibility = eligibility;
    }
  }

  if (!isUpdate || body.sourceName !== undefined) {
    const sourceName = cleanString(body.sourceName);
    if (sourceName.length > 160) {
      fieldErrors.sourceName = 'Source name cannot exceed 160 characters.';
    } else {
      data.sourceName = sourceName;
    }
  }

  // Deadline (nullable — NEVER fabricate)
  if (!isUpdate || body.deadline !== undefined) {
    const parsedDeadline = parseDeadlineDate(body.deadline);
    if (!parsedDeadline.valid) {
      fieldErrors.deadline = MESSAGES.INVALID_DEADLINE;
    } else {
      data.deadline = parsedDeadline.value;
    }
  }

  // Status
  const targetStatus = body.status !== undefined ? cleanString(body.status).toLowerCase() : existingStatus;
  if (!isUpdate || body.status !== undefined) {
    if (!OPPORTUNITY_STATUSES.includes(targetStatus)) {
      fieldErrors.status = `Status must be one of: ${OPPORTUNITY_STATUSES.join(', ')}.`;
    } else {
      data.status = targetStatus;
    }
  }

  // Application URL (required when publishing or if provided)
  if (!isUpdate || body.applicationUrl !== undefined) {
    const rawAppUrl = cleanString(body.applicationUrl);
    if (!rawAppUrl) {
      if (targetStatus === 'published' && !isUpdate) {
        fieldErrors.applicationUrl = MESSAGES.INVALID_APP_URL;
      } else {
        data.applicationUrl = '';
      }
    } else {
      const checked = validateWebUrl(rawAppUrl);
      if (!checked.valid) {
        fieldErrors.applicationUrl = MESSAGES.INVALID_APP_URL;
      } else {
        data.applicationUrl = checked.normalized;
      }
    }
  }

  // Source URL (optional, must be valid web URL when provided)
  if (!isUpdate || body.sourceUrl !== undefined) {
    const rawSourceUrl = cleanString(body.sourceUrl);
    if (!rawSourceUrl) {
      data.sourceUrl = '';
    } else {
      const checked = validateWebUrl(rawSourceUrl);
      if (!checked.valid) {
        fieldErrors.sourceUrl = MESSAGES.INVALID_SOURCE_URL;
      } else {
        data.sourceUrl = checked.normalized;
      }
    }
  }

  // Application steps & tags
  const steps = normalizeStringArray(body.applicationSteps, 15, 400, 'applicationSteps', fieldErrors);
  if (steps !== undefined) data.applicationSteps = steps;

  const tags = normalizeStringArray(body.tags, 8, 40, 'tags', fieldErrors);
  if (tags !== undefined) data.tags = tags;

  // Category details
  const categoryDetails = normalizeCategoryDetails(body.categoryDetails, fieldErrors);
  if (categoryDetails !== undefined) data.categoryDetails = categoryDetails;

  // Demo flag
  if (body.isDemo !== undefined) {
    data.isDemo = Boolean(body.isDemo);
  }

  if (Object.keys(fieldErrors).length > 0) {
    throw ApiError.badRequest('Please review and fix the validation errors.', fieldErrors);
  }

  return data;
}

export function validateStatusChange(body) {
  rejectUnsupportedFields(body, new Set(['status']));
  const status = cleanString(body?.status).toLowerCase();
  if (!OPPORTUNITY_STATUSES.includes(status)) {
    throw ApiError.badRequest(`Status must be one of: ${OPPORTUNITY_STATUSES.join(', ')}.`, {
      status: 'Select a valid publication status.',
    });
  }
  return status;
}

/**
 * Validates and normalizes public/admin list query parameters (SRS Section 39 & 54.2).
 */
export function validateListQuery(query, { isAdmin = false } = {}) {
  const qRaw = typeof query.q === 'string' ? query.q.trim() : '';
  if (qRaw.length > 120) {
    throw ApiError.badRequest('Search query cannot exceed 120 characters.', {
      q: 'Shorten your search term to 120 characters or fewer.',
    });
  }

  let category = null;
  if (query.category && typeof query.category === 'string' && query.category.trim() !== '' && query.category.trim().toLowerCase() !== 'all') {
    category = resolveCategoryName(query.category);
    if (!category) {
      throw ApiError.badRequest(`Unsupported category. Allowed values: ${CATEGORY_NAMES.join(', ')}.`, {
        category: MESSAGES.REQUIRED_CATEGORY,
      });
    }
  }

  let city = null;
  if (query.city && typeof query.city === 'string') {
    const trimmedCity = query.city.trim();
    if (trimmedCity && trimmedCity.toLowerCase() !== 'all') {
      if (trimmedCity.length > 100) {
        throw ApiError.badRequest('City filter is too long.');
      }
      city = trimmedCity;
    }
  }

  const sort = typeof query.sort === 'string' && query.sort.trim() ? query.sort.trim() : 'latest';
  if (!SORT_OPTIONS.includes(sort)) {
    throw ApiError.badRequest(`Unsupported sort option. Allowed values: ${SORT_OPTIONS.join(', ')}.`);
  }

  const validDeadlineStates = ['all', 'active', ...Object.values(DEADLINE_STATES)];
  const deadlineState =
    typeof query.deadlineState === 'string' && query.deadlineState.trim()
      ? query.deadlineState.trim().toLowerCase()
      : '';
  if (deadlineState && !validDeadlineStates.includes(deadlineState)) {
    throw ApiError.badRequest('Unsupported deadline filter.');
  }

  const includeExpired = query.includeExpired === 'true' || query.includeExpired === '1';

  const pageParsed = query.page !== undefined ? Number.parseInt(query.page, 10) : 1;
  const page = Number.isNaN(pageParsed) || pageParsed < 1 ? 1 : Math.min(pageParsed, 1000);

  const limitParsed = query.limit !== undefined ? Number.parseInt(query.limit, 10) : env.defaultPageSize;
  const limit = Number.isNaN(limitParsed) || limitParsed < 1 ? env.defaultPageSize : Math.min(limitParsed, env.maxPageSize);

  let status = null;
  if (isAdmin && query.status && typeof query.status === 'string') {
    const s = query.status.trim().toLowerCase();
    if (s && s !== 'all') {
      if (!OPPORTUNITY_STATUSES.includes(s)) {
        throw ApiError.badRequest(`Unsupported status filter. Allowed values: ${OPPORTUNITY_STATUSES.join(', ')}.`);
      }
      status = s;
    }
  }

  return {
    q: qRaw,
    category,
    city,
    sort,
    deadlineState,
    includeExpired,
    page,
    limit,
    status,
  };
}
