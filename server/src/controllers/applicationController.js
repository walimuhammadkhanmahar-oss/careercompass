import {
  validateApplicationPayload,
  validateApplicationStatusUpdate,
} from '../validators/applicationValidators.js';
import { validateObjectId } from '../validators/opportunityValidators.js';
import {
  listAdminApplications,
  listUserApplications,
  submitApplication,
  updateApplicationStatus,
} from '../services/applicationService.js';
import { ApiError } from '../utils/apiError.js';

export async function applyToOpportunityHandler(req, res, next) {
  try {
    const validated = validateApplicationPayload(req.body);
    const created = await submitApplication(req.params.idOrSlug, validated, req.account || null);
    res.status(201).json({
      success: true,
      message: 'Your application has been submitted successfully.',
      data: created,
    });
  } catch (err) {
    next(err);
  }
}

export async function listMyApplicationsHandler(req, res, next) {
  try {
    res.set('Cache-Control', 'no-store');
    if (!req.account || req.accountRole !== 'user') {
      throw ApiError.forbidden('Sign in with a user account to view your submitted applications.');
    }
    const data = await listUserApplications(req.account);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function listAdminApplicationsHandler(req, res, next) {
  try {
    res.set('Cache-Control', 'no-store');
    const result = await listAdminApplications({
      status: req.query.status || '',
      page: req.query.page,
      limit: req.query.limit,
    });
    res.status(200).json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
}

export async function updateAdminApplicationHandler(req, res, next) {
  try {
    const id = validateObjectId(req.params.id, 'application ID');
    const payload = validateApplicationStatusUpdate(req.body);
    const updated = await updateApplicationStatus(id, payload, req.admin);
    res.status(200).json({
      success: true,
      message: 'Application status updated successfully.',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
}
