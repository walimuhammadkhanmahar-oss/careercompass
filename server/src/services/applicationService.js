import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { Application } from '../models/Application.js';
import { Opportunity } from '../models/Opportunity.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/apiError.js';
import { computeDeadlineInfo } from '../utils/deadline.js';
import { recordAudit } from './auditService.js';

function generateReferenceId() {
  const randomPart = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `CC-${randomPart}`;
}

export async function submitApplication(idOrSlug, payload, account = null) {
  const value = String(idOrSlug || '').trim();
  const isObjectId = mongoose.Types.ObjectId.isValid(value);

  const opportunity = await Opportunity.findOne(
    isObjectId ? { _id: value, status: 'published' } : { slug: value.toLowerCase(), status: 'published' }
  );

  if (!opportunity) {
    throw ApiError.notFound('This opportunity is unavailable or may have been removed.');
  }

  const deadlineInfo = computeDeadlineInfo(opportunity.deadline, { closingSoonDays: env.closingSoonDays });
  if (deadlineInfo.deadlineStatus === 'expired') {
    throw ApiError.badRequest('Applications for this opportunity have closed because the deadline has passed.');
  }

  // Prevent duplicate submission by same email for the same opportunity
  const existing = await Application.findOne({
    opportunity: opportunity._id,
    email: payload.email,
  }).lean();

  if (existing) {
    throw ApiError.conflict(
      `You have already applied to this opportunity with ${payload.email}. Your tracking reference is ${existing.referenceId}.`
    );
  }

  const referenceId = generateReferenceId();
  const created = await Application.create({
    ...payload,
    referenceId,
    opportunity: opportunity._id,
    applicantUser: account?.role === 'user' ? account._id : null,
    status: 'submitted',
  });

  await recordAudit({
    action: 'APPLICATION_SUBMIT',
    opportunity,
    adminEmail: payload.email,
    details: `Application ${referenceId} submitted by ${payload.fullName}.`,
  });

  return {
    ...created.toObject(),
    opportunityTitle: opportunity.title,
    opportunitySlug: opportunity.slug,
    opportunityCategory: opportunity.category,
  };
}

export async function listUserApplications(user) {
  const docs = await Application.find({
    $or: [{ applicantUser: user._id }, { email: user.email.toLowerCase() }],
  })
    .populate('opportunity', 'title slug category city deadline sourceName status')
    .sort({ createdAt: -1, _id: -1 })
    .lean();

  return docs;
}

export async function getUserAppliedOpportunityIds(user) {
  if (!user || user.role !== 'user') return [];
  const rows = await Application.find({
    $or: [{ applicantUser: user._id }, { email: user.email.toLowerCase() }],
  })
    .select('opportunity')
    .lean();
  return [...new Set(rows.map((r) => r.opportunity?.toString()).filter(Boolean))];
}

export async function listAdminApplications({ status = '', page = 1, limit = 20 } = {}) {
  const filter = {};
  if (status && status !== 'all') {
    filter.status = status;
  }

  const safePage = Math.max(1, Number.parseInt(page, 10) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number.parseInt(limit, 10) || 20));
  const skip = (safePage - 1) * safeLimit;

  const [items, total, counts] = await Promise.all([
    Application.find(filter)
      .populate('opportunity', 'title slug category city deadline status')
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(safeLimit)
      .lean(),
    Application.countDocuments(filter),
    Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
  ]);

  const byStatus = { submitted: 0, under_review: 0, shortlisted: 0, rejected: 0 };
  let totalAll = 0;
  for (const row of counts) {
    byStatus[row._id] = row.count;
    totalAll += row.count;
  }

  return {
    data: items,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    },
    counts: {
      all: totalAll,
      ...byStatus,
    },
  };
}

export async function updateApplicationStatus(id, { status, reviewerNote }, admin) {
  const existing = await Application.findById(id).populate('opportunity', 'title');
  if (!existing) {
    throw ApiError.notFound('Application record not found.');
  }

  existing.status = status;
  existing.reviewerNote = reviewerNote;
  await existing.save();

  await recordAudit({
    action: 'APPLICATION_UPDATE',
    opportunity: existing.opportunity?._id || null,
    opportunityTitle: existing.opportunity?.title || '',
    admin,
    details: `Updated application ${existing.referenceId} status to "${status}".`,
  });

  return existing;
}
