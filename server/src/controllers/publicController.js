import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { validateListQuery } from '../validators/opportunityValidators.js';
import {
  getCategoriesWithCounts,
  getPublicOpportunityByIdOrSlug,
  getPublishedCities,
  getRelatedOpportunities,
  listPublicOpportunities,
} from '../services/opportunityService.js';

export function healthCheck(_req, res) {
  const dbReady = mongoose.connection.readyState === 1;
  res.status(dbReady ? 200 : 503).json({
    success: dbReady,
    status: dbReady ? 'ok' : 'degraded',
    database: dbReady ? 'connected' : 'disconnected',
    closingSoonDays: env.closingSoonDays,
    timestamp: new Date().toISOString(),
  });
}

export async function getCategories(_req, res, next) {
  try {
    const categories = await getCategoriesWithCounts();
    res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (err) {
    next(err);
  }
}

export async function getCities(_req, res, next) {
  try {
    const cities = await getPublishedCities();
    res.status(200).json({
      success: true,
      data: cities,
    });
  } catch (err) {
    next(err);
  }
}

export async function listOpportunities(req, res, next) {
  try {
    const params = validateListQuery(req.query, { isAdmin: false });
    const result = await listPublicOpportunities(params);
    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (err) {
    next(err);
  }
}

export async function getOpportunityDetail(req, res, next) {
  try {
    const opportunity = await getPublicOpportunityByIdOrSlug(req.params.idOrSlug);
    const related = await getRelatedOpportunities(opportunity, 3);
    res.status(200).json({
      success: true,
      data: opportunity,
      related,
      meta: {
        closingSoonDays: env.closingSoonDays,
      },
    });
  } catch (err) {
    next(err);
  }
}
