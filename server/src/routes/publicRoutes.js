import { Router } from 'express';
import {
  getCategories,
  getCities,
  getOpportunityDetail,
  healthCheck,
  listOpportunities,
} from '../controllers/publicController.js';

import { applyToOpportunityHandler } from '../controllers/applicationController.js';
import { optionalAuth } from '../middleware/auth.js';

const router = Router();

router.get('/health', healthCheck);
router.get('/categories', getCategories);
router.get('/cities', getCities);
router.get('/opportunities', listOpportunities);
router.get('/opportunities/:idOrSlug', getOpportunityDetail);
router.post('/opportunities/:idOrSlug/apply', optionalAuth, applyToOpportunityHandler);

export default router;
