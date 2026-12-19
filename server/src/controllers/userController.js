import { validateObjectId, validateOpportunityPayload } from '../validators/opportunityValidators.js';
import {
  createUserSubmission,
  getUserSavedOpportunities,
  getUserSubmissionById,
  listUserSubmissions,
  toggleSavedOpportunity,
  updateUserSubmission,
} from '../services/userService.js';
import { ApiError } from '../utils/apiError.js';

function ensureRegularUser(req) {
  if (!req.account || req.accountRole !== 'user') {
    throw ApiError.forbidden('Sign in with a user account to manage saved listings and submissions.');
  }
  return req.account;
}

export async function getSavedHandler(req, res, next) {
  try {
    res.set('Cache-Control', 'no-store');
    const user = ensureRegularUser(req);
    const data = await getUserSavedOpportunities(user._id);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function toggleSavedHandler(req, res, next) {
  try {
    const user = ensureRegularUser(req);
    const oppId = validateObjectId(req.params.opportunityId, 'opportunity ID');
    const result = await toggleSavedOpportunity(user._id, oppId);
    res.status(200).json({
      success: true,
      message: result.saved ? 'Opportunity saved to your dashboard.' : 'Removed from saved opportunities.',
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

export async function listSubmissionsHandler(req, res, next) {
  try {
    res.set('Cache-Control', 'no-store');
    const user = ensureRegularUser(req);
    const data = await listUserSubmissions(user._id);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function getSubmissionHandler(req, res, next) {
  try {
    res.set('Cache-Control', 'no-store');
    const user = ensureRegularUser(req);
    const id = validateObjectId(req.params.id, 'submission ID');
    const data = await getUserSubmissionById(user._id, id);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function createSubmissionHandler(req, res, next) {
  try {
    const user = ensureRegularUser(req);
    const validated = validateOpportunityPayload(
      { ...req.body, status: 'review' },
      { isUpdate: false }
    );
    const created = await createUserSubmission(validated, user);
    res.status(201).json({
      success: true,
      message: 'Opportunity submitted! It is now awaiting administrator review before going live.',
      data: created,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateSubmissionHandler(req, res, next) {
  try {
    const user = ensureRegularUser(req);
    const id = validateObjectId(req.params.id, 'submission ID');
    const validated = validateOpportunityPayload(req.body, { isUpdate: true });
    const updated = await updateUserSubmission(user._id, id, validated, user);
    res.status(200).json({
      success: true,
      message: 'Submission updated and kept in review queue.',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
}
