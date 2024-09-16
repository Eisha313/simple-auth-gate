const { ValidationError } = require('./errors');

const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_LENGTH = 128;

function validateEmail(email) {
  if (!email || typeof email !== 'string') {
    throw new ValidationError('Email is required');
  }

  const trimmedEmail = email.trim().toLowerCase();

  if (trimmedEmail.length === 0) {
    throw new ValidationError('Email cannot be empty');
  }

  if (trimmedEmail.length > 254) {
    throw new ValidationError('Email is too long');
  }

  if (!EMAIL_REGEX.test(trimmedEmail)) {
    throw new ValidationError('Invalid email format');
  }

  return trimmedEmail;
}

function validatePassword(password) {
  if (!password || typeof password !== 'string') {
    throw new ValidationError('Password is required');
  }

  if (password.length < PASSWORD_MIN_LENGTH) {
    throw new ValidationError(`Password must be at least ${PASSWORD_MIN_LENGTH} characters long`);
  }

  if (password.length > PASSWORD_MAX_LENGTH) {
    throw new ValidationError(`Password cannot exceed ${PASSWORD_MAX_LENGTH} characters`);
  }

  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumbers = /\d/.test(password);

  if (!hasUpperCase || !hasLowerCase || !hasNumbers) {
    throw new ValidationError('Password must contain at least one uppercase letter, one lowercase letter, and one number');
  }

  return password;
}

function validateRegistrationInput(data) {
  if (!data || typeof data !== 'object') {
    throw new ValidationError('Invalid input data');
  }

  const email = validateEmail(data.email);
  const password = validatePassword(data.password);

  // Validate password confirmation if provided
  if (data.confirmPassword !== undefined && data.password !== data.confirmPassword) {
    throw new ValidationError('Passwords do not match');
  }

  return { email, password };
}

function validateLoginInput(data) {
  if (!data || typeof data !== 'object') {
    throw new ValidationError('Invalid input data');
  }

  const email = validateEmail(data.email);

  if (!data.password || typeof data.password !== 'string') {
    throw new ValidationError('Password is required');
  }

  // Don't validate password strength for login - just check it exists
  if (data.password.length === 0) {
    throw new ValidationError('Password cannot be empty');
  }

  return { email, password: data.password };
}

function sanitizeUser(user) {
  if (!user) {
    return null;
  }

  const { password, ...sanitized } = user.toObject ? user.toObject() : user;
  return sanitized;
}

module.exports = {
  validateEmail,
  validatePassword,
  validateRegistrationInput,
  validateLoginInput,
  sanitizeUser,
  EMAIL_REGEX,
  PASSWORD_MIN_LENGTH,
  PASSWORD_MAX_LENGTH
};
