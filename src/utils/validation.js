const validator = require('validator');

const EMAIL_MIN_LENGTH = 5;
const EMAIL_MAX_LENGTH = 255;
const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_LENGTH = 128;
const NAME_MAX_LENGTH = 100;

function validateEmail(email) {
  const errors = [];
  
  if (!email || typeof email !== 'string') {
    errors.push('Email is required');
    return { isValid: false, errors };
  }
  
  const trimmedEmail = email.trim().toLowerCase();
  
  if (trimmedEmail.length < EMAIL_MIN_LENGTH) {
    errors.push(`Email must be at least ${EMAIL_MIN_LENGTH} characters`);
  }
  
  if (trimmedEmail.length > EMAIL_MAX_LENGTH) {
    errors.push(`Email must not exceed ${EMAIL_MAX_LENGTH} characters`);
  }
  
  if (!validator.isEmail(trimmedEmail)) {
    errors.push('Please provide a valid email address');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    sanitized: trimmedEmail
  };
}

function validatePassword(password) {
  const errors = [];
  
  if (!password || typeof password !== 'string') {
    errors.push('Password is required');
    return { isValid: false, errors };
  }
  
  if (password.length < PASSWORD_MIN_LENGTH) {
    errors.push(`Password must be at least ${PASSWORD_MIN_LENGTH} characters`);
  }
  
  if (password.length > PASSWORD_MAX_LENGTH) {
    errors.push(`Password must not exceed ${PASSWORD_MAX_LENGTH} characters`);
  }
  
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  
  if (!/\d/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push('Password must contain at least one special character');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

function validateName(name, fieldName = 'Name') {
  const errors = [];
  
  if (!name || typeof name !== 'string') {
    return { isValid: true, sanitized: null };
  }
  
  const trimmedName = name.trim();
  
  if (trimmedName.length === 0) {
    return { isValid: true, sanitized: null };
  }
  
  if (trimmedName.length > NAME_MAX_LENGTH) {
    errors.push(`${fieldName} must not exceed ${NAME_MAX_LENGTH} characters`);
  }
  
  // Check for potentially harmful characters
  if (/<[^>]*>/.test(trimmedName)) {
    errors.push(`${fieldName} contains invalid characters`);
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    sanitized: validator.escape(trimmedName)
  };
}

function validateRegistrationInput(data) {
  const errors = [];
  const sanitized = {};
  
  if (!data || typeof data !== 'object') {
    return {
      isValid: false,
      errors: ['Invalid request body'],
      sanitized: null
    };
  }
  
  const emailResult = validateEmail(data.email);
  if (!emailResult.isValid) {
    errors.push(...emailResult.errors);
  } else {
    sanitized.email = emailResult.sanitized;
  }
  
  const passwordResult = validatePassword(data.password);
  if (!passwordResult.isValid) {
    errors.push(...passwordResult.errors);
  }
  
  if (data.name !== undefined) {
    const nameResult = validateName(data.name, 'Name');
    if (!nameResult.isValid) {
      errors.push(...nameResult.errors);
    } else {
      sanitized.name = nameResult.sanitized;
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    sanitized: errors.length === 0 ? sanitized : null
  };
}

function validateLoginInput(data) {
  const errors = [];
  const sanitized = {};
  
  if (!data || typeof data !== 'object') {
    return {
      isValid: false,
      errors: ['Invalid request body'],
      sanitized: null
    };
  }
  
  const emailResult = validateEmail(data.email);
  if (!emailResult.isValid) {
    errors.push(...emailResult.errors);
  } else {
    sanitized.email = emailResult.sanitized;
  }
  
  if (!data.password || typeof data.password !== 'string') {
    errors.push('Password is required');
  } else if (data.password.length === 0) {
    errors.push('Password cannot be empty');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    sanitized: errors.length === 0 ? sanitized : null
  };
}

module.exports = {
  validateEmail,
  validatePassword,
  validateName,
  validateRegistrationInput,
  validateLoginInput,
  EMAIL_MIN_LENGTH,
  EMAIL_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  PASSWORD_MAX_LENGTH,
  NAME_MAX_LENGTH
};
