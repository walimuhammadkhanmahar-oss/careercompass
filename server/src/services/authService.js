import bcrypt from 'bcryptjs';
import { MESSAGES } from '../config/constants.js';
import { Administrator } from '../models/Administrator.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import { recordAudit } from './auditService.js';

const DUMMY_HASH = '$2a$12$C6UzMDM.H6dfI/f/IKcEeO7eL5wJ.X/rY9nV4l8K.U/2T9rT3X.dC';

export async function authenticateAdmin({ email, password }) {
  const admin = await Administrator.findOne({ email }).select('+passwordHash');

  const passwordMatch = await bcrypt.compare(password, admin ? admin.passwordHash : DUMMY_HASH);

  if (!admin || !admin.isActive || !passwordMatch) {
    await recordAudit({
      action: 'LOGIN_FAILED',
      adminEmail: email,
      details: 'Failed administrator sign-in attempt.',
    });
    throw ApiError.unauthorized(MESSAGES.AUTH_INVALID);
  }

  admin.lastLoginAt = new Date();
  await admin.save();

  await recordAudit({
    action: 'LOGIN',
    admin,
    details: 'Administrator signed in.',
  });

  return {
    _id: admin._id,
    name: admin.name,
    email: admin.email,
    role: admin.role,
    isActive: admin.isActive,
    lastLoginAt: admin.lastLoginAt,
    savedOpportunities: [],
  };
}

export async function authenticateAnyAccount({ email, password }) {
  // Check Administrator collection first
  const admin = await Administrator.findOne({ email }).select('+passwordHash');
  if (admin) {
    const match = await bcrypt.compare(password, admin.passwordHash);
    if (!admin.isActive || !match) {
      await recordAudit({
        action: 'LOGIN_FAILED',
        adminEmail: email,
        details: 'Failed sign-in attempt (admin account).',
      });
      throw ApiError.unauthorized(MESSAGES.AUTH_INVALID);
    }
    admin.lastLoginAt = new Date();
    await admin.save();
    await recordAudit({
      action: 'LOGIN',
      admin,
      details: 'Administrator signed in.',
    });
    return {
      _id: admin._id,
      name: admin.name,
      email: admin.email,
      role: 'administrator',
      isActive: admin.isActive,
      lastLoginAt: admin.lastLoginAt,
      savedOpportunities: [],
    };
  }

  // Check regular User collection
  const user = await User.findOne({ email }).select('+passwordHash');
  const match = await bcrypt.compare(password, user ? user.passwordHash : DUMMY_HASH);
  if (!user || !user.isActive || !match) {
    await recordAudit({
      action: 'LOGIN_FAILED',
      adminEmail: email,
      details: 'Failed sign-in attempt.',
    });
    throw ApiError.unauthorized(MESSAGES.AUTH_INVALID);
  }

  user.lastLoginAt = new Date();
  await user.save();

  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: 'user',
    isActive: user.isActive,
    lastLoginAt: user.lastLoginAt,
    savedOpportunities: (user.savedOpportunities || []).map((id) => id.toString()),
  };
}

export async function registerUser({ name, email, password }) {
  // Prevent registering an email that already belongs to an admin or user
  const [existingAdmin, existingUser] = await Promise.all([
    Administrator.exists({ email }),
    User.exists({ email }),
  ]);

  if (existingAdmin || existingUser) {
    throw ApiError.conflict('An account with this email address already exists.');
  }

  const passwordHash = await hashPassword(password);
  const user = await User.create({
    name,
    email,
    passwordHash,
    role: 'user',
    isActive: true,
    lastLoginAt: new Date(),
  });

  await recordAudit({
    action: 'USER_REGISTER',
    adminEmail: user.email,
    details: `New user account registered: ${user.name}`,
  });

  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: 'user',
    isActive: user.isActive,
    lastLoginAt: user.lastLoginAt,
    savedOpportunities: [],
  };
}

export async function hashPassword(plainPassword) {
  return bcrypt.hash(plainPassword, 12);
}
