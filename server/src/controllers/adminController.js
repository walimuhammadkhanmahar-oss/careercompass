import { MESSAGES } from '../config/constants.js';
import {
  validateListQuery,
  validateObjectId,
  validateOpportunityPayload,
  validateStatusChange,
} from '../validators/opportunityValidators.js';
import {
  createOpportunity,
  deleteOrArchiveOpportunity,
  findPotentialDuplicates,
  getAdminDashboardStats,
  getAdminOpportunityById,
  listAdminOpportunities,
  updateOpportunity,
  updateOpportunityStatus,
} from '../services/opportunityService.js';
import { listAuditLogs } from '../services/auditService.js';

export async function getStats(_req, res, next) {
  try {
    res.set('Cache-Control', 'no-store');
    const stats = await getAdminDashboardStats();
    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (err) {
    next(err);
  }
}

export async function listOpportunities(req, res, next) {
  try {
    res.set('Cache-Control', 'no-store');
    const params = validateListQuery(req.query, { isAdmin: true });
    const result = await listAdminOpportunities(params);
    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (err) {
    next(err);
  }
}

export async function getOpportunity(req, res, next) {
  try {
    res.set('Cache-Control', 'no-store');
    const id = validateObjectId(req.params.id, 'opportunity ID');
    const opportunity = await getAdminOpportunityById(id);
    res.status(200).json({
      success: true,
      data: opportunity,
    });
  } catch (err) {
    next(err);
  }
}

export async function createOpportunityHandler(req, res, next) {
  try {
    const validated = validateOpportunityPayload(req.body, { isUpdate: false });
    const created = await createOpportunity(validated, req.admin);
    const message = created.status === 'published' ? MESSAGES.PUBLISH_SUCCESS : MESSAGES.SAVE_SUCCESS;
    res.status(201).json({
      success: true,
      message,
      data: created,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateOpportunityHandler(req, res, next) {
  try {
    const id = validateObjectId(req.params.id, 'opportunity ID');
    const validated = validateOpportunityPayload(req.body, { isUpdate: true });
    const updated = await updateOpportunity(id, validated, req.admin);
    res.status(200).json({
      success: true,
      message: MESSAGES.SAVE_SUCCESS,
      data: updated,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateStatusHandler(req, res, next) {
  try {
    const id = validateObjectId(req.params.id, 'opportunity ID');
    const nextStatus = validateStatusChange(req.body);
    const updated = await updateOpportunityStatus(id, nextStatus, req.admin);

    let message = MESSAGES.SAVE_SUCCESS;
    if (nextStatus === 'published') message = MESSAGES.PUBLISH_SUCCESS;
    else if (nextStatus === 'unpublished') message = MESSAGES.UNPUBLISH_SUCCESS;
    else if (nextStatus === 'archived') message = MESSAGES.ARCHIVE_SUCCESS;

    res.status(200).json({
      success: true,
      message,
      data: updated,
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteOpportunityHandler(req, res, next) {
  try {
    const id = validateObjectId(req.params.id, 'opportunity ID');
    const permanent = req.query.permanent === 'true';
    const result = await deleteOrArchiveOpportunity(id, { permanent }, req.admin);
    res.status(200).json({
      success: true,
      message: permanent ? MESSAGES.DELETE_SUCCESS : MESSAGES.ARCHIVE_SUCCESS,
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

export async function checkDuplicateHandler(req, res, next) {
  try {
    const { title = '', sourceUrl = '', sourceName = '', excludeId = '' } = req.body || {};
    const duplicates = await findPotentialDuplicates({ title, sourceUrl, sourceName, excludeId });
    res.status(200).json({
      success: true,
      data: duplicates,
    });
  } catch (err) {
    next(err);
  }
}

export async function getAuditLogsHandler(req, res, next) {
  try {
    res.set('Cache-Control', 'no-store');
    const result = await listAuditLogs({
      page: req.query.page,
      limit: req.query.limit,
    });
    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (err) {
    next(err);
  }
}
