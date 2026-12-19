import { AuditLog } from '../models/AuditLog.js';
import { logger } from '../utils/logger.js';

export async function recordAudit({ action, opportunity = null, opportunityTitle = '', admin = null, adminEmail = '', details = '' }) {
  try {
    await AuditLog.create({
      action,
      opportunity: opportunity?._id || opportunity || null,
      opportunityTitle: opportunityTitle || opportunity?.title || '',
      administrator: admin?._id || admin || null,
      administratorEmail: adminEmail || admin?.email || '',
      details,
    });
  } catch (err) {
    // Audit logging failure should not break primary operation, but log it clearly
    logger.error('Failed to record audit log', { action, message: err.message });
  }
}

export async function listAuditLogs({ page = 1, limit = 25 }) {
  const safePage = Math.max(1, Number.parseInt(page, 10) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number.parseInt(limit, 10) || 25));
  const skip = (safePage - 1) * safeLimit;

  const [items, total] = await Promise.all([
    AuditLog.find().sort({ createdAt: -1, _id: -1 }).skip(skip).limit(safeLimit).lean(),
    AuditLog.countDocuments(),
  ]);

  return {
    data: items,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    },
  };
}
