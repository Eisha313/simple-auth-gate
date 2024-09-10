/**
 * Input validation utilities
 */

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean} True if valid email format
 */
function isValidEmail(email) {
  if (!email || typeof email !== 'string') {
    return false;
  }
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
}

/**
 * Validate password strength
 * @param {string} password - Password to validate
 * @returns {object} Validation result with isValid and errors
 */
function validatePassword(password) {
  const errors = [];
  
  if (!password || typeof password !== 'string') {
    return { isValid: false, errors: ['Password is required'] };
  }
  
  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }
  
  if (password.length > 128) {
    errors.push('Password must not exceed 128 characters');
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
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Sanitize string input
 * @param {string} input - Input to sanitize
 * @returns {string} Sanitized string
 */
function sanitizeString(input) {
  if (!input || typeof input !== 'string') {
    return '';
  }
  
  return input
    .trim()
    .replace(/[<>]/g, '') // Remove angle brackets to prevent basic XSS
    .substring(0, 1000); // Limit length
}

/**
 * Validate registration input
 * @param {object} data - Registration data
 * @returns {object} Validation result
 */
function validateRegistration(data) {
  const errors = [];
  
  if (!data || typeof data !== 'object') {
    return { isValid: false, errors: ['Invalid input data'] };
  }
  
  const { email, password, name } = data;
  
  // Validate email
  if (!email) {
    errors.push('Email is required');
  } else if (!isValidEmail(email)) {
    errors.push('Invalid email format');
  }
  
  // Validate password
  const passwordValidation = validatePassword(password);
  if (!passwordValidation.isValid) {
    errors.push(...passwordValidation.errors);
  }
  
  // Validate name (optional but if provided must be valid)
  if (name !== undefined && name !== null) {
    if (typeof name !== 'string') {
      errors.push('Name must be a string');
    } else if (name.trim().length > 100) {
      errors.push('Name must not exceed 100 characters');
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    sanitizedData: {
      email: sanitizeString(email).toLowerCase(),
      password, // Don't sanitize password as it may contain special chars
      name: name ? sanitizeString(name) : undefined
    }
  };
}

/**
 * Validate login input
 * @param {object} data - Login data
 * @returns {object} Validation result
 */
function validateLogin(data) {
  const errors = [];
  
  if (!data || typeof data !== 'object') {
    return { isValid: false, errors: ['Invalid input data'] };
  }
  
  const { email, password } = data;
  
  if (!email) {
    errors.push('Email is required');
  } else if (!isValidEmail(email)) {
    errors.push('Invalid email format');
  }
  
  if (!password) {
    errors.push('Password is required');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    sanitizedData: {
      email: sanitizeString(email).toLowerCase(),
      password
    }
  };
}

module.exports = {
  isValidEmail,
  validatePassword,
  sanitizeString,
  validateRegistration,
  validateLogin
};
