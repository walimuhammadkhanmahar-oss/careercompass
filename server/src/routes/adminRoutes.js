import { Router } from 'express';
import {
  checkDuplicateHandler,
  createOpportunityHandler,
  deleteOpportunityHandler,
  getAuditLogsHandler,
  getOpportunity,
  getStats,
  listOpportunities,
  updateOpportunityHandler,
  updateStatusHandler,
} from '../controllers/adminController.js';
import {
  listAdminApplicationsHandler,
  updateAdminApplicationHandler,
} from '../controllers/applicationController.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

// Every administrative endpoint enforces server-side authentication & role authorization (SRS Section 7.4, 26.2)
router.use(requireAdmin);

router.get('/stats', getStats);
router.get('/audit-logs', getAuditLogsHandler);
router.get('/applications', listAdminApplicationsHandler);
router.patch('/applications/:id', updateAdminApplicationHandler);
router.post('/opportunities/check-duplicate', checkDuplicateHandler);
router.get('/opportunities', listOpportunities);
router.get('/opportunities/:id', getOpportunity);
router.post('/opportunities', createOpportunityHandler);
router.patch('/opportunities/:id', updateOpportunityHandler);
router.patch('/opportunities/:id/status', updateStatusHandler);
router.delete('/opportunities/:id', deleteOpportunityHandler);

export default router;
