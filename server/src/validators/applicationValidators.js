import { ApiError } from '../utils/apiError.js';
import { APPLICATION_STATUSES } from '../models/Application.js';
import { validateWebUrl } from './opportunityValidators.js';

export function validateApplicationPayload(body) {
  const fieldErrors = {};
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw ApiError.badRequest('Request body must be a valid JSON object.');
  }

  const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  const city = typeof body.city === 'string' ? body.city.trim() : '';
  const qualification = typeof body.qualification === 'string' ? body.qualification.trim() : '';
  const resumeUrlRaw = typeof body.resumeUrl === 'string' ? body.resumeUrl.trim() : '';
  const coverMessage = typeof body.coverMessage === 'string' ? body.coverMessage.trim() : '';

  if (!fullName) {
    fieldErrors.fullName = 'Enter your full name.';
  } else if (fullName.length < 2 || fullName.length > 120) {
    fieldErrors.fullName = 'Full name must be between 2 and 120 characters.';
  }

  if (!email) {
    fieldErrors.email = 'Enter your email address.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 180) {
    fieldErrors.email = 'Enter a valid email address.';
  }

  if (phone && (phone.length < 7 || phone.length > 30 || !/^[+\d\s\-()]+$/.test(phone))) {
    fieldErrors.phone = 'Enter a valid phone number or leave it blank.';
  }

  if (city.length > 100) {
    fieldErrors.city = 'City cannot exceed 100 characters.';
  }

  if (!qualification) {
    fieldErrors.qualification = 'Enter your highest qualification or current status.';
  } else if (qualification.length > 200) {
    fieldErrors.qualification = 'Qualification cannot exceed 200 characters.';
  }

  let resumeUrl = '';
  if (resumeUrlRaw) {
    const checked = validateWebUrl(resumeUrlRaw);
    if (!checked.valid) {
      fieldErrors.resumeUrl = 'Enter a valid resume or portfolio URL using http:// or https://.';
    } else {
      resumeUrl = checked.normalized;
    }
  }

  if (coverMessage.length > 2000) {
    fieldErrors.coverMessage = 'Cover message cannot exceed 2000 characters.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    throw ApiError.badRequest('Please review and fix the highlighted application fields.', fieldErrors);
  }

  return {
    fullName,
    email,
    phone,
    city,
    qualification,
    resumeUrl,
    coverMessage,
  };
}

export function validateApplicationStatusUpdate(body) {
  const status = typeof body?.status === 'string' ? body.status.trim().toLowerCase() : '';
  const reviewerNote = typeof body?.reviewerNote === 'string' ? body.reviewerNote.trim() : '';

  if (!APPLICATION_STATUSES.includes(status)) {
    throw ApiError.badRequest(`Status must be one of: ${APPLICATION_STATUSES.join(', ')}.`, {
      status: 'Select a valid application status.',
    });
  }
  if (reviewerNote.length > 500) {
    throw ApiError.badRequest('Reviewer note cannot exceed 500 characters.', {
      reviewerNote: 'Keep the note under 500 characters.',
    });
  }

  return { status, reviewerNote };
}
