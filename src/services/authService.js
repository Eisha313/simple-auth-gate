/**
 * @fileoverview Authentication service handling user registration and login
 * @module services/authService
 */

const User = require('../models/User');
const { hashPassword, comparePassword } = require('../utils/password');
const { generateToken } = require('../config/jwt');
const { ValidationError, UnauthorizedError } = require('../utils/errors');
const { validateEmail, validatePassword } = require('../utils/validation');

/**
 * @typedef {Object} AuthResult
 * @property {Object} user - The authenticated user object (without password)
 * @property {string} token - JWT access token
 */

/**
 * @typedef {Object} UserData
 * @property {string} email - User's email address
 * @property {string} password - User's password
 * @property {string} [name] - User's display name
 */

/**
 * Registers a new user in the system
 * Validates input, checks for existing users, and creates a new account
 * 
 * @async
 * @param {UserData} userData - The user registration data
 * @returns {Promise<AuthResult>} The created user and authentication token
 * @throws {ValidationError} If email or password validation fails
 * @throws {ValidationError} If user already exists
 * 
 * @example
 * const result = await register({
 *   email: 'user@example.com',
 *   password: 'SecurePass123',
 *   name: 'John Doe'
 * });
 */
const register = async (userData) => {
  const { email, password, name } = userData;

  // Validate email format
  if (!validateEmail(email)) {
    throw new ValidationError('Invalid email format');
  }

  // Validate password strength
  const passwordValidation = validatePassword(password);
  if (!passwordValidation.isValid) {
    throw new ValidationError(passwordValidation.errors.join(', '));
  }

  // Check for existing user
  const existingUser = await User.findByEmail(email);
  if (existingUser) {
    throw new ValidationError('User with this email already exists');
  }

  // Hash password and create user
  const hashedPassword = await hashPassword(password);
  
  const user = await User.create({
    email: email.toLowerCase().trim(),
    password: hashedPassword,
    name: name?.trim() || null
  });

  // Generate authentication token
  const token = generateToken({
    userId: user.id,
    email: user.email
  });

  // Remove password from response
  const { password: _, ...userWithoutPassword } = user;

  return {
    user: userWithoutPassword,
    token
  };
};

/**
 * Authenticates a user with email and password
 * Verifies credentials and returns an authentication token
 * 
 * @async
 * @param {string} email - User's email address
 * @param {string} password - User's password
 * @returns {Promise<AuthResult>} The authenticated user and token
 * @throws {UnauthorizedError} If credentials are invalid
 * 
 * @example
 * const result = await login('user@example.com', 'password123');
 * // Use result.token for subsequent authenticated requests
 */
const login = async (email, password) => {
  // Find user by email
  const user = await User.findByEmail(email?.toLowerCase().trim());
  
  if (!user) {
    throw new UnauthorizedError('Invalid email or password');
  }

  // Verify password
  const isPasswordValid = await comparePassword(password, user.password);
  
  if (!isPasswordValid) {
    throw new UnauthorizedError('Invalid email or password');
  }

  // Generate authentication token
  const token = generateToken({
    userId: user.id,
    email: user.email
  });

  // Remove password from response
  const { password: _, ...userWithoutPassword } = user;

  return {
    user: userWithoutPassword,
    token
  };
};

/**
 * Refreshes an authentication token
 * Creates a new token with extended expiration
 * 
 * @param {Object} user - The authenticated user data from JWT
 * @param {string} user.userId - User's unique identifier
 * @param {string} user.email - User's email address
 * @returns {string} New JWT token
 * 
 * @example
 * const newToken = refreshToken({ userId: '123', email: 'user@example.com' });
 */
const refreshToken = (user) => {
  return generateToken({
    userId: user.userId,
    email: user.email
  });
};

module.exports = {
  register,
  login,
  refreshToken
};
