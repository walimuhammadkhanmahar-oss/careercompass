import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import {
  createSubmissionHandler,
  getSavedHandler,
  getSubmissionHandler,
  listSubmissionsHandler,
  toggleSavedHandler,
  updateSubmissionHandler,
} from '../controllers/userController.js';

import { listMyApplicationsHandler } from '../controllers/applicationController.js';

const router = Router();

router.use(requireAuth);

router.get('/saved', getSavedHandler);
router.post('/saved/:opportunityId', toggleSavedHandler);

router.get('/applications', listMyApplicationsHandler);

router.get('/submissions', listSubmissionsHandler);
router.get('/submissions/:id', getSubmissionHandler);
router.post('/submissions', createSubmissionHandler);
router.patch('/submissions/:id', updateSubmissionHandler);

export default router;
