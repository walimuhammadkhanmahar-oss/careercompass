import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { MESSAGES } from '../config/constants.js';
import { Administrator } from '../models/Administrator.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/apiError.js';

export const AUTH_COOKIE_NAME = 'cc_admin_session';

export function signSessionToken(account) {
  return jwt.sign(
    {
      sub: account._id.toString(),
      role: account.role,
      email: account.email,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

// Keep alias for backward compatibility
export const signAdminToken = signSessionToken;

export function setAuthCookie(res, token) {
  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    path: '/',
    maxAge: 8 * 60 * 60 * 1000, // 8 hours
  });
}

export function clearAuthCookie(res) {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    path: '/',
  });
}

function extractToken(req) {
  if (req.cookies && req.cookies[AUTH_COOKIE_NAME]) {
    return req.cookies[AUTH_COOKIE_NAME];
  }
  const authHeader = req.headers.authorization;
  if (authHeader && typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

async function resolveSession(req) {
  const token = extractToken(req);
  if (!token) return null;

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch {
    return null;
  }
  if (!payload?.sub || !payload?.role) return null;

  if (payload.role === 'administrator') {
    const admin = await Administrator.findById(payload.sub).select('name email role isActive lastLoginAt');
    if (!admin || !admin.isActive || admin.role !== 'administrator') return null;
    return { account: admin, role: 'administrator' };
  }

  if (payload.role === 'user') {
    const user = await User.findById(payload.sub).select('name email role isActive lastLoginAt savedOpportunities');
    if (!user || !user.isActive) return null;
    return { account: user, role: 'user' };
  }

  return null;
}

export async function optionalAuth(req, _res, next) {
  try {
    const resolved = await resolveSession(req);
    if (resolved) {
      req.account = resolved.account;
      req.accountRole = resolved.role;
      if (resolved.role === 'administrator') req.admin = resolved.account;
      else req.user = resolved.account;
    }
    next();
  } catch (err) {
    next(err);
  }
}

export async function requireAuth(req, _res, next) {
  try {
    const resolved = await resolveSession(req);
    if (!resolved) {
      throw ApiError.unauthorized('Please sign in to access this feature.');
    }
    req.account = resolved.account;
    req.accountRole = resolved.role;
    if (resolved.role === 'administrator') req.admin = resolved.account;
    else req.user = resolved.account;
    next();
  } catch (err) {
    next(err);
  }
}

export async function requireAdmin(req, _res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      throw ApiError.unauthorized(MESSAGES.AUTH_REQUIRED);
    }

    let payload;
    try {
      payload = jwt.verify(token, env.jwtSecret);
    } catch {
      throw ApiError.unauthorized('Your session has expired or is invalid. Please sign in again.');
    }

    if (!payload?.sub) {
      throw ApiError.unauthorized(MESSAGES.AUTH_REQUIRED);
    }

    if (payload.role !== 'administrator') {
      throw ApiError.forbidden(MESSAGES.FORBIDDEN);
    }

    const admin = await Administrator.findById(payload.sub).select('name email role isActive lastLoginAt');
    if (!admin || !admin.isActive) {
      throw ApiError.unauthorized('Administrator account is unavailable or disabled.');
    }

    if (admin.role !== 'administrator') {
      throw ApiError.forbidden(MESSAGES.FORBIDDEN);
    }

    req.admin = admin;
    req.account = admin;
    req.accountRole = 'administrator';
    next();
  } catch (err) {
    next(err);
  }
}
