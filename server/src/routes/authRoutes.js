import { Router } from 'express';
import { login, logout, me, register, session, unifiedLogin } from '../controllers/authController.js';
import { optionalAuth, requireAdmin } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiters.js';

const router = Router();

// Admin-specific sign-in (kept for compatibility with /admin/login)
router.post('/login', authLimiter, login);

// Unified sign-in (Users & Administrators)
router.post('/signin', authLimiter, unifiedLogin);

// Public User Registration (ALWAYS creates role: 'user', never administrator)
router.post('/register', authLimiter, register);

router.post('/logout', logout);

// Returns 200 with authenticated: true/false so public pages don't log noisy 401 errors
router.get('/session', optionalAuth, session);

// Strictly requires administrator role
router.get('/me', requireAdmin, me);

export default router;
