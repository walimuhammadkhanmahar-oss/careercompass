import mongoose from 'mongoose';
import { CATEGORIES, DEADLINE_STATES, MESSAGES } from '../config/constants.js';
import { env } from '../config/env.js';
import { Opportunity } from '../models/Opportunity.js';
import { AuditLog } from '../models/AuditLog.js';
import { ApiError } from '../utils/apiError.js';
import { computeDeadlineInfo, getClosingSoonEndUtc, getTodayBoundaryUtc } from '../utils/deadline.js';
import { escapeRegex, generateUniqueSlug } from '../utils/slug.js';
import { recordAudit } from './auditService.js';

const PUBLIC_LIST_PROJECTION = {
  title: 1,
  slug: 1,
  category: 1,
  benefitSummary: 1,
  city: 1,
  coverage: 1,
  deadline: 1,
  sourceName: 1,
  status: 1,
  isDemo: 1,
  tags: 1,
  publishedAt: 1,
  updatedAt: 1,
};

const PUBLIC_DETAIL_PROJECTION = {
  ...PUBLIC_LIST_PROJECTION,
  description: 1,
  eligibility: 1,
  applicationUrl: 1,
  sourceUrl: 1,
  applicationSteps: 1,
  categoryDetails: 1,
  createdAt: 1,
};

function enrichOpportunity(doc) {
  if (!doc) return null;
  const plain = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  const deadlineInfo = computeDeadlineInfo(plain.deadline, { closingSoonDays: env.closingSoonDays });
  return {
    ...plain,
    ...deadlineInfo,
  };
}

function buildDeadlineFilter(deadlineState, includeExpired, isAdmin) {
  const todayStart = getTodayBoundaryUtc();
  const closingSoonEnd = getClosingSoonEndUtc(env.closingSoonDays);

  if (deadlineState === DEADLINE_STATES.EXPIRED) {
    return { deadline: { $ne: null, $lt: todayStart } };
  }
  if (deadlineState === DEADLINE_STATES.CLOSING_SOON) {
    return { deadline: { $gte: todayStart, $lte: closingSoonEnd } };
  }
  if (deadlineState === DEADLINE_STATES.UPCOMING) {
    return { deadline: { $gt: closingSoonEnd } };
  }
  if (deadlineState === DEADLINE_STATES.NOT_SPECIFIED) {
    return { deadline: null };
  }
  if (deadlineState === 'active') {
    return { $or: [{ deadline: null }, { deadline: { $gte: todayStart } }] };
  }
  if (deadlineState === 'all') {
    return null;
  }

  // Default behavior: public listings exclude expired unless explicitly requested (SRS Section 9.3 & 41.4)
  if (!isAdmin && !includeExpired) {
    return { $or: [{ deadline: null }, { deadline: { $gte: todayStart } }] };
  }
  return null;
}

function buildSearchFilter(q) {
  if (!q) return null;
  const pattern = escapeRegex(q);
  const regex = new RegExp(pattern, 'i');
  return {
    $or: [
      { title: regex },
      { benefitSummary: regex },
      { description: regex },
      { sourceName: regex },
      { city: regex },
      { coverage: regex },
      { tags: regex },
    ],
  };
}

function buildSortStage(sort, isAdmin) {
  const primaryDate = isAdmin ? 'updatedAt' : 'publishedAt';
  if (sort === 'deadline_asc' || sort === 'deadline_desc') {
    return null; // Handled via aggregation so nulls and expired records sort cleanly after upcoming ones
  }
  return { [primaryDate]: -1, _id: -1 };
}

async function queryOpportunities({
  q = '',
  category = null,
  city = null,
  sort = 'latest',
  deadlineState = '',
  includeExpired = false,
  page = 1,
  limit = env.defaultPageSize,
  status = null,
  isAdmin = false,
}) {
  const andConditions = [];

  // Mandatory public visibility constraint (SRS Section 54.1)
  if (!isAdmin) {
    andConditions.push({ status: 'published' });
  } else if (status) {
    andConditions.push({ status });
  }

  if (category) {
    andConditions.push({ category });
  }

  if (city) {
    const cityRegex = new RegExp(`^${escapeRegex(city)}$`, 'i');
    andConditions.push({
      $or: [{ city: cityRegex }, { coverage: cityRegex }],
    });
  }

  const deadlineCond = buildDeadlineFilter(deadlineState, includeExpired, isAdmin);
  if (deadlineCond) {
    andConditions.push(deadlineCond);
  }

  const searchCond = buildSearchFilter(q);
  if (searchCond) {
    andConditions.push(searchCond);
  }

  const filter = andConditions.length > 0 ? { $and: andConditions } : {};
  const skip = (page - 1) * limit;

  let rawItems;
  let total;

  if (sort === 'deadline_asc' || sort === 'deadline_desc') {
    // SRS Section 39.4: Valid upcoming deadlines come before missing or expired ones
    const todayStart = getTodayBoundaryUtc();
    const direction = sort === 'deadline_asc' ? 1 : -1;
    const primarySortDate = isAdmin ? 'updatedAt' : 'publishedAt';

    const pipeline = [
      { $match: filter },
      {
        $addFields: {
          _deadlineRank: {
            $cond: [
              { $and: [{ $ne: ['$deadline', null] }, { $gte: ['$deadline', todayStart] }] },
              0, // Upcoming / Closing soon first
              {
                $cond: [
                  { $eq: ['$deadline', null] },
                  1, // Not specified second
                  2, // Expired last
                ],
              },
            ],
          },
        },
      },
      {
        $sort: {
          _deadlineRank: 1,
          deadline: direction,
          [primarySortDate]: -1,
          _id: -1,
        },
      },
      {
        $facet: {
          items: [
            { $skip: skip },
            { $limit: limit },
            ...(isAdmin
              ? [{ $project: { _deadlineRank: 0, __v: 0 } }]
              : [{ $project: { ...PUBLIC_LIST_PROJECTION } }]),
          ],
          count: [{ $count: 'total' }],
        },
      },
    ];

    const [result] = await Opportunity.aggregate(pipeline);
    rawItems = result?.items || [];
    total = result?.count?.[0]?.total || 0;
  } else {
    const sortObj = buildSortStage(sort, isAdmin);
    const query = Opportunity.find(filter)
      .sort(sortObj)
      .skip(skip)
      .limit(limit);

    if (!isAdmin) {
      query.select(PUBLIC_LIST_PROJECTION);
    } else {
      query.select('-__v').populate('createdBy', 'name email').populate('updatedBy', 'name email');
    }

    [rawItems, total] = await Promise.all([query.lean(), Opportunity.countDocuments(filter)]);
  }

  return {
    data: rawItems.map(enrichOpportunity),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
    meta: {
      closingSoonDays: env.closingSoonDays,
      activeFilters: {
        q: q || null,
        category: category || null,
        city: city || null,
        deadlineState: deadlineState || (includeExpired || isAdmin ? 'all' : 'active'),
        sort,
        ...(isAdmin ? { status: status || 'all' } : {}),
      },
    },
  };
}

export async function listPublicOpportunities(params) {
  return queryOpportunities({ ...params, isAdmin: false });
}

export async function listAdminOpportunities(params) {
  return queryOpportunities({ ...params, isAdmin: true });
}

export async function getPublicOpportunityByIdOrSlug(idOrSlug) {
  if (!idOrSlug || typeof idOrSlug !== 'string') {
    throw ApiError.notFound(MESSAGES.NOT_FOUND);
  }
  const value = idOrSlug.trim();
  const isObjectId = mongoose.Types.ObjectId.isValid(value);

  const query = isObjectId
    ? { _id: value, status: 'published' }
    : { slug: value.toLowerCase(), status: 'published' };

  const doc = await Opportunity.findOne(query).select(PUBLIC_DETAIL_PROJECTION).lean();
  if (!doc) {
    throw ApiError.notFound(MESSAGES.NOT_FOUND);
  }
  return enrichOpportunity(doc);
}

export async function getRelatedOpportunities(opportunity, limit = 3) {
  const todayStart = getTodayBoundaryUtc();
  const docs = await Opportunity.find({
    status: 'published',
    category: opportunity.category,
    _id: { $ne: opportunity._id },
    $or: [{ deadline: null }, { deadline: { $gte: todayStart } }],
  })
    .select(PUBLIC_LIST_PROJECTION)
    .sort({ publishedAt: -1, _id: -1 })
    .limit(limit)
    .lean();

  return docs.map(enrichOpportunity);
}

export async function getAdminOpportunityById(id) {
  const doc = await Opportunity.findById(id)
    .select('-__v')
    .populate('createdBy', 'name email')
    .populate('updatedBy', 'name email')
    .populate('reviewedBy', 'name email')
    .lean();
  if (!doc) {
    throw ApiError.notFound('Opportunity record not found.');
  }
  return enrichOpportunity(doc);
}

export async function getCategoriesWithCounts() {
  const todayStart = getTodayBoundaryUtc();
  const counts = await Opportunity.aggregate([
    {
      $match: {
        status: 'published',
        $or: [{ deadline: null }, { deadline: { $gte: todayStart } }],
      },
    },
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);

  const allPublishedCounts = await Opportunity.aggregate([
    { $match: { status: 'published' } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);

  const activeMap = new Map(counts.map((c) => [c._id, c.count]));
  const totalMap = new Map(allPublishedCounts.map((c) => [c._id, c.count]));

  return CATEGORIES.map((cat) => ({
    ...cat,
    activeCount: activeMap.get(cat.name) || 0,
    totalCount: totalMap.get(cat.name) || 0,
  }));
}

export async function getPublishedCities() {
  const cities = await Opportunity.distinct('city', {
    status: 'published',
    city: { $nin: ['', null] },
  });
  return cities
    .map((c) => String(c).trim())
    .filter(Boolean)
    .sort((a, b) => {
      if (a === 'Nationwide') return -1;
      if (b === 'Nationwide') return 1;
      if (a === 'Not specified') return 1;
      if (b === 'Not specified') return -1;
      return a.localeCompare(b);
    });
}

function assertReadyToPublish(doc) {
  const fieldErrors = {};
  if (!doc.title || !doc.title.trim()) fieldErrors.title = MESSAGES.REQUIRED_TITLE;
  if (!doc.category) fieldErrors.category = MESSAGES.REQUIRED_CATEGORY;
  if (!doc.benefitSummary || !doc.benefitSummary.trim()) fieldErrors.benefitSummary = MESSAGES.REQUIRED_BENEFIT;
  if (!doc.applicationUrl || !doc.applicationUrl.trim()) {
    fieldErrors.applicationUrl = MESSAGES.INVALID_APP_URL;
  }
  if (Object.keys(fieldErrors).length > 0) {
    throw ApiError.badRequest('Complete all required fields before publishing.', fieldErrors);
  }
}

export async function createOpportunity(data, admin) {
  const slug = await generateUniqueSlug(data.title, Opportunity);
  const status = data.status || 'draft';

  if (status === 'published') {
    assertReadyToPublish(data);
  }

  const now = new Date();
  const doc = await Opportunity.create({
    ...data,
    slug,
    status,
    publishedAt: status === 'published' ? now : null,
    reviewedAt: status === 'review' || status === 'published' ? now : null,
    reviewedBy: status === 'review' || status === 'published' ? admin._id : null,
    createdBy: admin._id,
    updatedBy: admin._id,
  });

  await recordAudit({
    action: status === 'published' ? 'PUBLISH' : 'CREATE',
    opportunity: doc,
    admin,
    details: `Created opportunity as "${status}" in category "${doc.category}".`,
  });

  return enrichOpportunity(doc);
}

export async function updateOpportunity(id, data, admin) {
  const existing = await Opportunity.findById(id);
  if (!existing) {
    throw ApiError.notFound('Opportunity record not found.');
  }

  const nextState = {
    title: data.title ?? existing.title,
    category: data.category ?? existing.category,
    benefitSummary: data.benefitSummary ?? existing.benefitSummary,
    applicationUrl: data.applicationUrl !== undefined ? data.applicationUrl : existing.applicationUrl,
    status: data.status ?? existing.status,
  };

  if (nextState.status === 'published') {
    assertReadyToPublish(nextState);
  }

  if (data.title && data.title !== existing.title) {
    existing.slug = await generateUniqueSlug(data.title, Opportunity, existing._id);
  }

  const previousStatus = existing.status;

  Object.assign(existing, data);
  existing.updatedBy = admin._id;

  if (data.status === 'published' && !existing.publishedAt) {
    existing.publishedAt = new Date();
  }
  if (data.status === 'published' || data.status === 'review') {
    existing.reviewedAt = new Date();
    existing.reviewedBy = admin._id;
  }

  await existing.save();

  await recordAudit({
    action: previousStatus !== existing.status && existing.status === 'published' ? 'PUBLISH' : 'UPDATE',
    opportunity: existing,
    admin,
    details:
      previousStatus !== existing.status
        ? `Updated opportunity and changed status from "${previousStatus}" to "${existing.status}".`
        : 'Updated opportunity details.',
  });

  return enrichOpportunity(existing);
}

export async function updateOpportunityStatus(id, nextStatus, admin) {
  const existing = await Opportunity.findById(id);
  if (!existing) {
    throw ApiError.notFound('Opportunity record not found.');
  }

  if (nextStatus === 'published') {
    assertReadyToPublish(existing);
  }

  const previousStatus = existing.status;
  existing.status = nextStatus;
  existing.updatedBy = admin._id;

  if (nextStatus === 'published') {
    existing.publishedAt = existing.publishedAt || new Date();
    existing.reviewedAt = new Date();
    existing.reviewedBy = admin._id;
  } else if (nextStatus === 'review') {
    existing.reviewedAt = new Date();
    existing.reviewedBy = admin._id;
  }

  await existing.save();

  const actionMap = {
    published: 'PUBLISH',
    unpublished: 'UNPUBLISH',
    archived: 'ARCHIVE',
    review: 'REVIEW',
    draft: 'DRAFT',
  };

  await recordAudit({
    action: actionMap[nextStatus] || 'UPDATE',
    opportunity: existing,
    admin,
    details: `Changed status from "${previousStatus}" to "${nextStatus}".`,
  });

  return enrichOpportunity(existing);
}

export async function deleteOrArchiveOpportunity(id, { permanent = false } = {}, admin) {
  const existing = await Opportunity.findById(id);
  if (!existing) {
    throw ApiError.notFound('Opportunity record not found.');
  }

  if (!permanent) {
    existing.status = 'archived';
    existing.updatedBy = admin._id;
    await existing.save();
    await recordAudit({
      action: 'ARCHIVE',
      opportunity: existing,
      admin,
      details: 'Archived opportunity via soft removal.',
    });
    return { archived: true, record: enrichOpportunity(existing) };
  }

  const snapshotTitle = existing.title;
  const snapshotId = existing._id;
  await existing.deleteOne();

  await recordAudit({
    action: 'DELETE',
    opportunityTitle: snapshotTitle,
    admin,
    details: `Permanently deleted opportunity (${snapshotId}).`,
  });

  return { deleted: true, id: snapshotId };
}

export async function findPotentialDuplicates({ title, sourceUrl, sourceName, excludeId }) {
  const orConditions = [];
  if (title && title.trim().length >= 4) {
    orConditions.push({ title: new RegExp(`^${escapeRegex(title.trim())}$`, 'i') });
  }
  if (sourceUrl && sourceUrl.trim().length >= 10) {
    orConditions.push({ sourceUrl: sourceUrl.trim() });
  }
  if (sourceName && sourceName.trim().length >= 3 && title && title.trim().length >= 4) {
    orConditions.push({
      sourceName: new RegExp(`^${escapeRegex(sourceName.trim())}$`, 'i'),
      title: new RegExp(escapeRegex(title.trim().split(/\s+/).slice(0, 3).join(' ')), 'i'),
    });
  }

  if (orConditions.length === 0) return [];

  const filter = { $or: orConditions };
  if (excludeId && mongoose.Types.ObjectId.isValid(excludeId)) {
    filter._id = { $ne: excludeId };
  }

  const matches = await Opportunity.find(filter)
    .select('title slug category status sourceName sourceUrl deadline updatedAt')
    .limit(5)
    .lean();

  return matches.map(enrichOpportunity);
}

export async function getAdminDashboardStats() {
  const todayStart = getTodayBoundaryUtc();
  const closingSoonEnd = getClosingSoonEndUtc(env.closingSoonDays);

  const [
    statusCounts,
    categoryCounts,
    closingSoonCount,
    expiredPublishedCount,
    closingSoonItems,
    recentItems,
    recentLogs,
  ] = await Promise.all([
    Opportunity.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Opportunity.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
    Opportunity.countDocuments({
      status: 'published',
      deadline: { $gte: todayStart, $lte: closingSoonEnd },
    }),
    Opportunity.countDocuments({
      status: 'published',
      deadline: { $ne: null, $lt: todayStart },
    }),
    Opportunity.find({
      status: 'published',
      deadline: { $gte: todayStart, $lte: closingSoonEnd },
    })
      .select('title slug category city deadline status sourceName')
      .sort({ deadline: 1, _id: -1 })
      .limit(6)
      .lean(),
    Opportunity.find()
      .select('title slug category status deadline updatedAt publishedAt isDemo')
      .sort({ updatedAt: -1, _id: -1 })
      .limit(6)
      .lean(),
    AuditLog.find().sort({ createdAt: -1, _id: -1 }).limit(8).lean(),
  ]);

  const byStatus = { draft: 0, review: 0, published: 0, unpublished: 0, archived: 0 };
  let total = 0;
  for (const row of statusCounts) {
    byStatus[row._id] = row.count;
    total += row.count;
  }

  const byCategoryMap = new Map(categoryCounts.map((c) => [c._id, c.count]));
  const byCategory = CATEGORIES.map((c) => ({
    name: c.name,
    slug: c.slug,
    count: byCategoryMap.get(c.name) || 0,
  }));

  return {
    totals: {
      total,
      ...byStatus,
      closingSoon: closingSoonCount,
      expiredPublished: expiredPublishedCount,
    },
    byCategory,
    closingSoonItems: closingSoonItems.map(enrichOpportunity),
    recentItems: recentItems.map(enrichOpportunity),
    recentLogs,
    closingSoonDays: env.closingSoonDays,
  };
}
