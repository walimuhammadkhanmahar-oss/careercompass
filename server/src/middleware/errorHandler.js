import { MESSAGES } from '../config/constants.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/apiError.js';
import { logger } from '../utils/logger.js';

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `API endpoint not found: ${req.method} ${req.originalUrl}`,
    },
  });
}

export function errorHandler(err, req, res, _next) {
  // Operational errors thrown explicitly
  if (err instanceof ApiError) {
    const payload = {
      success: false,
      error: {
        code: err.code || 'ERROR',
        message: err.message,
      },
    };
    if (err.fieldErrors) {
      payload.error.fieldErrors = err.fieldErrors;
    }
    return res.status(err.statusCode).json(payload);
  }

  // Invalid JSON body
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_JSON',
        message: 'Malformed JSON in request body.',
      },
    });
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const fieldErrors = {};
    for (const [field, detail] of Object.entries(err.errors || {})) {
      fieldErrors[field] = detail.message;
    }
    return res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Please review and fix the validation errors.',
        fieldErrors,
      },
    });
  }

  // Mongoose cast error (invalid ObjectId)
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_ID',
        message: 'Invalid record identifier.',
      },
    });
  }

  // Duplicate key error
  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      error: {
        code: 'DUPLICATE_KEY',
        message: 'A record with this unique value already exists.',
      },
    });
  }

  // CORS rejection
  if (err.message === 'Origin not allowed by CORS policy.') {
    return res.status(403).json({
      success: false,
      error: {
        code: 'CORS_FORBIDDEN',
        message: 'Request origin is not allowed by the server CORS policy.',
      },
    });
  }

  // Unexpected internal error — log internally, never expose stack traces or DB details
  logger.error('Unhandled server error', {
    method: req.method,
    path: req.originalUrl,
    name: err.name,
    message: err.message,
    ...(env.isProduction ? {} : { stack: err.stack }),
  });

  return res.status(500).json({
    success: false,
    error: {
      code: 'SERVER_ERROR',
      message: MESSAGES.SERVER_ERROR,
    },
  });
}
