import { validateLoginInput, validateRegisterInput } from '../validators/authValidators.js';
import { authenticateAdmin, authenticateAnyAccount, registerUser } from '../services/authService.js';
import { getUserAppliedOpportunityIds } from '../services/applicationService.js';
import { recordAudit } from '../services/auditService.js';
import { clearAuthCookie, setAuthCookie, signSessionToken } from '../middleware/auth.js';

async function formatAccount(account) {
  const appliedOpportunities =
    account.role === 'user' ? await getUserAppliedOpportunityIds(account) : [];
  return {
    _id: account._id,
    name: account.name,
    email: account.email,
    role: account.role,
    isActive: account.isActive,
    lastLoginAt: account.lastLoginAt,
    savedOpportunities: (account.savedOpportunities || []).map((id) => id.toString()),
    appliedOpportunities,
  };
}

export async function login(req, res, next) {
  try {
    const credentials = validateLoginInput(req.body);
    const admin = await authenticateAdmin(credentials);
    const token = signSessionToken(admin);
    setAuthCookie(res, token);

    res.status(200).json({
      success: true,
      message: 'Signed in successfully.',
      data: {
        admin,
        account: admin,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function unifiedLogin(req, res, next) {
  try {
    const credentials = validateLoginInput(req.body);
    const rawAccount = await authenticateAnyAccount(credentials);
    const account = await formatAccount(rawAccount);
    const token = signSessionToken(rawAccount);
    setAuthCookie(res, token);

    res.status(200).json({
      success: true,
      message: 'Signed in successfully.',
      data: {
        account,
        ...(account.role === 'administrator' ? { admin: account } : {}),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function register(req, res, next) {
  try {
    const payload = validateRegisterInput(req.body);
    const account = await registerUser(payload);
    const token = signSessionToken(account);
    setAuthCookie(res, token);

    res.status(201).json({
      success: true,
      message: 'Account created! Welcome to CareerCompass.',
      data: {
        account,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function logout(req, res, next) {
  try {
    if (req.admin) {
      await recordAudit({
        action: 'LOGOUT',
        admin: req.admin,
        details: 'Administrator signed out.',
      });
    }
    clearAuthCookie(res);
    res.set('Cache-Control', 'no-store');
    res.status(200).json({
      success: true,
      message: 'Signed out successfully.',
    });
  } catch (err) {
    next(err);
  }
}

export async function me(req, res) {
  res.set('Cache-Control', 'no-store');
  const formatted = await formatAccount(req.admin);
  res.status(200).json({
    success: true,
    data: {
      admin: formatted,
      account: formatted,
    },
  });
}

export async function session(req, res) {
  res.set('Cache-Control', 'no-store');
  if (!req.account) {
    return res.status(200).json({
      success: true,
      data: {
        authenticated: false,
        account: null,
      },
    });
  }
  const formatted = await formatAccount(req.account);
  return res.status(200).json({
    success: true,
    data: {
      authenticated: true,
      account: formatted,
      ...(formatted.role === 'administrator' ? { admin: formatted } : {}),
    },
  });
}
