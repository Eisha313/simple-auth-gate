/**
 * @fileoverview Password hashing and verification utilities
 * @module utils/password
 */

const bcrypt = require('bcryptjs');
const { security } = require('../config/security');

/**
 * Default number of salt rounds for bcrypt hashing
 * @constant {number}
 */
const DEFAULT_SALT_ROUNDS = 12;

/**
 * Hashes a plain text password using bcrypt
 * 
 * @async
 * @param {string} password - The plain text password to hash
 * @returns {Promise<string>} The hashed password
 * @throws {Error} If password is empty or hashing fails
 * 
 * @example
 * const hashedPassword = await hashPassword('mySecurePassword123');
 */
const hashPassword = async (password) => {
  if (!password || typeof password !== 'string') {
    throw new Error('Password must be a non-empty string');
  }

  const saltRounds = security?.bcryptRounds || DEFAULT_SALT_ROUNDS;
  const salt = await bcrypt.genSalt(saltRounds);
  
  return bcrypt.hash(password, salt);
};

/**
 * Compares a plain text password with a hashed password
 * 
 * @async
 * @param {string} password - The plain text password to verify
 * @param {string} hashedPassword - The hashed password to compare against
 * @returns {Promise<boolean>} True if passwords match, false otherwise
 * 
 * @example
 * const isValid = await comparePassword('myPassword', storedHash);
 * if (isValid) {
 *   console.log('Password is correct');
 * }
 */
const comparePassword = async (password, hashedPassword) => {
  if (!password || !hashedPassword) {
    return false;
  }

  return bcrypt.compare(password, hashedPassword);
};

/**
 * Checks if a password meets the minimum strength requirements
 * 
 * @param {string} password - The password to check
 * @returns {Object} Result object with isValid boolean and array of issues
 * @returns {boolean} returns.isValid - Whether password meets requirements
 * @returns {string[]} returns.issues - List of requirement violations
 * 
 * @example
 * const result = checkPasswordStrength('weak');
 * // { isValid: false, issues: ['Password must be at least 8 characters'] }
 */
const checkPasswordStrength = (password) => {
  const issues = [];
  const minLength = security?.passwordMinLength || 8;

  if (!password || password.length < minLength) {
    issues.push(`Password must be at least ${minLength} characters`);
  }

  if (!/[A-Z]/.test(password)) {
    issues.push('Password must contain at least one uppercase letter');
  }

  if (!/[a-z]/.test(password)) {
    issues.push('Password must contain at least one lowercase letter');
  }

  if (!/\d/.test(password)) {
    issues.push('Password must contain at least one number');
  }

  return {
    isValid: issues.length === 0,
    issues
  };
};

module.exports = {
  hashPassword,
  comparePassword,
  checkPasswordStrength,
  DEFAULT_SALT_ROUNDS
};
