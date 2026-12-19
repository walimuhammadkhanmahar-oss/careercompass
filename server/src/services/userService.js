import { Opportunity } from '../models/Opportunity.js';
import { User } from '../models/User.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/apiError.js';
import { computeDeadlineInfo } from '../utils/deadline.js';
import { generateUniqueSlug } from '../utils/slug.js';
import { recordAudit } from './auditService.js';

function enrich(doc) {
  if (!doc) return null;
  const plain = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  return {
    ...plain,
    ...computeDeadlineInfo(plain.deadline, { closingSoonDays: env.closingSoonDays }),
  };
}

export async function getUserSavedOpportunities(userId) {
  const user = await User.findById(userId).select('savedOpportunities').lean();
  if (!user) throw ApiError.notFound('User account not found.');

  const ids = user.savedOpportunities || [];
  if (ids.length === 0) return [];

  const docs = await Opportunity.find({
    _id: { $in: ids },
    status: 'published',
  })
    .select(
      'title slug category benefitSummary city coverage deadline sourceName status isDemo tags publishedAt updatedAt'
    )
    .sort({ publishedAt: -1, _id: -1 })
    .lean();

  return docs.map(enrich);
}

export async function toggleSavedOpportunity(userId, opportunityId) {
  const opportunity = await Opportunity.findOne({ _id: opportunityId, status: 'published' }).select('_id title');
  if (!opportunity) {
    throw ApiError.notFound('Opportunity not found or unavailable.');
  }

  const user = await User.findById(userId).select('savedOpportunities');
  if (!user) throw ApiError.notFound('User account not found.');

  const existingIndex = user.savedOpportunities.findIndex((id) => id.toString() === opportunityId.toString());
  let saved = false;

  if (existingIndex >= 0) {
    user.savedOpportunities.splice(existingIndex, 1);
    saved = false;
  } else {
    if (user.savedOpportunities.length >= 100) {
      throw ApiError.badRequest('You can save up to 100 opportunities.');
    }
    user.savedOpportunities.push(opportunity._id);
    saved = true;
  }

  await user.save();

  return {
    saved,
    opportunityId: opportunity._id.toString(),
    savedOpportunities: user.savedOpportunities.map((id) => id.toString()),
  };
}

export async function listUserSubmissions(userId) {
  const docs = await Opportunity.find({ submittedBy: userId })
    .select('-__v')
    .sort({ updatedAt: -1, _id: -1 })
    .lean();
  return docs.map(enrich);
}

export async function getUserSubmissionById(userId, id) {
  const doc = await Opportunity.findOne({ _id: id, submittedBy: userId }).select('-__v').lean();
  if (!doc) {
    throw ApiError.notFound('Submission not found.');
  }
  return enrich(doc);
}

/**
 * SRS Section 57.2: User submissions ALWAYS enter 'review' (pending-review) state
 * and are NEVER auto-published publicly until approved by an administrator.
 */
export async function createUserSubmission(data, user) {
  if (!data.applicationUrl || !data.applicationUrl.trim()) {
    throw ApiError.badRequest('Enter a valid official application URL.', {
      applicationUrl: 'Enter a valid official application URL.',
    });
  }

  const slug = await generateUniqueSlug(data.title, Opportunity);

  const doc = await Opportunity.create({
    ...data,
    slug,
    status: 'review', // Forced pending-review state
    isDemo: false,
    publishedAt: null,
    reviewedAt: null,
    reviewedBy: null,
    createdBy: null,
    submittedBy: user._id,
    submittedByEmail: user.email,
  });

  await recordAudit({
    action: 'USER_SUBMIT',
    opportunity: doc,
    adminEmail: user.email,
    details: `User "${user.name}" submitted opportunity for admin review (${doc.category}).`,
  });

  return enrich(doc);
}

export async function updateUserSubmission(userId, id, data, user) {
  const existing = await Opportunity.findOne({ _id: id, submittedBy: userId });
  if (!existing) {
    throw ApiError.notFound('Submission not found.');
  }

  if (existing.status === 'published') {
    throw ApiError.badRequest('Published opportunities can only be edited by an administrator.');
  }

  if (data.title && data.title !== existing.title) {
    existing.slug = await generateUniqueSlug(data.title, Opportunity, existing._id);
  }

  // Strip status so users cannot self-publish
  const { status: _ignoredStatus, isDemo: _ignoredDemo, ...safeData } = data;
  Object.assign(existing, safeData);
  existing.status = 'review';
  await existing.save();

  await recordAudit({
    action: 'USER_SUBMIT',
    opportunity: existing,
    adminEmail: user.email,
    details: `User "${user.name}" updated their pending submission.`,
  });

  return enrich(existing);
}
