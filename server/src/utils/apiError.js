export class ApiError extends Error {
  constructor(statusCode, message, { fieldErrors = null, code = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.fieldErrors = fieldErrors;
    this.code = code;
    this.isOperational = true;
  }

  static badRequest(message, fieldErrors = null) {
    return new ApiError(400, message, { fieldErrors, code: 'BAD_REQUEST' });
  }

  static unauthorized(message = 'Authentication required.') {
    return new ApiError(401, message, { code: 'UNAUTHORIZED' });
  }

  static forbidden(message = 'You do not have permission to perform this action.') {
    return new ApiError(403, message, { code: 'FORBIDDEN' });
  }

  static notFound(message = 'Resource not found.') {
    return new ApiError(404, message, { code: 'NOT_FOUND' });
  }

  static conflict(message = 'Resource already exists.') {
    return new ApiError(409, message, { code: 'CONFLICT' });
  }
}
