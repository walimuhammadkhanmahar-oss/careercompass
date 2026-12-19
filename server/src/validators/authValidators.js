import { ApiError } from '../utils/apiError.js';

export function validateLoginInput(body) {
  const fieldErrors = {};
  const rawEmail = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const rawPassword = typeof body?.password === 'string' ? body.password : '';

  if (!rawEmail) {
    fieldErrors.email = 'Enter your administrator email address.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail) || rawEmail.length > 180) {
    fieldErrors.email = 'Enter a valid email address.';
  }

  if (!rawPassword) {
    fieldErrors.password = 'Enter your password.';
  } else if (rawPassword.length > 128) {
    fieldErrors.password = 'Password is too long.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    throw ApiError.badRequest('Please correct the highlighted sign-in fields.', fieldErrors);
  }

  return { email: rawEmail, password: rawPassword };
}

export function validateRegisterInput(body) {
  const fieldErrors = {};
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body?.password === 'string' ? body.password : '';
  const confirmPassword = typeof body?.confirmPassword === 'string' ? body.confirmPassword : undefined;

  if (!name) {
    fieldErrors.name = 'Enter your full name.';
  } else if (name.length < 2 || name.length > 100) {
    fieldErrors.name = 'Name must be between 2 and 100 characters.';
  }

  if (!email) {
    fieldErrors.email = 'Enter your email address.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 180) {
    fieldErrors.email = 'Enter a valid email address.';
  }

  if (!password) {
    fieldErrors.password = 'Create a password.';
  } else if (password.length < 8) {
    fieldErrors.password = 'Password must be at least 8 characters.';
  } else if (password.length > 128) {
    fieldErrors.password = 'Password is too long.';
  }

  if (confirmPassword !== undefined && confirmPassword !== password) {
    fieldErrors.confirmPassword = 'Passwords do not match.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    throw ApiError.badRequest('Please correct the highlighted registration fields.', fieldErrors);
  }

  return { name, email, password };
}
