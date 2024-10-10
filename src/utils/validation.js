/**
 * Email validation regex
 * Supports standard email formats
 */
const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

/**
 * Password requirements
 */
const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_LENGTH = 128;

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {Object} Validation result
 */
function validateEmail(email) {
  const errors = [];
  
  if (!email) {
    errors.push('Email is required');
    return { isValid: false, errors };
  }
  
  if (typeof email !== 'string') {
    errors.push('Email must be a string');
    return { isValid: false, errors };
  }
  
  const trimmedEmail = email.trim();
  
  if (trimmedEmail.length === 0) {
    errors.push('Email cannot be empty');
    return { isValid: false, errors };
  }
  
  if (trimmedEmail.length > 254) {
    errors.push('Email is too long (max 254 characters)');
    return { isValid: false, errors };
  }
  
  if (!EMAIL_REGEX.test(trimmedEmail)) {
    errors.push('Invalid email format');
    return { isValid: false, errors };
  }
  
  // Check for consecutive dots
  if (trimmedEmail.includes('..')) {
    errors.push('Email cannot contain consecutive dots');
    return { isValid: false, errors };
  }
  
  return { isValid: true, errors: [], value: trimmedEmail.toLowerCase() };
}

/**
 * Validate password strength
 * @param {string} password - Password to validate
 * @returns {Object} Validation result with strength score
 */
function validatePassword(password) {
  const errors = [];
  let strength = 0;
  
  if (!password) {
    errors.push('Password is required');
    return { isValid: false, errors, strength: 0 };
  }
  
  if (typeof password !== 'string') {
    errors.push('Password must be a string');
    return { isValid: false, errors, strength: 0 };
  }
  
  // Check length - don't trim passwords as spaces can be valid
  if (password.length < PASSWORD_MIN_LENGTH) {
    errors.push(`Password must be at least ${PASSWORD_MIN_LENGTH} characters`);
  }
  
  if (password.length > PASSWORD_MAX_LENGTH) {
    errors.push(`Password cannot exceed ${PASSWORD_MAX_LENGTH} characters`);
  }
  
  // Check for common patterns
  const commonPatterns = [
    /^123456/,
    /^password/i,
    /^qwerty/i,
    /^letmein/i,
    /^admin/i,
    /^welcome/i,
    /^monkey/i,
    /^dragon/i
  ];
  
  for (const pattern of commonPatterns) {
    if (pattern.test(password)) {
      errors.push('Password is too common');
      break;
    }
  }
  
  // Calculate strength
  if (password.length >= PASSWORD_MIN_LENGTH) strength += 1;
  if (password.length >= 12) strength += 1;
  if (/[a-z]/.test(password)) strength += 1;
  if (/[A-Z]/.test(password)) strength += 1;
  if (/[0-9]/.test(password)) strength += 1;
  if (/[^a-zA-Z0-9]/.test(password)) strength += 1;
  
  // Bonus for longer passwords
  if (password.length >= 16) strength += 1;
  
  // Penalty for repeated characters
  if (/(.)(\1{2,})/.test(password)) {
    strength = Math.max(0, strength - 1);
    if (errors.length === 0 || !errors.includes('Password contains too many repeated characters')) {
      // Only warn, don't block
    }
  }
  
  const isValid = errors.length === 0 && password.length >= PASSWORD_MIN_LENGTH && password.length <= PASSWORD_MAX_LENGTH;
  
  return {
    isValid,
    errors,
    strength: Math.min(strength, 7),
    strengthLabel: getStrengthLabel(strength)
  };
}

/**
 * Get strength label from score
 * @param {number} strength - Strength score
 * @returns {string} Strength label
 */
function getStrengthLabel(strength) {
  if (strength <= 1) return 'weak';
  if (strength <= 3) return 'fair';
  if (strength <= 5) return 'good';
  return 'strong';
}

/**
 * Validate registration data
 * @param {Object} data - Registration data
 * @returns {Object} Validation result
 */
function validateRegistration(data) {
  const errors = {};
  
  if (!data || typeof data !== 'object') {
    return {
      isValid: false,
      errors: { general: ['Invalid registration data'] }
    };
  }
  
  const emailValidation = validateEmail(data.email);
  if (!emailValidation.isValid) {
    errors.email = emailValidation.errors;
  }
  
  const passwordValidation = validatePassword(data.password);
  if (!passwordValidation.isValid) {
    errors.password = passwordValidation.errors;
  }
  
  // Validate password confirmation if provided
  if (data.confirmPassword !== undefined) {
    if (data.password !== data.confirmPassword) {
      errors.confirmPassword = ['Passwords do not match'];
    }
  }
  
  // Validate name if provided
  if (data.name !== undefined) {
    if (typeof data.name !== 'string') {
      errors.name = ['Name must be a string'];
    } else if (data.name.trim().length === 0) {
      errors.name = ['Name cannot be empty'];
    } else if (data.name.trim().length > 100) {
      errors.name = ['Name is too long (max 100 characters)'];
    }
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: {
      email: emailValidation.value,
      name: data.name ? data.name.trim() : undefined
    }
  };
}

/**
 * Validate login data
 * @param {Object} data - Login data
 * @returns {Object} Validation result
 */
function validateLogin(data) {
  const errors = {};
  
  if (!data || typeof data !== 'object') {
    return {
      isValid: false,
      errors: { general: ['Invalid login data'] }
    };
  }
  
  if (!data.email) {
    errors.email = ['Email is required'];
  } else if (typeof data.email !== 'string') {
    errors.email = ['Email must be a string'];
  }
  
  if (!data.password) {
    errors.password = ['Password is required'];
  } else if (typeof data.password !== 'string') {
    errors.password = ['Password must be a string'];
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

/**
 * Sanitize string input
 * @param {string} input - Input to sanitize
 * @returns {string} Sanitized string
 */
function sanitizeString(input) {
  if (typeof input !== 'string') {
    return '';
  }
  return input.trim().replace(/[<>]/g, '');
}

module.exports = {
  validateEmail,
  validatePassword,
  validateRegistration,
  validateLogin,
  sanitizeString,
  EMAIL_REGEX,
  PASSWORD_MIN_LENGTH,
  PASSWORD_MAX_LENGTH
};
